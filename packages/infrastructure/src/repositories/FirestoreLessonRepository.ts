import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Lesson } from '@onebillionlearners/domain';

export class FirestoreLessonRepository extends FirestoreRepository<Lesson> {
  protected collectionName = 'lessons';

  protected fromFirestore(data: DocumentData, id: string): Lesson {
    return new Lesson(id, {
      title: data.title,
      description: data.description,
      content: data.content || [],
      packId: data.packId,
      order: data.order ?? 0,
      status: data.status || 'draft',
      createdBy: data.createdBy,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
      // Lessons persisted before the language field existed have no
      // `language` in Firestore; default to 'en' rather than undefined
      // (matches the Lesson constructor's own default).
      language: data.language ?? 'en',
    });
  }

  protected toFirestore(entity: Lesson): DocumentData {
    return {
      title: entity.title,
      description: entity.description,
      content: entity.content,
      packId: entity.packId,
      order: entity.order,
      status: entity.status,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
      language: entity.language,
    };
  }

  async findByPack(packId: string): Promise<Lesson[]> {
    const { where, orderBy } = await import('firebase/firestore');
    return this.queryConstraints([
      where('packId', '==', packId),
      orderBy('order', 'asc')
    ]);
  }
}