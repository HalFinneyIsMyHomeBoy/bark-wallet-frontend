import { useState } from 'react';
import { walletApi, lightningApi } from '../api/client';
import { Send as SendIcon, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Send() {
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sendType, setSendType] = useState<'ark' | 'lightning'>('ark');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const amountNum = amount ? parseInt(amount) : null;
      
      if (sendType === 'lightning') {
        const response = await lightningApi.pay({
          destination,
          amount_sat: amountNum,
          comment: comment || null,
        });
        setSuccess(`Payment successful! Preimage: ${response.preimage}`);
      } else {
        const response = await walletApi.send({
          destination,
          amount_sat: amountNum,
          comment: comment || null,
        });
        setSuccess(response.message);
      }
      
      // Reset form
      setDestination('');
      setAmount('');
      setComment('');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to send payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Send Payment</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Send funds via Ark or Lightning</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Payment Type
          </label>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setSendType('ark')}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                sendType === 'ark'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              Ark Payment
            </button>
            <button
              type="button"
              onClick={() => setSendType('lightning')}
              className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                sendType === 'lightning'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              Lightning Payment
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Destination
            </label>
            <input
              type="text"
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={
                sendType === 'lightning'
                  ? 'Invoice, offer, or lightning address'
                  : 'Ark address, invoice, or lightning address'
              }
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {sendType === 'lightning'
                ? 'Enter a BOLT11 invoice, offer, or lightning address'
                : 'Enter an Ark address, BOLT11 invoice, LNURL, or lightning address'}
            </p>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount (sats) {sendType === 'lightning' && <span className="text-gray-400 dark:text-gray-500">(optional for invoices)</span>}
            </label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount in satoshis"
              min="0"
              step="1"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {sendType === 'lightning' && (
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Comment (optional)
              </label>
              <input
                type="text"
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Payment comment"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Only supported when paying to lightning addresses
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg p-4 flex items-center">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
              <p className="text-green-800 dark:text-green-200">{success}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Sending...
              </>
            ) : (
              <>
                <SendIcon className="h-5 w-5 mr-2" />
                Send Payment
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

