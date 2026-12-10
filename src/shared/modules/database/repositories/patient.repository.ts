import { Injectable } from '@nestjs/common';
import { DataSource, DeepPartial, EntityManager, Repository } from 'typeorm';

import { Patient } from '../entities';
import { IPatientRepository } from '../interfaces';

@Injectable()
export class PatientRepository implements IPatientRepository {
  private readonly repository: Repository<Patient>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Patient);
  }

  getById(id: string) {
    return this.repository.findOneBy({ id });
  }

  getByDocumentNumber(documentNumber: string): Promise<Patient | null> {
    return this.repository.findOne({
      where: { documentNumber },
    });
  }

  create(
    dto: DeepPartial<Patient>,
    entityManager?: EntityManager,
  ): Promise<Patient> {
    const repository = entityManager
      ? entityManager.getRepository(Patient)
      : this.repository;

    const data: Patient = repository.create(dto);

    return repository.save(data);
  }

  addToUser(
    patientId: string,
    userId: string,
    entityManager?: EntityManager,
  ): Promise<void> {
    const repository = entityManager
      ? entityManager.getRepository(Patient)
      : this.repository;

    return repository
      .createQueryBuilder()
      .relation(Patient, 'users')
      .of(patientId)
      .add(userId);
  }
}
