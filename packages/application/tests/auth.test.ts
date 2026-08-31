import { describe, it, expect } from 'vitest';
import { SignUpUseCase } from '../src/use-cases/auth/SignUpUseCase';
import { SignInUseCase } from '../src/use-cases/auth/SignInUseCase';
import { GetCurrentUserUseCase } from '../src/use-cases/auth/GetCurrentUserUseCase';
import { FakeAuthRepository, FakeUserRepository } from './fake-repositories';
import { User } from '@onebillionlearners/domain';

describe('Auth identity persistence (C-1)', () => {
  it('signup persists a durable Firestore-style user record', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);

    const user = await signUp.execute('teacher@example.com', 'pw', 'Ms. Rivera');

    const persisted = await userRepo.findById(user.id);
    expect(persisted).not.toBeNull();
    expect(persisted?.email).toBe('teacher@example.com');
  });

  it('sign-in retrieves the persisted role rather than defaulting to Student', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);
    const signIn = new SignInUseCase(authRepo, userRepo);

    // A Teacher account here represents one already promoted/persisted by
    // some other trusted mechanism (see authorization.test.ts's "Admin
    // signup privilege escalation" suite for how public signup itself is
    // now locked to Student). SignInUseCase must still resolve whatever
    // role is actually persisted, not re-derive or default it.
    await signUp.execute('teacher@example.com', 'pw', 'Ms. Rivera');
    await userRepo.save(new User(authRepo.nextUid, {
      email: 'teacher@example.com',
      displayName: 'Ms. Rivera',
      role: 'Teacher',
      emailVerified: false,
    }));
    const signedInUser = await signIn.execute('teacher@example.com', 'pw');

    // FakeAuthRepository.signIn (like the real FirebaseAuthRepository)
    // has no way to know the role and would default to 'Student' if
    // SignInUseCase trusted it directly.
    expect(signedInUser.role).toBe('Teacher');
  });

  it('current-user retrieves the persisted role rather than defaulting to Student', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);
    const getCurrentUser = new GetCurrentUserUseCase(authRepo, userRepo);

    // Same rationale as above: an Admin profile already persisted (e.g. by
    // a trusted out-of-band mechanism), not created via public signup.
    await signUp.execute('admin@example.com', 'pw', 'Root Admin');
    await userRepo.save(new User(authRepo.nextUid, {
      email: 'admin@example.com',
      displayName: 'Root Admin',
      role: 'Admin',
      emailVerified: false,
    }));
    const currentUser = await getCurrentUser.execute();

    expect(currentUser).not.toBeNull();
    expect(currentUser?.role).toBe('Admin');
  });

  it('current-user returns null when nobody is signed in', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const getCurrentUser = new GetCurrentUserUseCase(authRepo, userRepo);

    const currentUser = await getCurrentUser.execute();
    expect(currentUser).toBeNull();
  });
});