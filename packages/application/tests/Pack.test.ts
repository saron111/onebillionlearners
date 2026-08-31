import { describe, it, expect } from 'vitest';
import { NotFoundError } from '@onebillionlearners/shared';
import { CreatePackUseCase } from '../src/use-cases/authoring/CreatePackUseCase';
import { FakePackRepository, FakeCurriculumRepository } from './fake-repositories';
import { Curriculum } from '@onebillionlearners/domain';

const TEACHER = { userId: 'teacher-1', role: 'Teacher' as const };

describe('CreatePackUseCase (H-3)', () => {
  it('throws NotFoundError when the parent curriculum does not exist', async () => {
    const useCase = new CreatePackUseCase(new FakePackRepository(), new FakeCurriculumRepository());
    await expect(
      useCase.execute(TEACHER, 'Unit 1', 'desc', 'missing-curriculum', 0, 'teacher-1')
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('creates the pack when the parent curriculum exists', async () => {
    const curriculumRepo = new FakeCurriculumRepository();
    await curriculumRepo.save(new Curriculum('curr-1', {
      name: 'Math',
      schoolId: 'school-1',
      status: 'draft',
      createdBy: 'admin-1',
    }));
    const packRepo = new FakePackRepository();
    const useCase = new CreatePackUseCase(packRepo, curriculumRepo);

    const pack = await useCase.execute(TEACHER, 'Unit 1', 'desc', 'curr-1', 0, 'teacher-1');

    expect(pack.curriculumId).toBe('curr-1');
    expect(await packRepo.findById(pack.id)).not.toBeNull();
  });
});