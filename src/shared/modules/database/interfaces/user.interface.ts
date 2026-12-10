import { EntityManager } from 'typeorm';

import { User } from '../entities';

export interface IUserRepository {
  getByPhone(
    phone: string,
    entityManager?: EntityManager,
  ): Promise<User | null>;
}
