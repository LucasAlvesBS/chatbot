import env from '@config/env';
import { Inject, Injectable } from '@nestjs/common';
import {
  PROVIDERS,
  WHATSAPP_BUTTONS,
  WHATSAPP_MESSAGES,
} from '@shared/constants';
import { IDatabaseProviders } from '@shared/modules/database/interfaces';
import { DeleteEventInCalendarService } from '@shared/providers/calendars';
import { SendTextMessageService } from '@shared/providers/whatsApp';
import { ClearStateInSessionService } from '@shared/redis/session';
import { formatDateWithLuxon } from '@shared/utils';

@Injectable()
export class CancelEventViaWhatsAppService {
  constructor(
    @Inject(PROVIDERS.DATABASE_PROVIDER)
    private readonly db: IDatabaseProviders,
    private readonly sendTextMessageService: SendTextMessageService,
    private readonly deleteEventInCalendarService: DeleteEventInCalendarService,
    private readonly clearStateInSessionService: ClearStateInSessionService,
  ) {}

  async execute(
    phoneNumber: string,
    confirmed: string,
    eventReferenceId: string,
  ): Promise<void> {
    let message: string;

    const binary = WHATSAPP_BUTTONS.binary;
    const negative = binary[1].id;

    if (confirmed === negative) {
      const event =
        await this.db.repositories.consultationRepository.getByReferenceId(
          eventReferenceId,
        );

      if (!event) {
        message = WHATSAPP_MESSAGES.flow.cancellation.eventNotFound;

        await this.sendTextMessageService.execute({
          to: phoneNumber,
          message,
        });

        return this.clearStateInSessionService.execute(phoneNumber);
      }

      const messageArgs = formatDateWithLuxon(event.startDate);

      message = WHATSAPP_MESSAGES.flow.cancellation.maintained(messageArgs);

      await this.sendTextMessageService.execute({
        to: phoneNumber,
        message,
      });

      return this.clearStateInSessionService.execute(phoneNumber);
    }

    await this.deleteEventInCalendarService.execute(
      env().google.calendarId as string,
      eventReferenceId,
    );

    await this.db.repositories.consultationRepository.softDelete(
      eventReferenceId,
    );

    message = WHATSAPP_MESSAGES.flow.cancellation.success;

    await this.sendTextMessageService.execute({
      to: phoneNumber,
      message,
    });

    return this.clearStateInSessionService.execute(phoneNumber);
  }
}
