import { Injectable } from '@nestjs/common';
import { STATES, WHATSAPP_MESSAGES } from '@shared/constants';
import { SendTextMessageService } from '@shared/providers/whatsApp';
import { SetStateInSessionService } from '@shared/redis/session';

@Injectable()
export class GetDateOfBirthViaWhatsAppService {
  constructor(
    private readonly sendTextMessageService: SendTextMessageService,
    private readonly setStateInSession: SetStateInSessionService,
  ) {}

  async execute(phoneNumber: string, userName: string): Promise<void> {
    const message = WHATSAPP_MESSAGES.request.dateOfBirth;

    await this.sendTextMessageService.execute({
      to: phoneNumber,
      message,
    });

    return this.setStateInSession.execute(phoneNumber, {
      state: STATES.REQUESTED_DATE_OF_BIRTH,
      userName: userName.trim(),
    });
  }
}
