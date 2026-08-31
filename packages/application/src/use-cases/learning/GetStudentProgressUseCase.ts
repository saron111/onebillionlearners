import { IProgressRepository } from '@onebillionlearners/domain';
import { Progress } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

export class GetStudentProgressUseCase {
  private logger = createLogger('GetStudentProgressUseCase');

  constructor(private progressRepo: IProgressRepository) {}

  async execute(caller: Caller, userId: string): Promise<Progress[]> {
    requireOwnerOrRole(caller, userId);
    return this.progressRepo.findByUser(userId);
  }
}