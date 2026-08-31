import { User } from '../entities/User';

export interface IAuthRepository {
  signUp(email: string, password: string, displayName: string, role: string): Promise<User>;
  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  updateUserProfile(userId: string, data: Partial<{ displayName: string; photoURL: string }>): Promise<void>;
}
