import { IBookmarkRepository } from '@onebillionlearners/domain';
import { Bookmark } from '@onebillionlearners/domain';
import { ILessonRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

export class BookmarkLessonUseCase {
  private logger = createLogger('BookmarkLessonUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private bookmarkRepo: IBookmarkRepository
  ) {}

  async execute(caller: Caller, userId: string, lessonId: string): Promise<Bookmark> {
    requireOwnerOrRole(caller, userId);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }
    // Check if already bookmarked
    const existing = await this.bookmarkRepo.findByUserAndLesson(userId, lessonId);
    if (existing) {
      return existing; // already bookmarked
    }
    const bookmark = new Bookmark(crypto.randomUUID(), {
      userId,
      lessonId,
      createdAt: new Date(),
    });
    await this.bookmarkRepo.save(bookmark);
    this.logger.info(`User ${userId} bookmarked lesson ${lessonId}`);
    return bookmark;
  }
}