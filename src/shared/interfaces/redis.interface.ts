import { IEventDateTime } from './date.interface';

export interface IChatState {
  state: string;
  documentNumber?: string;
  userName?: string;
  dateOfBirth?: string;
  address?: string;
  eventReferenceId?: string;
  eventDateTime?: IEventDateTime;
}
