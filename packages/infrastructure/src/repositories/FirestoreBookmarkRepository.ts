import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Bookmark } from '@onebillionlearners/domain';

export class FirestoreBookmarkRepository extends FirestoreRepository<Bookmark> {
  protected collectionName = 'bookmarks';

  protected fromFirestore(data: DocumentData, id: string): Bookmark {
    return new Bookmark(id, {
      userId: data.userId,
      lessonId: data.lessonId,
      createdAt: data.createdAt?.toDate(),
    });
  }

  protected toFirestore(entity: Bookmark): DocumentData {
    return {
      userId: entity.userId,
      lessonId: entity.lessonId,
      createdAt: entity.createdAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByUser(userId: string): Promise<Bookmark[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([where('userId', '==', userId)]);
  }

  async findByUserAndLesson(userId: string, lessonId: string): Promise<Bookmark | null> {
    const { where } = await import('firebase/firestore');
    const results = await this.queryConstraints([
      where('userId', '==', userId),
      where('lessonId', '==', lessonId)
    ]);
    return results.length > 0 ? results[0] : null;
  }
}
