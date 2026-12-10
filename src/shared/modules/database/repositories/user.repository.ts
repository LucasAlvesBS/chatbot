import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { User } from '../entities';
import { IUserRepository } from '../interfaces';

@Injectable()
export class UserRepository implements IUserRepository {
  private readonly repository: Repository<User>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(User);
  }

  getByPhone(
    phone: string,
    entityManager?: EntityManager,
  ): Promise<User | null> {
    const repository = entityManager
      ? entityManager.getRepository(User)
      : this.repository;

    return repository.findOne({
      where: { phone },
      relations: { patients: true },
    });
  }
}
