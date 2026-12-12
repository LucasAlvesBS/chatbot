import env from '@config/env';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import {
  CONSULTATION_DESCRIPTION,
  CONSULTATION_SUMMARY,
  QUEUE_NAMES,
  TIMEZONES,
  WHATSAPP_BUTTONS,
  WHATSAPP_MESSAGES,
} from '@shared/constants';
import { Languages } from '@shared/enums';
import { IEventDateTime } from '@shared/interfaces';
import { RegisterEventConsumerRequest } from '@shared/providers/queues/consumers/types';
import { SendTextMessageService } from '@shared/providers/whatsApp';
import { ClearStateInSessionService } from '@shared/redis/session';
import { Queue } from 'bull';
import { randomUUID } from 'crypto';
import { calendar_v3 } from 'googleapis';
import { DateTime } from 'luxon';

@Injectable()
export class ScheduleEventViaWhatsAppService {
  constructor(
    @InjectQueue(QUEUE_NAMES.REGISTER_EVENT)
    private readonly registerEventQueue: Queue,
    private readonly sendTextMessageService: SendTextMessageService,
    private readonly clearStateInSessionService: ClearStateInSessionService,
  ) {}

  async execute(
    phoneNumber: string,
    confirmed: string,
    documentNumber: string,
    userName: string,
    dateOfBirth: string,
    address: string,
    eventDateTime: IEventDateTime,
    lang: Languages,
  ): Promise<void> {
    const binary = WHATSAPP_BUTTONS.binary;
    const negative = binary[1].id;

    if (confirmed === negative) {
      const message = WHATSAPP_MESSAGES.flow.scheduling.canceled;

      await this.sendTextMessageService.execute({
        to: phoneNumber,
        message,
      });

      return this.clearStateInSessionService.execute(phoneNumber);
    }

    const { year, month, day, hour, minute } = eventDateTime;

    const startDate = DateTime.fromObject(
      {
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hour: Number(hour),
        minute: Number(minute),
      },
      { zone: TIMEZONES.BRAZIL },
    );

    const endDate = startDate.plus({ minutes: env().business.eventDuration });

    const eventData: calendar_v3.Schema$Event = {
      summary: CONSULTATION_SUMMARY(userName),
      description: CONSULTATION_DESCRIPTION(phoneNumber, dateOfBirth, address),
      start: {
        dateTime: startDate.toISO(),
        timeZone: TIMEZONES.BRAZIL,
      },
      end: {
        dateTime: endDate.toISO(),
        timeZone: TIMEZONES.BRAZIL,
      },
      conferenceData: {
        createRequest: {
          requestId: randomUUID(),
          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      },
      reminders: {
        useDefault: false,
        overrides: [],
      },
    };

    const i18nArgs = {
      day,
      month,
      year,
      hour,
      minute,
    };

    const chatUser = {
      phoneNumber,
      documentNumber,
      name: userName,
      dateOfBirth,
      address,
    };

    const data: RegisterEventConsumerRequest = {
      chatUser,
      i18nArgs,
      lang,
      eventData,
    };

    await this.registerEventQueue.add(data);

    return;
  }
}
