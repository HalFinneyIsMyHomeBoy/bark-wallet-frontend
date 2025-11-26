import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { walletApi, onchainApi, Movement, TransactionInfo, UtxoInfo } from '../api/client';
import { Wallet, TrendingUp, AlertCircle, CheckCircle2, ArrowUpRight, ArrowDownLeft, History, Clock } from 'lucide-react';
import ConnectionStatus from '../components/ConnectionStatus';
import BalanceCard from '../components/BalanceCard';
import TransactionModal from '../components/TransactionModal';
import { calculateTransactionAmount } from '../utils/transactionParser';

type RecentTransaction = {
  id: string;
  type: 'movement' | 'onchain';
  movement?: Movement;
  onchain?: TransactionInfo;
  timestamp: number;
};

export default function Dashboard() {
  const [walletBalance, setWalletBalance] = useState<any>(null);
  const [onchainBalance, setOnchainBalance] = useState<any>(null);
  const [recentTransactions, setRecentTransactions] = useState<RecentTransaction[]>([]);
  const [utxos, setUtxos] = useState<UtxoInfo[]>([]);
  const [txConfirmations, setTxConfirmations] = useState<Map<string, boolean>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionInfo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [wallet, onchain, movements, onchainTxs, utxos] = await Promise.all([
        walletApi.getBalance(),
        onchainApi.getBalance(),
        walletApi.getMovements().catch(() => []), // Don't fail if movements fail
        onchainApi.getTransactions().catch(() => []), // Don't fail if onchain transactions fail
        onchainApi.getUtxos().catch(() => []), // Get UTXOs to match with transactions
      ]);
      setWalletBalance(wallet);
      setOnchainBalance(onchain);
      setUtxos(utxos || []);
      
      // Determine confirmation status from UTXOs (backend provides confirmation_height)
      // A transaction is confirmed if any of its UTXOs have a non-null confirmation_height
      const confirmations = new Map<string, boolean>();
      onchainTxs.forEach((tx) => {
        const txUtxos = (utxos || []).filter(utxo => utxo.outpoint.startsWith(tx.txid));
        // Transaction is confirmed if at least one UTXO has a confirmation_height
        const isConfirmed = txUtxos.some(utxo => utxo.confirmation_height !== null && utxo.confirmation_height !== undefined);
        confirmations.set(tx.txid, isConfirmed);
      });
      setTxConfirmations(confirmations);
      
      // Combine movements and onchain transactions, sort by date
      const combined: RecentTransaction[] = [
        ...movements.map((m) => ({
          id: `movement-${m.id}`,
          type: 'movement' as const,
          movement: m,
          timestamp: new Date(m.time.created_at).getTime(),
        })),
        ...onchainTxs.map((tx) => ({
          id: `onchain-${tx.txid}`,
          type: 'onchain' as const,
          onchain: tx,
          timestamp: Date.now(), // Onchain transactions don't have timestamps in the API, use current time
        })),
      ];
      
      // Sort by timestamp (most recent first) and take top 5
      combined.sort((a, b) => b.timestamp - a.timestamp);
      setRecentTransactions(combined.slice(0, 5));
    } catch (err: any) {
      setError(err.message || 'Failed to load wallet data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const formatSats = (sats: number) => {
    return new Intl.NumberFormat('en-US').format(sats);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading && !walletBalance) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <p className="text-red-800 dark:text-red-200">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Overview of your Bark wallet</p>
      </div>

      <ConnectionStatus />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
        <BalanceCard
          title="Ark Wallet Balance"
          balance={walletBalance?.spendable_sat || 0}
          pending={walletBalance?.pending_in_round_sat || 0}
          icon={Wallet}
        />
        <BalanceCard
          title="Onchain Balance"
          balance={onchainBalance?.trusted_spendable_sat || 0}
          pending={onchainBalance?.untrusted_pending_sat || 0}
          icon={TrendingUp}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 dark:bg-blue-900 rounded-md p-3">
              <Wallet className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Lightning Send</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatSats(walletBalance?.pending_lightning_send_sat || 0)} sats
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 dark:bg-green-900 rounded-md p-3">
              <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Lightning Receive (Claimable)</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatSats(walletBalance?.pending_lightning_receive?.claimable_sat || 0)} sats
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-100 dark:bg-yellow-900 rounded-md p-3">
              <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Board</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatSats(walletBalance?.pending_board_sat || 0)} sats
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-100 dark:bg-purple-900 rounded-md p-3">
              <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Onchain Confirmed</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatSats(onchainBalance?.confirmed_sat || 0)} sats
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transaction History */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recent Transactions</h2>
          <Link
            to="/history"
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium flex items-center"
          >
            View All
            <History className="h-4 w-4 ml-1" />
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
            <History className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentTransactions.map((tx) => {
                if (tx.type === 'movement' && tx.movement) {
                  const movement = tx.movement;
                  return (
                    <div
                      key={tx.id}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center flex-1 min-w-0">
                          {movement.effective_balance_sat >= 0 ? (
                            <ArrowDownLeft className="h-5 w-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {movement.subsystem.name} - {movement.subsystem.kind}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(movement.time.created_at)}
                            </p>
                          </div>
                        </div>
                        <div className="ml-4 flex items-center">
                          <p
                            className={`text-sm font-semibold ${
                              movement.effective_balance_sat >= 0
                                ? 'text-green-600 dark:text-green-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {movement.effective_balance_sat >= 0 ? '+' : ''}
                            {formatSats(movement.effective_balance_sat)} sats
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                } else if (tx.type === 'onchain' && tx.onchain) {
                  const onchainTx = tx.onchain;
                  const shortTxid = `${onchainTx.txid.substring(0, 12)}...${onchainTx.txid.substring(onchainTx.txid.length - 8)}`;
                  const amount = calculateTransactionAmount(onchainTx.txid, utxos || []);
                  // Check confirmation status: first from blockchain API, then fallback to UTXO confirmation_height
                  const blockchainConfirmed = txConfirmations.get(onchainTx.txid);
                  const txUtxo = utxos?.find(utxo => utxo.outpoint.startsWith(onchainTx.txid));
                  const utxoConfirmed = txUtxo?.confirmation_height !== null && txUtxo?.confirmation_height !== undefined;
                  // Use blockchain status if available, otherwise use UTXO status
                  const isConfirmed = blockchainConfirmed !== undefined ? blockchainConfirmed : utxoConfirmed;
                  const isPending = !isConfirmed;
                  
                  return (
                    <div
                      key={tx.id}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center flex-1 min-w-0">
                          {isConfirmed ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-3 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              Onchain Transaction {isPending && <span className="text-yellow-600 dark:text-yellow-400">(Pending)</span>}
                            </p>
                            <button
                              onClick={() => {
                                setSelectedTransaction(onchainTx);
                                setIsModalOpen(true);
                              }}
                              className="text-xs text-gray-500 dark:text-gray-400 font-mono hover:text-primary-600 dark:hover:text-primary-400 underline cursor-pointer text-left"
                            >
                              {shortTxid}
                            </button>
                          </div>
                        </div>
                        <div className="ml-4 flex items-center">
                          <p className={`text-sm font-semibold ${isPending ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>
                            {formatSats(amount)} sats
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        )}
      </div>

      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          utxos={utxos || []}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTransaction(null);
          }}
        />
      )}
    </div>
  );
}

