import { IBookmarkRepository } from '@onebillionlearners/domain';
import { Bookmark } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

export class GetBookmarksUseCase {
  private logger = createLogger('GetBookmarksUseCase');

  constructor(private bookmarkRepo: IBookmarkRepository) {}

  async execute(caller: Caller, userId: string): Promise<Bookmark[]> {
    requireOwnerOrRole(caller, userId);
    return this.bookmarkRepo.findByUser(userId);
  }
}