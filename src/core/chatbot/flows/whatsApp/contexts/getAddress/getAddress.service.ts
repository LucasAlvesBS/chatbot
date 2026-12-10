import { Injectable } from '@nestjs/common';
import { STATES, WHATSAPP_MESSAGES } from '@shared/constants';
import { SendTextMessageService } from '@shared/providers/whatsApp';
import { SetStateInSessionService } from '@shared/redis/session';
import { normalizeDateOfBirth } from '@shared/utils';

@Injectable()
export class GetAddressViaWhatsAppService {
  constructor(
    private readonly sendTextMessageService: SendTextMessageService,
    private readonly setStateInSession: SetStateInSessionService,
  ) {}

  async execute(phoneNumber: string, dateOfBirth: string): Promise<void> {
    let message: string;

    const normalizedDateOfBirth = normalizeDateOfBirth(dateOfBirth);

    if (!normalizedDateOfBirth) {
      message = WHATSAPP_MESSAGES.invalid.dateOfBirth;
      return this.sendTextMessageService.execute({
        to: phoneNumber,
        message,
      });
    }

    message = WHATSAPP_MESSAGES.request.address;

    await this.sendTextMessageService.execute({
      to: phoneNumber,
      message,
    });

    return this.setStateInSession.execute(phoneNumber, {
      state: STATES.REQUESTED_ADDRESS,
      dateOfBirth: normalizedDateOfBirth,
    });
  }
}
