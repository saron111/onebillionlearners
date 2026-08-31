import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { User, UserRole } from '@onebillionlearners/domain';

export class FirestoreUserRepository extends FirestoreRepository<User> {
  protected collectionName = 'users';

  protected fromFirestore(data: DocumentData, id: string): User {
    return new User(id, {
      email: data.email,
      displayName: data.displayName,
      role: data.role as UserRole,
      photoURL: data.photoURL,
      emailVerified: data.emailVerified ?? false,
    });
  }

  protected toFirestore(entity: User): DocumentData {
    return {
      email: entity.email,
      displayName: entity.displayName,
      role: entity.role,
      photoURL: entity.photoURL,
      emailVerified: entity.emailVerified,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const { where } = await import('firebase/firestore');
    const users = await this.queryConstraints([where('email', '==', email)]);
    return users.length > 0 ? users[0] : null;
  }
}
