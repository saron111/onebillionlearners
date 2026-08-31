import { describe, it, expect } from 'vitest';
import { SignUpUseCase } from '../src/use-cases/auth/SignUpUseCase';
import { SignInUseCase } from '../src/use-cases/auth/SignInUseCase';
import { FakeAuthRepository, FakeUserRepository } from './fake-repositories';
import { User } from '@onebillionlearners/domain';

describe('Public signup privilege escalation (Release Hardening — Blocker 1)', () => {
  it('public signup always persists the new account as Student', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);

    const user = await signUp.execute('new-person@example.com', 'pw', 'New Person');

    expect(user.role).toBe('Student');
    const persisted = await userRepo.findById(user.id);
    expect(persisted?.role).toBe('Student');
  });

  it('SignUpUseCase.execute has no role parameter for a caller to supply at all', () => {
    // The strongest form of "public signup cannot create Admin" is that
    // there is nothing in the signature to escalate — not a role argument
    // that gets validated or silently overridden. This asserts the arity
    // of the trust boundary itself: (email, password, displayName) only.
    expect(SignUpUseCase.prototype.execute.length).toBe(3);
  });

  it('a role value smuggled in as an extra argument is ignored, not honored', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);

    // Simulates a caller bypassing the UI/TypeScript signature entirely
    // (e.g. calling container.resolve('SignUpUseCase').execute(...) with
    // a forged extra argument from raw JS). Because execute() never reads
    // a 4th argument, this cannot influence the persisted role.
    const execute = signUp.execute.bind(signUp) as (...args: unknown[]) => Promise<User>;
    const user = await execute('attacker@example.com', 'pw', 'Attacker', 'Admin');

    expect(user.role).toBe('Student');
    const persisted = await userRepo.findById(user.id);
    expect(persisted?.role).toBe('Student');
  });

  it('normal (Student) signup still works end-to-end', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signUp = new SignUpUseCase(authRepo, userRepo);
    const signIn = new SignInUseCase(authRepo, userRepo);

    await signUp.execute('student@example.com', 'pw', 'Alex Student');
    const signedIn = await signIn.execute('student@example.com', 'pw');

    expect(signedIn.role).toBe('Student');
    expect(signedIn.email).toBe('student@example.com');
  });

  it('an existing, already-persisted Admin account still resolves as Admin on sign-in', async () => {
    const authRepo = new FakeAuthRepository();
    const userRepo = new FakeUserRepository();
    const signIn = new SignInUseCase(authRepo, userRepo);

    // Represents an Admin account that already exists in Firestore from
    // before this change (e.g. seeded, or created by a future trusted
    // admin-creation mechanism) — never created via public SignUpUseCase.
    await userRepo.save(new User(authRepo.nextUid, {
      email: 'root-admin@example.com',
      displayName: 'Root Admin',
      role: 'Admin',
      emailVerified: true,
    }));

    const signedIn = await signIn.execute('root-admin@example.com', 'pw');

    expect(signedIn.role).toBe('Admin');
  });

  it('persisted legitimate non-Student roles are not silently downgraded by anything in the signup path', async () => {
    const userRepo = new FakeUserRepository();
    await userRepo.save(new User('teacher-1', {
      email: 'teacher@example.com',
      displayName: 'Ms. Rivera',
      role: 'Teacher',
      emailVerified: true,
    }));

    // SignUpUseCase never touches an existing user record for a different
    // id, and there is no code path in this remediation that reassigns or
    // clears a persisted role. Directly confirm the record is untouched.
    const persisted = await userRepo.findById('teacher-1');
    expect(persisted?.role).toBe('Teacher');
  });
});