import { useState, useEffect } from 'react';
import { walletApi, onchainApi, initApi, updateApiBaseURL } from '../api/client';
import { useTheme } from '../contexts/ThemeContext';
import { useConfig } from '../contexts/ConfigContext';
import { RefreshCw, CheckCircle2, AlertCircle, Moon, Sun, Save, RotateCcw, Key, Eye, EyeOff, Copy, Shield } from 'lucide-react';

export default function Settings() {
  const { config, updateConfig, resetConfig } = useConfig();
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState(config.apiUrl);
  const [configSaved, setConfigSaved] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();
  
  // Mnemonic state
  const [generatedMnemonic, setGeneratedMnemonic] = useState<string | null>(null);
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [restoreMnemonic, setRestoreMnemonic] = useState('');
  const [birthdayHeight, setBirthdayHeight] = useState<string>('');
  const [mnemonicError, setMnemonicError] = useState<string | null>(null);
  const [mnemonicSuccess, setMnemonicSuccess] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [restoring, setRestoring] = useState(false);

  // Update local state when config changes
  useEffect(() => {
    setApiUrl(config.apiUrl);
  }, [config]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncSuccess(false);
    setSyncError(null);

    try {
      // Sync both the Ark wallet and the onchain wallet
      await Promise.all([
        walletApi.sync(),
        onchainApi.sync(),
      ]);
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (err: any) {
      setSyncError(err.message || 'Failed to sync wallet');
    } finally {
      setSyncing(false);
    }
  };

  const handleGenerateMnemonic = async () => {
    setGenerating(true);
    setMnemonicError(null);
    setMnemonicSuccess(null);
    setGeneratedMnemonic(null);
    setShowMnemonic(false);

    try {
      const response = await initApi.createWallet({
        network: 'signet', // Default to signet, could be made configurable
      });
      setGeneratedMnemonic(response.mnemonic);
      setMnemonicSuccess(response.warning || 'New wallet created! Please write down and securely store your mnemonic seed phrase.');
    } catch (err: any) {
      setMnemonicError(err.message || 'Failed to create wallet');
    } finally {
      setGenerating(false);
    }
  };

  const handleRestoreMnemonic = async () => {
    if (!restoreMnemonic.trim()) {
      setMnemonicError('Please enter a mnemonic seed phrase');
      return;
    }

    setRestoring(true);
    setMnemonicError(null);
    setMnemonicSuccess(null);

    try {
      const birthday = birthdayHeight.trim() ? parseInt(birthdayHeight, 10) : undefined;
      if (birthdayHeight.trim() && (isNaN(birthday!) || birthday! < 0)) {
        throw new Error('Birthday height must be a valid non-negative number');
      }

      const response = await initApi.restoreWallet({
        mnemonic: restoreMnemonic.trim(),
        network: 'signet', // Default to signet, could be made configurable
        birthday_height: birthday,
      });
      setMnemonicSuccess(response.message || 'Wallet restored successfully. Please restart the server to use the wallet.');
      setRestoreMnemonic('');
      setBirthdayHeight('');
      setTimeout(() => setMnemonicSuccess(null), 5000);
    } catch (err: any) {
      setMnemonicError(err.message || 'Failed to restore wallet from mnemonic seed');
    } finally {
      setRestoring(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setMnemonicSuccess('Mnemonic copied to clipboard');
      setTimeout(() => setMnemonicSuccess(null), 2000);
    }).catch(() => {
      setMnemonicError('Failed to copy to clipboard');
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your wallet settings</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Wallet Sync</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Manually sync your wallet with the Ark server and blockchain to update balances, transactions, and confirmation statuses.
          </p>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {syncing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="h-5 w-5 mr-2" />
                Sync Wallet
              </>
            )}
          </button>

          {syncSuccess && (
            <div className="mt-4 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg p-4 flex items-center">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
              <p className="text-green-800 dark:text-green-200">Wallet synced successfully</p>
            </div>
          )}

          {syncError && (
            <div className="mt-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4 flex items-center">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
              <p className="text-red-800 dark:text-red-200">{syncError}</p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Appearance</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Customize the appearance of the wallet interface.
          </p>
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <div className="flex items-center">
              {isDarkMode ? (
                <Moon className="h-5 w-5 text-gray-600 dark:text-gray-300 mr-3" />
              ) : (
                <Sun className="h-5 w-5 text-gray-600 dark:text-gray-300 mr-3" />
              )}
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isDarkMode ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Mnemonic Seed</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Generate a new mnemonic seed or restore an existing wallet from a mnemonic seed phrase.
            <strong className="block mt-2 text-red-600 dark:text-red-400">
              ⚠️ Warning: Keep your mnemonic seed secure and never share it with anyone. Anyone with access to your mnemonic can control your wallet.
            </strong>
          </p>

          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 flex items-start">
              <Shield className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Security Notice:</strong> Generating a new mnemonic will create a new wallet. 
                Make sure to back up your mnemonic seed phrase in a secure location. If you lose it, you will lose access to your funds.
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">Generate New Mnemonic</h4>
                <button
                  onClick={handleGenerateMnemonic}
                  disabled={generating}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Key className="h-5 w-5 mr-2" />
                      Generate New Mnemonic
                    </>
                  )}
                </button>

                {generatedMnemonic && (
                  <div className="mt-4 bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Your Mnemonic Seed Phrase:
                      </label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowMnemonic(!showMnemonic)}
                          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                          title={showMnemonic ? 'Hide mnemonic' : 'Show mnemonic'}
                        >
                          {showMnemonic ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(generatedMnemonic)}
                          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                          title="Copy to clipboard"
                        >
                          <Copy className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      {showMnemonic ? (
                        <p className="text-sm font-mono text-gray-900 dark:text-white break-words">
                          {generatedMnemonic}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          ••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Write down these words in order and store them securely. This is your only way to recover your wallet.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">Restore from Mnemonic</h4>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="restoreMnemonic" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Mnemonic Seed Phrase
                    </label>
                    <textarea
                      id="restoreMnemonic"
                      value={restoreMnemonic}
                      onChange={(e) => setRestoreMnemonic(e.target.value)}
                      placeholder="Enter your 12-word mnemonic seed phrase"
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="birthdayHeight" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Birthday Height (Optional)
                    </label>
                    <input
                      id="birthdayHeight"
                      type="number"
                      value={birthdayHeight}
                      onChange={(e) => setBirthdayHeight(e.target.value)}
                      placeholder="Block height when wallet was created (optional)"
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      The block height when your wallet was first created. This helps speed up wallet restoration.
                    </p>
                  </div>
                  <button
                    onClick={handleRestoreMnemonic}
                    disabled={restoring || !restoreMnemonic.trim()}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {restoring ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Restoring...
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-5 w-5 mr-2" />
                        Restore Wallet
                      </>
                    )}
                  </button>
                </div>
              </div>

              {mnemonicError && (
                <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4 flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
                  <p className="text-red-800 dark:text-red-200">{mnemonicError}</p>
                </div>
              )}

              {mnemonicSuccess && (
                <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg p-4 flex items-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
                  <p className="text-green-800 dark:text-green-200">{mnemonicSuccess}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">API Configuration</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Configure the Bark REST API server URL. Transaction confirmation status is determined from the backend's blockchain sync.
          </p>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="apiUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                API URL
              </label>
              <input
                id="apiUrl"
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder={import.meta.env.VITE_API_URL || 'http://localhost:8080 (or leave empty for proxy)'}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                The Bark REST API server URL. Leave empty to use Vite proxy in development.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  updateConfig({ apiUrl });
                  updateApiBaseURL(apiUrl);
                  setConfigSaved(true);
                  setTimeout(() => setConfigSaved(false), 3000);
                }}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 flex items-center"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Configuration
              </button>
              <button
                onClick={() => {
                  resetConfig();
                  setApiUrl('');
                  updateApiBaseURL('');
                }}
                className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 flex items-center"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset to Defaults
              </button>
            </div>

            {configSaved && (
              <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg p-4 flex items-center">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
                <p className="text-green-800 dark:text-green-200">Configuration saved successfully</p>
              </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                <strong>Current API URL:</strong> {config.apiUrl || '(using Vite proxy)'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

