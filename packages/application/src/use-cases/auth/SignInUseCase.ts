import { IAuthRepository } from '@onebillionlearners/domain';
import { IUserRepository } from '@onebillionlearners/domain';
import { User } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';

export class SignInUseCase {
  private logger = createLogger('SignInUseCase');

  constructor(
    private authRepository: IAuthRepository,
    private userRepository: IUserRepository,
  ) {}

  async execute(email: string, password: string): Promise<User> {
    const authUser = await this.authRepository.signIn(email, password);
    const persistedUser = await this.userRepository.findById(authUser.id);
    if (!persistedUser) {
      this.logger.warn(`No persisted user profile found for authenticated user ${authUser.id}; role cannot be resolved reliably.`);
      return authUser;
    }
    return persistedUser;
  }
}
