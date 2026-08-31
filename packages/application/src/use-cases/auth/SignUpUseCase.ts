import { IAuthRepository } from '@onebillionlearners/domain';
import { IUserRepository } from '@onebillionlearners/domain';
import { User } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';

/**
 * Public self-registration.
 *
 * SECURITY: this use case is the actual trust boundary for public signup —
 * it is reachable by any unauthenticated client (there is no signed-in
 * caller to check a role against, unlike every other use case in this
 * package). It therefore does NOT accept a role from its caller at all:
 * accepting one and then validating/ignoring it would still leave a caller
 * able to influence the persisted role by calling this method directly
 * (e.g. via `container.resolve('SignUpUseCase').execute(...)` with a
 * forged argument, bypassing any UI that merely hides the option).
 *
 * Every account created through public signup is persisted as 'Student'.
 * This repository has no invite/approval/promotion mechanism for creating
 * Teacher, Parent, or Admin accounts (verified: no such use case, page, or
 * repository method exists anywhere in the codebase) — that is a real gap
 * for a future, separately-authenticated "admin creates/promotes a user"
 * capability, not something to invent here. Existing Admin/Teacher/Parent
 * accounts already persisted in Firestore are untouched by this use case
 * and continue to resolve their real role via SignInUseCase /
 * GetCurrentUserUseCase, which read the persisted profile rather than
 * trusting anything supplied at signup.
 */
export class SignUpUseCase {
  private logger = createLogger('SignUpUseCase');

  constructor(
    private authRepository: IAuthRepository,
    private userRepository: IUserRepository,
  ) {}

  async execute(email: string, password: string, displayName: string): Promise<User> {
    // 1. Create the Firebase Auth identity. The returned Domain User's id
    //    is the Firebase UID (see FirebaseAuthRepository.signUp). The role
    //    passed here is fixed at 'Student' — it is never derived from
    //    caller input.
    const authUser = await this.authRepository.signUp(email, password, displayName, 'Student');

    // 2. Persist the corresponding application profile under that same
    //    id, so it survives beyond the in-memory object returned by
    //    signUp(). The role is set explicitly to 'Student' here too,
    //    independent of whatever authRepository.signUp() returned, so a
    //    faulty or malicious IAuthRepository implementation can't
    //    escalate the persisted role either.
    const persistedUser = new User(authUser.id, {
      email: authUser.email,
      displayName: authUser.displayName,
      role: 'Student',
      photoURL: authUser.photoURL,
      emailVerified: authUser.emailVerified,
    });
    await this.userRepository.save(persistedUser);

    this.logger.info(`User signed up and persisted: ${persistedUser.id} (Student)`);
    return persistedUser;
  }
}