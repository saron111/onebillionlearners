import { DocumentData, where } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Organization } from '@onebillionlearners/domain';

export class FirestoreOrganizationRepository extends FirestoreRepository<Organization> {
  protected collectionName = 'organizations';

  protected fromFirestore(data: DocumentData, id: string): Organization {
    return new Organization(id, {
      name: data.name,
      description: data.description,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Organization): DocumentData {
    return {
      name: entity.name,
      description: entity.description,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByName(name: string): Promise<Organization[]> {
    return this.queryConstraints([where('name', '==', name)]);
  }
}
