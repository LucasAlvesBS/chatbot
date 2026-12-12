import { Module } from '@nestjs/common';
import { DatabaseModule } from '@shared/modules';
import {
  CalendarProviderModule,
  QueueProviderModule,
  WhatsAppProviderModule,
} from '@shared/providers';
import { SessionModule } from '@shared/redis/session';

import { WhatsAppChatbotService } from './channels/whatsApp';
import {
  CancelEventViaWhatsAppService,
  ConfirmCancellationOfEventViaWhatsAppService,
  ConfirmEventSchedulingViaWhatsAppService,
  GetAddressViaWhatsAppService,
  GetDateOfBirthViaWhatsAppService,
  GetDocumentNumberViaWhatsAppService,
  GetUserNameViaWhatsAppService,
  ProvideHumanSupportViaWhatsAppService,
  ScheduleEventViaWhatsAppService,
  SelectDayViaWhatsAppService,
  SelectHourViaWhatsAppService,
  SelectMonthViaWhatsAppService,
  SendWelcomeMenuViaWhatsAppService,
} from './flows/whatsApp/contexts';
import {
  GetAvailableDaysHelper,
  GetAvailableHoursHelper,
} from './flows/whatsApp/helpers';

@Module({
  imports: [
    WhatsAppProviderModule,
    SessionModule,
    CalendarProviderModule,
    QueueProviderModule,
    DatabaseModule,
  ],
  providers: [
    WhatsAppChatbotService,
    SendWelcomeMenuViaWhatsAppService,
    GetAddressViaWhatsAppService,
    GetDateOfBirthViaWhatsAppService,
    GetDocumentNumberViaWhatsAppService,
    GetUserNameViaWhatsAppService,
    SelectDayViaWhatsAppService,
    SelectHourViaWhatsAppService,
    SelectMonthViaWhatsAppService,
    ConfirmEventSchedulingViaWhatsAppService,
    ScheduleEventViaWhatsAppService,
    ConfirmCancellationOfEventViaWhatsAppService,
    CancelEventViaWhatsAppService,
    ProvideHumanSupportViaWhatsAppService,
    GetAvailableDaysHelper,
    GetAvailableHoursHelper,
  ],
  exports: [WhatsAppChatbotService],
})
export class ChatbotModule {}
