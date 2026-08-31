import { BaseEntity } from './BaseEntity';

export type UserRole = 'Student' | 'Teacher' | 'Parent' | 'Admin';

export interface UserProps {
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
  emailVerified?: boolean;
}

export class User extends BaseEntity {
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
  emailVerified: boolean;

  constructor(id: string, props: UserProps) {
    super(id);
    this.email = props.email;
    this.displayName = props.displayName;
    this.role = props.role;
    this.photoURL = props.photoURL;
    this.emailVerified = props.emailVerified ?? false;
  }

  updateProfile(displayName: string, photoURL?: string): void {
    this.displayName = displayName;
    this.photoURL = photoURL;
    this.updatedAt = new Date();
  }

  verifyEmail(): void {
    this.emailVerified = true;
    this.updatedAt = new Date();
  }
}
