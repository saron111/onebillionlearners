import { Lesson, LessonContent } from '@onebillionlearners/domain';
import { ILessonRepository } from '@onebillionlearners/domain';
import { IAIProvider } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreateLessonUseCase {
  private logger = createLogger('CreateLessonUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private aiProvider: IAIProvider
  ) {}

  async execute(
    caller: Caller,
    title: string,
    description: string,
    packId: string,
    order: number,
    createdBy: string,
    generateContent: boolean = false,
    topic?: string
  ): Promise<Lesson> {
    requireRole(caller, ['Teacher', 'Admin']);
    let content: LessonContent[] = [];
    if (generateContent && topic) {
      // Generate lesson content using AI
      const generatedText = await this.aiProvider.generateLessonContent(topic, 'beginner');
      content = [
        {
          type: 'text',
          data: { text: generatedText }
        }
      ];
      this.logger.info(`Generated content for lesson: ${title}`);
    }

    const lesson = new Lesson(crypto.randomUUID(), {
      title,
      description,
      content,
      packId,
      order,
      status: 'draft',
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.lessonRepo.save(lesson);
    this.logger.info(`Lesson created: ${lesson.id} (${title})`);
    return lesson;
  }
}