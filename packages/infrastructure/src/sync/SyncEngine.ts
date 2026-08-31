import { IndexedDBAdapter } from '../indexeddb/IndexedDBAdapter';
import { FirestoreLessonRepository } from '../repositories/FirestoreLessonRepository';
import { FirestoreQuizRepository } from '../repositories/FirestoreQuizRepository';
import { FirestoreProgressRepository } from '../repositories/FirestoreProgressRepository';
import { createLogger } from '@onebillionlearners/shared';

interface SyncQueueItem {
  id?: number;
  collection: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
  synced: boolean;
}

export class SyncEngine {
  private dbAdapter: IndexedDBAdapter;
  private logger = createLogger('SyncEngine');
  private lessonRepo = new FirestoreLessonRepository();
  private quizRepo = new FirestoreQuizRepository();
  private progressRepo = new FirestoreProgressRepository();

  constructor() {
    this.dbAdapter = new IndexedDBAdapter('LocalLearnDB');
  }

  // ✅ Add this method
  async initialize(): Promise<void> {
    await this.dbAdapter.open();
    this.logger.info('SyncEngine initialized');
  }

  async queueOperation(collection: string, action: 'create' | 'update' | 'delete', data: any): Promise<void> {
    const item: SyncQueueItem = {
      collection,
      action,
      data,
      timestamp: Date.now(),
      synced: false,
    };
    await this.dbAdapter.put('syncQueue', item);
    this.logger.debug(`Queued ${action} on ${collection}`);
  }

  async sync(): Promise<void> {
    const queue = await this.dbAdapter.getAll<SyncQueueItem>('syncQueue');
    const pending = queue.filter(item => !item.synced);
    if (pending.length === 0) {
      this.logger.debug('No pending items to sync');
      return;
    }

    this.logger.info(`Syncing ${pending.length} items...`);

    for (const item of pending) {
      try {
        await this.processItem(item);
        item.synced = true;
        await this.dbAdapter.put('syncQueue', item);
      } catch (error) {
        this.logger.error(`Failed to sync item ${item.id}`, { error });
      }
    }
    this.logger.info('Sync complete');
  }

  private async processItem(item: SyncQueueItem): Promise<void> {
    const { collection, action, data } = item;
    let repo;
    switch (collection) {
      case 'lessons':
        repo = this.lessonRepo;
        break;
      case 'quizzes':
        repo = this.quizRepo;
        break;
      case 'progress':
        repo = this.progressRepo;
        break;
      default:
        throw new Error(`Unknown collection: ${collection}`);
    }

    // Conflict resolution (last-write-wins)
    if (action === 'update' || action === 'delete') {
      const existing = await repo.findById(data.id);
      if (existing) {
        const localUpdatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date(0);
        const remoteUpdatedAt = existing.updatedAt || new Date(0);
        if (remoteUpdatedAt > localUpdatedAt) {
          this.logger.warn(`Conflict: remote version of ${data.id} is newer. Skipping local ${action}.`);
          return;
        }
      }
    }

    switch (action) {
      case 'create':
        await repo.save(data);
        break;
      case 'update':
        await repo.update(data);
        break;
      case 'delete':
        await repo.delete(data.id);
        break;
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async clearSyncQueue(): Promise<void> {
    await this.dbAdapter.clear('syncQueue');
  }
}
