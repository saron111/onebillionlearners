import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Version } from '@onebillionlearners/domain';

export class FirestoreVersionRepository extends FirestoreRepository<Version> {
  protected collectionName = 'versions';

  protected fromFirestore(data: DocumentData, id: string): Version {
    return new Version(id, {
      lessonId: data.lessonId,
      versionNumber: data.versionNumber,
      content: data.content,
      createdBy: data.createdBy,
      comment: data.comment,
      createdAt: data.createdAt?.toDate(),
    });
  }

  protected toFirestore(entity: Version): DocumentData {
    return {
      lessonId: entity.lessonId,
      versionNumber: entity.versionNumber,
      content: entity.content,
      createdBy: entity.createdBy,
      comment: entity.comment,
      createdAt: entity.createdAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByLesson(lessonId: string): Promise<Version[]> {
    const { where, orderBy } = await import('firebase/firestore');
    return this.queryConstraints([
      where('lessonId', '==', lessonId),
      orderBy('versionNumber', 'desc')
    ]);
  }

  async getLatestVersion(lessonId: string): Promise<Version | null> {
    const { where, orderBy, limit } = await import('firebase/firestore');
    const results = await this.queryConstraints([
      where('lessonId', '==', lessonId),
      orderBy('versionNumber', 'desc'),
      limit(1)
    ]);
    return results.length > 0 ? results[0] : null;
  }
}
