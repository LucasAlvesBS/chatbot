import env from '@config/env';
import { OnQueueFailed, Process, Processor } from '@nestjs/bull';
import {
  ConflictException,
  Inject,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  CODE_MESSAGE,
  DOCTOR_REGISTRATION_NUMBER,
  EVENT_ALREADY_EXISTS_FOR,
  EVENT_REGTISTERED_FOR,
  NOT_FOUND,
  PROVIDERS,
  QUEUE_NAMES,
  REGISTERING_EVENT_FOR,
  WHATSAPP_MESSAGES,
} from '@shared/constants';
import { IDatabaseProviders } from '@shared/modules/database/interfaces';
import {
  CreateEventInCalendarService,
  DeleteEventInCalendarService,
} from '@shared/providers/calendars';
import { SendTextMessageService } from '@shared/providers/whatsApp';
import { ClearStateInSessionService } from '@shared/redis/session';
import { Job } from 'bull';
import { DateTime } from 'luxon';
import { EntityManager } from 'typeorm';

import { RegisterEventConsumerRequest } from './types';

@Processor(QUEUE_NAMES.REGISTER_EVENT)
export class RegisterEventsConsumer {
  private readonly logger = new Logger(RegisterEventsConsumer.name);

  constructor(
    private readonly createEventInCalendarService: CreateEventInCalendarService,
    private readonly deleteEventInCalendarService: DeleteEventInCalendarService,
    private readonly sendTextMessageService: SendTextMessageService,
    private readonly clearStateInSessionService: ClearStateInSessionService,
    @Inject(PROVIDERS.DATABASE_PROVIDER)
    private readonly db: IDatabaseProviders,
  ) {}

  @Process()
  async execute(job: Job<RegisterEventConsumerRequest>) {
    const { chatUser, i18nArgs, eventData } = job.data;

    this.logger.log(REGISTERING_EVENT_FOR(chatUser.phoneNumber));

    let eventId: string = '';

    try {
      const doctor =
        await this.db.repositories.doctorRepository.getByRegistrationNumber(
          DOCTOR_REGISTRATION_NUMBER,
        );

      const defaultMessage = WHATSAPP_MESSAGES.flow.scheduling.errors.default;

      if (!doctor) {
        return this.sendTextMessageService.execute({
          to: chatUser.phoneNumber,
          message: defaultMessage,
        });
      }

      const scheduledEventMessage =
        WHATSAPP_MESSAGES.flow.scheduling.scheduledEvent(i18nArgs);

      const startDateUTC = DateTime.fromISO(
        eventData.start?.dateTime as string,
        {
          setZone: true,
        },
      )
        .toUTC()
        .toJSDate();

      const idempotencyKey = `${doctor.id}:${startDateUTC.toISOString()}`;

      const hasEventByIdempotencyKey =
        await this.db.repositories.consultationRepository.existsByIdempotencyKey(
          idempotencyKey,
        );

      if (hasEventByIdempotencyKey) {
        this.logger.log(
          EVENT_ALREADY_EXISTS_FOR(chatUser.phoneNumber, idempotencyKey),
        );

        return this.sendTextMessageService.execute({
          to: chatUser.phoneNumber,
          message: scheduledEventMessage,
        });
      }

      const { data } = await this.createEventInCalendarService.execute(
        env().google.calendarId as string,
        eventData,
      );

      eventId = data.id as string;

      let patient =
        await this.db.repositories.patientRepository.getByDocumentNumber(
          chatUser.documentNumber,
        );

      const entityManager =
        this.db.repositories.consultationRepository.getManager();

      await entityManager.transaction(async (manager: EntityManager) => {
        const dbUser = await this.db.repositories.userRepository.getByPhone(
          chatUser.phoneNumber,
          manager,
        );

        if (!dbUser) {
          throw new NotFoundException(
            NOT_FOUND('User', `for phone ${chatUser.phoneNumber}`),
          );
        }

        if (!patient) {
          patient = await this.db.repositories.patientRepository.create(
            {
              documentNumber: chatUser.documentNumber,
              name: chatUser.name,
              dateOfBirth: chatUser.dateOfBirth,
              address: chatUser.address,
            },
            manager,
          );
        }

        const hasPatient = dbUser.patients?.some(
          (userPatient) => userPatient.id === patient?.id,
        );

        if (!hasPatient) {
          await this.db.repositories.patientRepository.addToUser(
            patient.id,
            dbUser.id,
            manager,
          );
        }

        const hasEventByStartDate =
          await this.db.repositories.consultationRepository.existsByStartDate(
            startDateUTC,
          );

        if (hasEventByStartDate) {
          throw new ConflictException(CODE_MESSAGE.EVENT_ALREADY_EXISTS);
        }

        await this.db.repositories.consultationRepository.create(
          {
            referenceId: eventId,
            startDate: startDateUTC,
            idempotencyKey,
            doctor,
            patient,
          },
          manager,
        );
      });

      this.logger.log(EVENT_REGTISTERED_FOR(chatUser.phoneNumber));

      await this.sendTextMessageService.execute({
        to: chatUser.phoneNumber,
        message: scheduledEventMessage,
      });

      return this.clearStateInSessionService.execute(chatUser.phoneNumber);
    } catch (error) {
      if (eventId) {
        await this.deleteEventInCalendarService.execute(
          env().google.calendarId as string,
          eventId,
        );
      }

      if (error instanceof ConflictException) {
        return this.sendTextMessageService.execute({
          to: chatUser.phoneNumber,
          message: WHATSAPP_MESSAGES.flow.scheduling.errors.conflict,
        });
      }

      throw error;
    }
  }

  @OnQueueFailed()
  async onFailed(job: Job<RegisterEventConsumerRequest>, error: Error) {
    const { chatUser } = job.data;

    const totalAttempts = job.opts.attempts ?? 1;

    this.logger.error(
      `Registration failed for ${chatUser.phoneNumber}. ` +
        `Attempt ${job.attemptsMade}/${totalAttempts}. ` +
        `Error: ${error?.message}`,
    );

    if (job.attemptsMade < totalAttempts) {
      return;
    }

    return this.sendTextMessageService.execute({
      to: chatUser.phoneNumber,
      message: WHATSAPP_MESSAGES.flow.scheduling.errors.default,
    });
  }
}
