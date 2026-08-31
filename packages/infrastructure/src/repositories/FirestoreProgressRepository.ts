import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Progress } from '@onebillionlearners/domain';

export class FirestoreProgressRepository extends FirestoreRepository<Progress> {
  protected collectionName = 'progress';

  protected fromFirestore(data: DocumentData, id: string): Progress {
    return new Progress(id, {
      userId: data.userId,
      lessonId: data.lessonId,
      completed: data.completed,
      score: data.score,
      completedAt: data.completedAt?.toDate() || null,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Progress): DocumentData {
    return {
      userId: entity.userId,
      lessonId: entity.lessonId,
      completed: entity.completed,
      score: entity.score,
      completedAt: entity.completedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByUserAndLesson(userId: string, lessonId: string): Promise<Progress | null> {
    const { where } = await import('firebase/firestore');
    const results = await this.queryConstraints([
      where('userId', '==', userId),
      where('lessonId', '==', lessonId)
    ]);
    return results.length > 0 ? results[0] : null;
  }

  async findByUser(userId: string): Promise<Progress[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([where('userId', '==', userId)]);
  }
}
