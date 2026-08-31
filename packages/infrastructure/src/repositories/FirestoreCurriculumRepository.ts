import { DocumentData, where } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Curriculum } from '@onebillionlearners/domain';

export class FirestoreCurriculumRepository extends FirestoreRepository<Curriculum> {
  protected collectionName = 'curricula';

  protected fromFirestore(data: DocumentData, id: string): Curriculum {
    return new Curriculum(id, {
      name: data.name,
      description: data.description,
      schoolId: data.schoolId,
      status: data.status,
      createdBy: data.createdBy,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Curriculum): DocumentData {
    return {
      name: entity.name,
      description: entity.description,
      schoolId: entity.schoolId,
      status: entity.status,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findBySchool(schoolId: string): Promise<Curriculum[]> {
    return this.queryConstraints([where('schoolId', '==', schoolId)]);
  }

  async findByStatus(status: 'draft' | 'published' | 'archived'): Promise<Curriculum[]> {
    return this.queryConstraints([where('status', '==', status)]);
  }
}
