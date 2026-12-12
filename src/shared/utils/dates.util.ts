import { DATE_PARAMETER, TIMEZONES } from '@shared/constants';
import { IEventDateTime } from '@shared/interfaces';
import { DateTime } from 'luxon';

export function formatPadStart(value: string | number) {
  return String(value).padStart(2, '0');
}

export function formatDateWithLuxon(startDate: Date): IEventDateTime {
  const dateTime = DateTime.fromJSDate(startDate, {
    zone: TIMEZONES.BRAZIL,
  });

  const i18nArgs = {
    day: dateTime.toFormat(DATE_PARAMETER.DAY_NUMBER_FORMAT),
    month: dateTime.toFormat(DATE_PARAMETER.MONTH_NUMBER_FORMAT),
    year: dateTime.toFormat(DATE_PARAMETER.YEAR_NUMBER_FORMAT),
    hour: dateTime.toFormat(DATE_PARAMETER.HOUR_NUMBER_FORMAT),
    minute: dateTime.toFormat(DATE_PARAMETER.MINUTE_NUMBER_FORMAT),
  };

  return i18nArgs;
}

export function setToDateTime(date: Date): DateTime {
  return DateTime.fromJSDate(date);
}

export function normalizeDateOfBirth(value: string): string | null {
  const normalized = value.trim();

  const dateFormats = [
    'dd/MM/yyyy',
    'dd-MM-yyyy',
    'dd.MM.yyyy',
    'dd MM yyyy',
    'ddMMyyyy',
  ];

  for (const format of dateFormats) {
    const date = DateTime.fromFormat(normalized, format, {
      locale: 'pt-BR',
    });

    if (
      date.isValid &&
      date.toFormat(format) === normalized &&
      date <= DateTime.now().startOf('day')
    ) {
      return date.toFormat('dd/MM/yyyy');
    }
  }

  return null;
}
