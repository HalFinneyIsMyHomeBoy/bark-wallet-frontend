import { useEffect, useRef } from 'react';
import { walletApi, onchainApi } from '../api/client';
import { useNotifications } from '../contexts/NotificationContext';

const STORAGE_KEY_MOVEMENTS = 'bark-wallet-seen-movements';
const STORAGE_KEY_ONCHAIN_TXS = 'bark-wallet-seen-onchain-txs';

export function useTransactionMonitor() {
  const { addNotification } = useNotifications();
  const lastMovementIdsRef = useRef<Set<number>>(new Set());
  const lastOnchainTxidsRef = useRef<Set<string>>(new Set());
  const isInitializedRef = useRef(false);

  // Load previously seen transaction IDs from localStorage
  useEffect(() => {
    try {
      const storedMovements = localStorage.getItem(STORAGE_KEY_MOVEMENTS);
      if (storedMovements) {
        const ids = JSON.parse(storedMovements) as number[];
        lastMovementIdsRef.current = new Set(ids);
      }

      const storedOnchainTxs = localStorage.getItem(STORAGE_KEY_ONCHAIN_TXS);
      if (storedOnchainTxs) {
        const txids = JSON.parse(storedOnchainTxs) as string[];
        lastOnchainTxidsRef.current = new Set(txids);
      }
    } catch (err) {
      console.error('Failed to load seen transaction IDs from localStorage:', err);
    }
  }, []);

  // Save seen transaction IDs to localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY_MOVEMENTS,
        JSON.stringify(Array.from(lastMovementIdsRef.current))
      );
      localStorage.setItem(
        STORAGE_KEY_ONCHAIN_TXS,
        JSON.stringify(Array.from(lastOnchainTxidsRef.current))
      );
    } catch (err) {
      console.error('Failed to save seen transaction IDs to localStorage:', err);
    }
  };

  useEffect(() => {
    let intervalId: number;

    const checkForNewTransactions = async () => {
      try {
        // Check for new onchain transactions first (before movements set the flag)
        try {
          const onchainTxs = await onchainApi.getTransactions();
          if (!isInitializedRef.current) {
            // On first run, just store the IDs without showing notifications
            onchainTxs.forEach((tx) => {
              lastOnchainTxidsRef.current.add(tx.txid);
            });
            saveToStorage();
          } else {
            const newTxs = onchainTxs.filter(
              (tx) => !lastOnchainTxidsRef.current.has(tx.txid)
            );

            for (const tx of newTxs) {
              lastOnchainTxidsRef.current.add(tx.txid);
              saveToStorage();
              // Onchain transactions are usually detected via movements,
              // but we'll show a notification if we detect a new one
              addNotification({
                type: 'info',
                title: 'New Onchain Transaction',
                message: `Transaction ${tx.txid.substring(0, 16)}... detected`,
              });
            }
          }
        } catch (err) {
          // onchain transactions endpoint might not be available
          console.debug('Could not check onchain transactions:', err);
        }

        // Check for new Ark/Lightning movements
        const movements = await walletApi.getMovements();
        
        if (!isInitializedRef.current) {
          // On first run, just store the IDs without showing notifications
          movements.forEach((m) => lastMovementIdsRef.current.add(m.id));
          isInitializedRef.current = true;
          saveToStorage();
          return;
        }

        // Find new movements
        const newMovements = movements.filter(
          (m) => !lastMovementIdsRef.current.has(m.id)
        );

        for (const movement of newMovements) {
          lastMovementIdsRef.current.add(movement.id);
          saveToStorage();

          // Determine transaction type and direction
          const isReceive = movement.effective_balance_sat > 0;
          const amount = Math.abs(movement.effective_balance_sat);
          const formatSats = (sats: number) => 
            new Intl.NumberFormat('en-US').format(sats);

          let title = '';
          let type: 'success' | 'info' = 'success';

          if (movement.subsystem.name === 'lightning') {
            if (isReceive) {
              title = 'Lightning Payment Received';
            } else {
              title = 'Lightning Payment Sent';
              type = 'info';
            }
          } else if (movement.subsystem.name === 'onchain') {
            if (isReceive) {
              title = 'Onchain Payment Received';
            } else {
              title = 'Onchain Payment Sent';
              type = 'info';
            }
          } else {
            // Ark transaction
            if (isReceive) {
              title = 'Ark Payment Received';
            } else {
              title = 'Ark Payment Sent';
              type = 'info';
            }
          }

          const message = isReceive
            ? `Received ${formatSats(amount)} sats via ${movement.subsystem.name}`
            : `Sent ${formatSats(amount)} sats via ${movement.subsystem.name}`;

          addNotification({
            type,
            title,
            message,
          });
        }
      } catch (err) {
        console.error('Error checking for new transactions:', err);
      }
    };

    // Check immediately, then every 3 seconds
    checkForNewTransactions();
    intervalId = setInterval(checkForNewTransactions, 3000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [addNotification]);
}

