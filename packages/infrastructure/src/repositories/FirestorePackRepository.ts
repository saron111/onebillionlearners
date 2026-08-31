import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Pack } from '@onebillionlearners/domain';

export class FirestorePackRepository extends FirestoreRepository<Pack> {
  protected collectionName = 'packs';

  protected fromFirestore(data: DocumentData, id: string): Pack {
    return new Pack(id, {
      name: data.name,
      description: data.description,
      curriculumId: data.curriculumId,
      order: data.order ?? 0,
      status: data.status || 'draft',
      createdBy: data.createdBy || 'unknown',
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Pack): DocumentData {
    return {
      name: entity.name,
      description: entity.description,
      curriculumId: entity.curriculumId,
      order: entity.order,
      status: entity.status,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByCurriculum(curriculumId: string): Promise<Pack[]> {
    const { where, orderBy } = await import('firebase/firestore');
    return this.queryConstraints([
      where('curriculumId', '==', curriculumId),
      orderBy('order', 'asc')
    ]);
  }
}
