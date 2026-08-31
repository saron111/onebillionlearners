import { DocumentData, where } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { School } from '@onebillionlearners/domain';

export class FirestoreSchoolRepository extends FirestoreRepository<School> {
  protected collectionName = 'schools';

  protected fromFirestore(data: DocumentData, id: string): School {
    return new School(id, {
      name: data.name,
      organizationId: data.organizationId,
      address: data.address,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: School): DocumentData {
    return {
      name: entity.name,
      organizationId: entity.organizationId,
      address: entity.address,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByOrganization(organizationId: string): Promise<School[]> {
    return this.queryConstraints([where('organizationId', '==', organizationId)]);
  }
}
