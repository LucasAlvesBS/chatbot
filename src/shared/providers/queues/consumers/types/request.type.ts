import { Languages } from '@shared/enums';
import { calendar_v3 } from 'googleapis';

export type RegisterEventConsumerRequest = {
  chatUser: {
    phoneNumber: string;
    documentNumber: string;
    name: string;
    dateOfBirth: string;
    address: string;
  };
  i18nArgs: {
    day: string;
    month: string;
    year: string;
    hour: string;
    minute: string;
  };
  lang: Languages;
  eventData: calendar_v3.Schema$Event;
};
