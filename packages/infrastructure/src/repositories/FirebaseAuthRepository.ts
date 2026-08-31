import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '@onebillionlearners/config';
import { User, UserRole } from '@onebillionlearners/domain';
import { IAuthRepository } from '@onebillionlearners/domain';

export class FirebaseAuthRepository implements IAuthRepository {
  async signUp(email: string, password: string, displayName: string, role: UserRole): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, { displayName });

    return this.mapFirebaseUserToDomainUser(firebaseUser, role);
  }

  async signIn(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return this.mapFirebaseUserToDomainUser(userCredential.user);
  }

  async signOut(): Promise<void> {
    await signOut(auth);
  }

  async getCurrentUser(): Promise<User | null> {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        unsubscribe();
        if (firebaseUser) {
          resolve(this.mapFirebaseUserToDomainUser(firebaseUser));
        } else {
          resolve(null);
        }
      });
    });
  }

  async updateUserProfile(userId: string, data: Partial<{ displayName: string; photoURL: string }>): Promise<void> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      throw new Error('No user logged in');
    }
    await updateProfile(firebaseUser, data);
  }

  private mapFirebaseUserToDomainUser(firebaseUser: FirebaseUser, role?: UserRole): User {
    return new User(firebaseUser.uid, {
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '',
      role: role || 'Student',
      photoURL: firebaseUser.photoURL || undefined,
      emailVerified: firebaseUser.emailVerified,
    });
  }
}
