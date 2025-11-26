import { X, Copy, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { TransactionInfo, UtxoInfo } from '../api/client';
import { calculateTransactionAmount, parseTransactionInputs } from '../utils/transactionParser';

interface TransactionModalProps {
  transaction: TransactionInfo;
  utxos: UtxoInfo[];
  isOpen: boolean;
  onClose: () => void;
}

export default function TransactionModal({
  transaction,
  utxos,
  isOpen,
  onClose,
}: TransactionModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Mempool.space explorer URL for signet
  const mempoolBase = 'https://mempool.space/signet';
  
  if (!isOpen) return null;

  const formatSats = (sats: number) => {
    return new Intl.NumberFormat('en-US').format(sats);
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const txUtxos = utxos.filter(utxo => utxo.outpoint.startsWith(transaction.txid));
  const amount = calculateTransactionAmount(transaction.txid, utxos);
  const isConfirmed = txUtxos.some(utxo => utxo.confirmation_height !== null);
  const confirmationHeight = txUtxos.find(utxo => utxo.confirmation_height !== null)?.confirmation_height;

  // Parse transaction inputs
  const inputs = parseTransactionInputs(transaction.tx);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Transaction Details
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Transaction ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Transaction ID
            </label>
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm font-mono text-gray-900 dark:text-white break-all bg-gray-50 dark:bg-gray-900 p-3 rounded">
                {transaction.txid}
              </p>
              <button
                onClick={() => copyToClipboard(transaction.txid, 'txid')}
                className="flex-shrink-0 p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                title="Copy transaction ID"
              >
                {copiedField === 'txid' ? (
                  <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>
              <a
                href={`${mempoolBase}/tx/${transaction.txid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                title="View on Mempool.space"
              >
                <ExternalLink className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <p className={`text-sm font-semibold ${isConfirmed ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                {isConfirmed ? 'Confirmed' : 'Pending'}
              </p>
            </div>
            {confirmationHeight && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirmation Height
                </label>
                <p className="text-sm text-gray-900 dark:text-white">
                  {formatSats(confirmationHeight)}
                </p>
              </div>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount
            </label>
            <p className="text-2xl font-semibold text-orange-600 dark:text-orange-400">
              {formatSats(amount)} sats
            </p>
          </div>

          {/* Inputs */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Inputs ({inputs.length})
            </label>
            {inputs.length > 0 ? (
              <div className="space-y-2">
                {inputs.map((input, idx) => {
                  const copyId = `input-${idx}`;
                  const isCopied = copiedField === copyId;
                  const outpoint = `${input.prevTxid}:${input.prevIndex}`;
                  return (
                    <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                            Previous Output
                          </p>
                          <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all">
                            {outpoint}
                          </p>
                          <div className="mt-2 flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                            <span>Index: {input.prevIndex}</span>
                            <span>Script Length: {input.scriptLength} bytes</span>
                            <span>Sequence: 0x{input.sequence.toString(16)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => copyToClipboard(outpoint, copyId)}
                            className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                            title="Copy outpoint"
                          >
                            {isCopied ? (
                              <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <a
                            href={`${mempoolBase}/tx/${input.prevTxid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                            title="View previous transaction"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                No inputs found (parsing may have failed)
              </p>
            )}
          </div>

          {/* UTXOs */}
          {txUtxos.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Outputs ({txUtxos.length})
              </label>
              <div className="space-y-2">
                {txUtxos.map((utxo, idx) => {
                  const copyId = `utxo-${idx}`;
                  const isCopied = copiedField === copyId;
                  return (
                    <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                            Outpoint
                          </p>
                          <p className="text-xs font-mono text-gray-700 dark:text-gray-300 break-all">
                            {utxo.outpoint}
                          </p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white mt-2">
                            {formatSats(utxo.amount_sat)} sats
                          </p>
                          {utxo.confirmation_height !== null && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Confirmed at block {formatSats(utxo.confirmation_height)}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => copyToClipboard(utxo.outpoint, copyId)}
                          className="flex-shrink-0 p-1.5 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                          title="Copy outpoint"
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

          {/* Transaction Hex */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Raw Transaction (Hex)
            </label>
            <div className="flex items-start gap-2">
              <p className="flex-1 text-xs font-mono text-gray-700 dark:text-gray-300 break-all bg-gray-50 dark:bg-gray-900 p-3 rounded max-h-32 overflow-y-auto">
                {transaction.tx}
              </p>
              <button
                onClick={() => copyToClipboard(transaction.tx, 'txhex')}
                className="flex-shrink-0 p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                title="Copy transaction hex"
              >
                {copiedField === 'txhex' ? (
                  <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Size: {formatSats(transaction.tx.length / 2)} bytes
            </p>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

