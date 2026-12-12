import { Injectable } from '@nestjs/common';
import { STATES, WHATSAPP_BUTTONS, WHATSAPP_MESSAGES } from '@shared/constants';
import { IEventDateTime } from '@shared/interfaces';
import { SendButtonsMessageService } from '@shared/providers/whatsApp';
import { SetStateInSessionService } from '@shared/redis/session';

@Injectable()
export class ConfirmEventSchedulingViaWhatsAppService {
  constructor(
    private readonly sendButtonsMessageService: SendButtonsMessageService,
    private readonly setStateInSession: SetStateInSessionService,
  ) {}

  async execute(phoneNumber: string, replyId: string): Promise<void> {
    const [, hour, minute, day, month, year] = replyId.split('_');

    const eventDateTime: IEventDateTime = {
      day,
      month,
      year,
      hour,
      minute,
    };

    const message =
      WHATSAPP_MESSAGES.flow.scheduling.confirmation(eventDateTime);

    const buttons = WHATSAPP_BUTTONS.binary;

    await this.sendButtonsMessageService.execute({
      to: phoneNumber,
      message,
      buttons,
    });

    return this.setStateInSession.execute(phoneNumber, {
      state: STATES.EVENT_SCHEDULING_CONFIRMED,
      eventDateTime,
    });
  }
}
