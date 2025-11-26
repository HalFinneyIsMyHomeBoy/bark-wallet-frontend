import { useEffect, useState } from 'react';
import { walletApi } from '../api/client';
import { Wifi, WifiOff } from 'lucide-react';

export default function ConnectionStatus() {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const checkConnection = async () => {
    try {
      const isConnected = await walletApi.isConnected();
      setConnected(isConnected);
    } catch (err) {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return null;
  }

  return (
    <div className={`mb-6 rounded-lg p-4 flex items-center ${
      connected
        ? 'bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700'
        : 'bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700'
    }`}>
      {connected ? (
        <>
          <Wifi className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
          <span className="text-green-800 dark:text-green-200 font-medium">Connected to Ark server</span>
        </>
      ) : (
        <>
          <WifiOff className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <span className="text-red-800 dark:text-red-200 font-medium">Not connected to Ark server</span>
        </>
      )}
    </div>
  );
}

