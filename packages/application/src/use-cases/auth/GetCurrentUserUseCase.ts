import { IAuthRepository, IUserRepository } from '@onebillionlearners/domain';
import { User } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';

export class GetCurrentUserUseCase {
  private logger = createLogger('GetCurrentUserUseCase');

  constructor(
    private authRepository: IAuthRepository,
    private userRepository: IUserRepository,
  ) {}

  async execute(): Promise<User | null> {
    const authUser = await this.authRepository.getCurrentUser();
    if (!authUser) return null;
    const persistedUser = await this.userRepository.findById(authUser.id);
    if (!persistedUser) {
      this.logger.warn(`No persisted user profile found for authenticated user ${authUser.id}; role cannot be resolved reliably.`);
      return authUser;
    }
    return persistedUser;
  }
}