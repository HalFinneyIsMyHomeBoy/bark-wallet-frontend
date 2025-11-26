import { useEffect, useState } from 'react';
import { walletApi, onchainApi, Movement, TransactionInfo, UtxoInfo } from '../api/client';
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2, XCircle, Copy, Check, Bitcoin } from 'lucide-react';
import TransactionModal from '../components/TransactionModal';
import { calculateTransactionAmount } from '../utils/transactionParser';

export default function History() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [onchainTransactions, setOnchainTransactions] = useState<TransactionInfo[]>([]);
  const [utxos, setUtxos] = useState<UtxoInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionInfo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        loadMovements(),
        loadOnchainTransactions(),
        loadUtxos()
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  const loadMovements = async () => {
    try {
      setError(null);
      const data = await walletApi.getMovements();
      setMovements(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load movements');
    }
  };

  const loadOnchainTransactions = async () => {
    try {
      const data = await onchainApi.getTransactions();
      setOnchainTransactions(data);
      console.log('Loaded onchain transactions:', data.length);
    } catch (err: any) {
      console.error('Failed to load onchain transactions:', err);
      // Don't set error for onchain transactions, just log it
    }
  };

  const loadUtxos = async () => {
    try {
      const data = await onchainApi.getUtxos();
      setUtxos(data);
    } catch (err: any) {
      console.error('Failed to load UTXOs:', err);
    }
  };

  const formatSats = (sats: number) => {
    return new Intl.NumberFormat('en-US').format(sats);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusIcon = (status: string) => {
    if (status.toLowerCase().includes('complete') || status.toLowerCase().includes('success')) {
      return <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />;
    }
    if (status.toLowerCase().includes('fail') || status.toLowerCase().includes('error')) {
      return <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
    }
    return <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />;
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4">
        <p className="text-red-800 dark:text-red-200">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Transaction History</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">View all wallet movements and transactions</p>
      </div>

      {movements.length === 0 && onchainTransactions.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Onchain Transactions */}
          {onchainTransactions.map((tx) => {
            const copyId = `onchain-${tx.txid}`;
            const isCopied = copiedId === copyId;
            const shortTxid = `${tx.txid.substring(0, 16)}...${tx.txid.substring(tx.txid.length - 8)}`;
            const amount = calculateTransactionAmount(tx.txid, utxos);
            return (
              <div key={tx.txid} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <Bitcoin className="h-6 w-6 text-orange-600 mr-3" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Onchain Transaction
                      </h3>
                      <button
                        onClick={() => {
                          setSelectedTransaction(tx);
                          setIsModalOpen(true);
                        }}
                        className="text-sm text-gray-500 dark:text-gray-400 font-mono hover:text-primary-600 dark:hover:text-primary-400 underline cursor-pointer text-left"
                      >
                        {shortTxid}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(tx.txid, copyId)}
                    className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                    title="Copy transaction ID"
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Transaction ID</p>
                    <button
                      onClick={() => {
                        setSelectedTransaction(tx);
                        setIsModalOpen(true);
                      }}
                      className="text-sm font-mono text-gray-700 dark:text-gray-300 break-all hover:text-primary-600 dark:hover:text-primary-400 underline cursor-pointer text-left"
                    >
                      {tx.txid}
                    </button>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Amount</p>
                    <p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                      {formatSats(amount)} sats
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Ark Movements */}
          {movements.map((movement) => (
            <div key={movement.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  {movement.effective_balance_sat >= 0 ? (
                    <ArrowDownLeft className="h-6 w-6 text-green-600 mr-3" />
                  ) : (
                    <ArrowUpRight className="h-6 w-6 text-red-600 mr-3" />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {movement.subsystem.name} - {movement.subsystem.kind}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(movement.time.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  {getStatusIcon(movement.status)}
                  <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    {movement.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Effective Balance</p>
                  <p className={`text-lg font-semibold ${
                    movement.effective_balance_sat >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {movement.effective_balance_sat >= 0 ? '+' : ''}
                    {formatSats(movement.effective_balance_sat)} sats
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Intended Balance</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {movement.intended_balance_sat >= 0 ? '+' : ''}
                    {formatSats(movement.intended_balance_sat)} sats
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Offchain Fee</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {formatSats(movement.offchain_fee_sat)} sats
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Movement ID</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">#{movement.id}</p>
                </div>
              </div>

              {movement.sent_to.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Sent To:</p>
                  <div className="space-y-2">
                    {movement.sent_to.map((dest, idx) => {
                      const copyId = `sent-${movement.id}-${idx}`;
                      const isCopied = copiedId === copyId;
                      return (
                        <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded p-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                Amount: {formatSats(dest.amount_sat)} sats
                              </p>
                              <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all overflow-wrap-anywhere">
                                {dest.destination}
                              </p>
                            </div>
                            <button
                              onClick={() => copyToClipboard(dest.destination, copyId)}
                              className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                              title="Copy invoice"
                            >
                              {isCopied ? (
                                <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {movement.received_on.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Received On:</p>
                  <div className="space-y-2">
                    {movement.received_on.map((dest, idx) => {
                      const copyId = `received-${movement.id}-${idx}`;
                      const isCopied = copiedId === copyId;
                      return (
                        <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded p-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                Amount: {formatSats(dest.amount_sat)} sats
                              </p>
                              <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all overflow-wrap-anywhere">
                                {dest.destination}
                              </p>
                            </div>
                            <button
                              onClick={() => copyToClipboard(dest.destination, copyId)}
                              className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                              title="Copy invoice"
                            >
                              {isCopied ? (
                                <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {movement.time.completed_at && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Completed: {formatDate(movement.time.completed_at)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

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

