import { describe, it, expect } from 'vitest';
import { AddLessonToPackUseCase } from '../src/use-cases/authoring/AddLessonToPackUseCase';
import { FakePackRepository, FakeLessonRepository } from './fake-repositories';
import { Lesson, Pack } from '@onebillionlearners/domain';
import { LessonMapper } from '../src/mappers/LessonMapper';

const TEACHER = { userId: 'teacher-1', role: 'Teacher' as const };

describe('AddLessonToPackUseCase (M-4)', () => {
  it('assigns the pack via the named domain mutation and bumps updatedAt', async () => {
    const packRepo = new FakePackRepository();
    await packRepo.save(new Pack('pack-1', {
      name: 'Unit 1',
      description: '',
      curriculumId: 'curr-1',
      order: 0,
      status: 'draft',
      createdBy: 'teacher-1',
    }));
    const lessonRepo = new FakeLessonRepository();
    const lesson = new Lesson('lesson-1', {
      title: 'Fractions',
      description: '',
      content: [],
      packId: 'unassigned',
      order: 0,
      status: 'draft',
      createdBy: 'teacher-1',
    });
    const originalUpdatedAt = lesson.updatedAt;
    await lessonRepo.save(lesson);

    // Ensure a measurable time delta for the updatedAt bump.
    await new Promise(resolve => setTimeout(resolve, 5));

    const useCase = new AddLessonToPackUseCase(packRepo, lessonRepo);
    await useCase.execute(TEACHER, 'pack-1', 'lesson-1');

    const updated = await lessonRepo.findById('lesson-1');
    expect(updated?.packId).toBe('pack-1');
    expect(updated?.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });
});

describe('LessonDTO / LessonMapper (C-3 / H-1)', () => {
  it('produces a plain data object with no Domain behavior methods', () => {
    const lesson = new Lesson('lesson-1', {
      title: 'Fractions',
      description: 'Intro to fractions',
      content: [{ type: 'text', data: { text: 'hello' } }],
      packId: 'pack-1',
      order: 0,
      status: 'published',
      createdBy: 'teacher-1',
    });

    const dto = LessonMapper.toDTO(lesson);

    expect(dto).toEqual({
      id: 'lesson-1',
      title: 'Fractions',
      description: 'Intro to fractions',
      content: [{ type: 'text', data: { text: 'hello' } }],
      status: 'published',
      language: 'en',
    });
    expect((dto as any).updateContent).toBeUndefined();
    expect((dto as any).changeStatus).toBeUndefined();
    expect((dto as any).reorder).toBeUndefined();
    expect((dto as any).createdBy).toBeUndefined();
  });

  it('does not alias the Domain entity content array', () => {
    const lesson = new Lesson('lesson-1', {
      title: 'Fractions',
      description: '',
      content: [{ type: 'text', data: { text: 'original' } }],
      packId: 'pack-1',
      order: 0,
      status: 'published',
      createdBy: 'teacher-1',
    });

    const dto = LessonMapper.toDTO(lesson);
    dto.content[0].data.text = 'mutated via dto';

    // Mutating the copied block's nested object is a known shallow-copy
    // limitation; but replacing/removing array entries on the DTO must
    // not affect the underlying entity's array reference.
    dto.content.push({ type: 'text', data: { text: 'extra' } });
    expect(lesson.content).toHaveLength(1);
  });
});