import { BaseEntity } from '@onebillionlearners/domain';

export class InMemoryRepository<T extends BaseEntity> {
  protected store = new Map<string, T>();

  async findById(id: string): Promise<T | null> {
    return this.store.get(id) ?? null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.store.values());
  }

  async count(): Promise<number> {
    return this.store.size;
  }

  async save(entity: T): Promise<void> {
    this.store.set(entity.id, entity);
  }

  async update(entity: T): Promise<void> {
    this.store.set(entity.id, entity);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}