import { IBookmarkRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

export class UnbookmarkLessonUseCase {
  private logger = createLogger('UnbookmarkLessonUseCase');

  constructor(private bookmarkRepo: IBookmarkRepository) {}

  async execute(caller: Caller, userId: string, lessonId: string): Promise<void> {
    requireOwnerOrRole(caller, userId);
    const bookmark = await this.bookmarkRepo.findByUserAndLesson(userId, lessonId);
    if (!bookmark) {
      throw new NotFoundError('Bookmark', `${userId}-${lessonId}`);
    }
    await this.bookmarkRepo.delete(bookmark.id);
    this.logger.info(`User ${userId} unbookmarked lesson ${lessonId}`);
  }
}