import { useState } from 'react';
import { walletApi, lightningApi, onchainApi } from '../api/client';
import { Download, Copy, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function Receive() {
  const [receiveType, setReceiveType] = useState<'ark' | 'lightning' | 'onchain'>('ark');
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setAddress(null);
    setInvoice(null);
    setCopied(false);

    try {
      if (receiveType === 'lightning') {
        const amountNum = amount ? parseInt(amount) : undefined;
        if (!amountNum) {
          alert('Please enter an amount for Lightning invoice');
          return;
        }
        if (amountNum < 1000) {
          alert('Amount must be at least 1000 sats for Lightning invoices');
          return;
        }
        const response = await lightningApi.createInvoice({ amount_sat: amountNum });
        setInvoice(response.invoice);
      } else if (receiveType === 'ark') {
        const response = await walletApi.getAddress();
        setAddress(response.address);
      } else {
        const response = await onchainApi.getAddress();
        setAddress(response.address);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.detail || err.message || 'Failed to generate address/invoice';
      console.error('Error generating invoice/address:', err);
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Receive Payment</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Generate an address or invoice to receive funds</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Receive Type
          </label>
          <div className="grid grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => {
                setReceiveType('ark');
                setAddress(null);
                setInvoice(null);
              }}
              className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                receiveType === 'ark'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              Ark Address
            </button>
            <button
              type="button"
              onClick={() => {
                setReceiveType('lightning');
                setAddress(null);
                setInvoice(null);
              }}
              className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                receiveType === 'lightning'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              Lightning Invoice
            </button>
            <button
              type="button"
              onClick={() => {
                setReceiveType('onchain');
                setAddress(null);
                setInvoice(null);
              }}
              className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                receiveType === 'onchain'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              Onchain Address
            </button>
          </div>
        </div>

        {receiveType === 'lightning' && (
          <div className="mb-6">
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount (sats)
            </label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount in satoshis (minimum 1000)"
              min="1000"
              step="1"
              required
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-primary-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mb-6"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Generating...
            </>
          ) : (
            <>
              <Download className="h-5 w-5 mr-2" />
              Generate {receiveType === 'lightning' ? 'Invoice' : 'Address'}
            </>
          )}
        </button>

        {(address || invoice) && (
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border-2 border-dashed border-gray-300 dark:border-gray-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                {receiveType === 'lightning' ? 'Lightning Invoice' : `${receiveType === 'ark' ? 'Ark' : 'Onchain'} Address`}
              </h3>
              <button
                onClick={() => copyToClipboard(address || invoice || '')}
                className="flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5 mr-1" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm font-mono break-all text-gray-800 dark:text-gray-200">
                {address || invoice}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-center">
              <div className="bg-white dark:bg-gray-800 p-4 rounded border border-gray-200 dark:border-gray-700">
                {(address || invoice) && (
                  <QRCodeSVG
                    value={address || invoice || ''}
                    size={256}
                    level="M"
                    includeMargin={true}
                    className="w-64 h-64"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

