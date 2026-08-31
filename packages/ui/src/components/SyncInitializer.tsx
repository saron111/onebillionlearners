'use client';

import { useEffect } from 'react';
import { SyncService } from '@onebillionlearners/infrastructure';

let syncService: SyncService | null = null;

export function SyncInitializer() {
  useEffect(() => {
    const init = async () => {
      if (!syncService) {
        syncService = new SyncService();
        await syncService.initialize();
        console.log('SyncService initialized');
      }
    };
    init();
  }, []);

  return null;
}
