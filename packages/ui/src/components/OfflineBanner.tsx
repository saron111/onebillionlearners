'use client';

import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-yellow-500 text-black p-2 text-center z-50">
      You are offline. Changes will be saved when you reconnect.
    </div>
  );
}
