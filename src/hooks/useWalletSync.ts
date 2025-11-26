import { useEffect } from 'react';
import { walletApi } from '../api/client';

/**
 * Hook that periodically syncs the wallet with the backend
 * Runs every 10 seconds to keep the wallet state up to date
 */
export function useWalletSync() {
  useEffect(() => {
    const syncWallet = async () => {
      try {
        await walletApi.sync();
        console.debug('Wallet synced successfully');
      } catch (err) {
        console.error('Error syncing wallet:', err);
        // Don't show error to user, just log it
        // The wallet will continue to sync on the next interval
      }
    };

    // Sync immediately on mount
    syncWallet();

    // Then sync every 10 seconds
    const intervalId = setInterval(syncWallet, 10000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);
}

