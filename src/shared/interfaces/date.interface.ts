import { DateTime } from 'luxon';

export interface IDateRange {
  start: DateTime<boolean>;
  end: DateTime<boolean>;
}

export interface IEventDateTime {
  day: string;
  month: string;
  year: string;
  hour: string;
  minute: string;
}
