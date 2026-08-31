import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Quiz } from '@onebillionlearners/domain';

export class FirestoreQuizRepository extends FirestoreRepository<Quiz> {
  protected collectionName = 'quizzes';

  protected fromFirestore(data: DocumentData, id: string): Quiz {
    return new Quiz(id, {
      title: data.title,
      lessonId: data.lessonId,
      questions: data.questions,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Quiz): DocumentData {
    return {
      title: entity.title,
      lessonId: entity.lessonId,
      questions: entity.questions,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByLesson(lessonId: string): Promise<Quiz[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([where('lessonId', '==', lessonId)]);
  }
}
