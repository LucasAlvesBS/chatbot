import { Inject, Injectable } from '@nestjs/common';
import { CALENDAR_PARAMETER, PROVIDERS } from '@shared/constants';
import { calendar_v3 } from 'googleapis';

@Injectable()
export class CreateEventInCalendarService {
  constructor(
    @Inject(PROVIDERS.CALENDAR_PROVIDER)
    private readonly calendar: calendar_v3.Calendar,
  ) {}

  execute(calendarId: string, eventData: calendar_v3.Schema$Event) {
    return this.calendar.events.insert({
      calendarId,
      conferenceDataVersion: CALENDAR_PARAMETER.CONFERENCE_DATA_VERSION,
      requestBody: eventData,
    });
  }
}
