import { SyncEngine } from './SyncEngine';
import { createLogger } from '@onebillionlearners/shared';

// Note: this previously declared `implements ISyncService`, but no such
// interface exists anywhere in @onebillionlearners/domain (verified: no
// interface of any name exposes initialize/sync/queueOperation), and no
// application-layer code depends on SyncService through a domain interface
// — packages/ui/src/components/SyncInitializer.tsx imports the concrete
// class directly. This was a stale import with no corresponding type, not
// a renamed or misplaced interface. If a domain-level sync contract is
// wanted (e.g. so application use cases could depend on abstraction rather
// than this concrete infrastructure class), that is a product/architecture
// decision requiring someone to specify the intended contract — not
// something to invent here.
export class SyncService {
  private syncEngine: SyncEngine;
  private logger = createLogger('SyncService');
  private isSyncing = false;

  constructor() {
    this.syncEngine = new SyncEngine();
  }

  async initialize(): Promise<void> {
    await this.syncEngine.initialize();
    this.logger.info('SyncService initialized');

    // Listen to online/offline events
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline.bind(this));
      // Optionally, sync on page load
      if (navigator.onLine) {
        await this.sync();
      }
    }
  }

  private async handleOnline(): Promise<void> {
    this.logger.info('Online detected, syncing...');
    await this.sync();
  }

  async sync(): Promise<void> {
    if (this.isSyncing) return;
    this.isSyncing = true;
    try {
      await this.syncEngine.sync();
    } catch (error) {
      this.logger.error('Sync failed', { error });
    } finally {
      this.isSyncing = false;
    }
  }

  // Method to queue an operation from any repository
  async queueOperation(collection: string, action: 'create' | 'update' | 'delete', data: any): Promise<void> {
    await this.syncEngine.queueOperation(collection, action, data);
  }
}