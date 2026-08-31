import { describe, it, expect } from 'vitest';
import { UpdatePackUseCase } from '../src/use-cases/authoring/UpdatePackUseCase';
import { FakePackRepository } from './fake-repositories';
import { Pack } from '@onebillionlearners/domain';
 
const TEACHER = { userId: 'teacher-1', role: 'Teacher' as const };
 
describe('UpdatePackUseCase (M-3)', () => {
  it('applies name and description together when both are provided', async () => {
    const packRepo = new FakePackRepository();
    await packRepo.save(new Pack('pack-1', {
      name: 'Old name',
      description: 'Old description',
      curriculumId: 'curr-1',
      order: 0,
      status: 'draft',
      createdBy: 'teacher-1',
    }));
    const useCase = new UpdatePackUseCase(packRepo);
 
    await useCase.execute(TEACHER, 'pack-1', { name: 'New name', description: 'New description' });
 
    const updated = await packRepo.findById('pack-1');
    expect(updated?.name).toBe('New name');
    expect(updated?.description).toBe('New description');
  });
 
  it('applies an explicitly-provided empty string description rather than treating it as "not provided"', async () => {
    const packRepo = new FakePackRepository();
    await packRepo.save(new Pack('pack-1', {
      name: 'Old name',
      description: 'Old description',
      curriculumId: 'curr-1',
      order: 0,
      status: 'draft',
      createdBy: 'teacher-1',
    }));
    const useCase = new UpdatePackUseCase(packRepo);

    await useCase.execute(TEACHER, 'pack-1', { name: 'Old name', description: '' });

    const updated = await packRepo.findById('pack-1');
    expect(updated?.name).toBe('Old name');
    expect(updated?.description).toBe('');
  });

  it('leaves name/description untouched when neither is provided', async () => {
    const packRepo = new FakePackRepository();
    await packRepo.save(new Pack('pack-1', {
      name: 'Old name',
      description: 'Old description',
      curriculumId: 'curr-1',
      order: 0,
      status: 'draft',
      createdBy: 'teacher-1',
    }));
    const useCase = new UpdatePackUseCase(packRepo);

    await useCase.execute(TEACHER, 'pack-1', { order: 3 });

    const updated = await packRepo.findById('pack-1');
    expect(updated?.name).toBe('Old name');
    expect(updated?.description).toBe('Old description');
    expect(updated?.order).toBe(3);
  });
})