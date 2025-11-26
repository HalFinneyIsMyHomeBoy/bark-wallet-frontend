import axios, { AxiosInstance } from 'axios';

// Create API instance factory
function createApiInstance(baseURL: string): AxiosInstance {
  return axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// Default instance for backward compatibility (uses env var or empty string)
const defaultBaseURL = import.meta.env.VITE_API_URL || '';
let api = createApiInstance(defaultBaseURL);

// Function to update the API instance baseURL
export function updateApiBaseURL(baseURL: string) {
  api = createApiInstance(baseURL);
}

// Types based on the OpenAPI schema
export interface Balance {
  spendable_sat: number;
  pending_lightning_send_sat: number;
  pending_lightning_receive: {
    total_sat: number;
    claimable_sat: number;
  };
  pending_in_round_sat: number;
  pending_board_sat: number;
  pending_exit_sat?: number | null;
}

export interface Address {
  address: string;
}

export interface SendRequest {
  destination: string;
  amount_sat?: number | null;
  comment?: string | null;
}

export interface SendResponse {
  message: string;
}

export interface LightningInvoiceRequest {
  amount_sat: number;
}

export interface InvoiceInfo {
  invoice: string;
}

export interface LightningPayRequest {
  destination: string;
  amount_sat?: number | null;
  comment?: string | null;
}

export interface LightningPayResponse {
  message: string;
  preimage: string;
}

export interface Movement {
  id: number;
  status: string;
  subsystem: {
    name: string;
    kind: string;
  };
  intended_balance_sat: number;
  effective_balance_sat: number;
  offchain_fee_sat: number;
  sent_to: Array<{ destination: string; amount_sat: number }>;
  received_on: Array<{ destination: string; amount_sat: number }>;
  input_vtxos: string[];
  output_vtxos: string[];
  exited_vtxos: string[];
  time: {
    created_at: string;
    updated_at: string;
    completed_at?: string | null;
  };
}

export interface ConnectedResponse {
  connected: boolean;
}

export interface OnchainBalance {
  total_sat: number;
  trusted_spendable_sat: number;
  immature_sat: number;
  trusted_pending_sat: number;
  untrusted_pending_sat: number;
  confirmed_sat: number;
}

export interface OnchainSendRequest {
  destination: string;
  amount_sat: number;
}

export interface Send {
  txid: string;
}

export interface GenerateMnemonicResponse {
  mnemonic: string;
  message?: string;
}

export interface RestoreMnemonicRequest {
  mnemonic: string;
  birthday_height?: number | null;
}

export interface RestoreMnemonicResponse {
  message: string;
}

export interface InitStatusResponse {
  initialized: boolean;
  datadir: string;
}

export interface CreateWalletRequest {
  network: string;
  ark_server?: string;
  esplora?: string;
  bitcoind?: string;
  bitcoind_cookie?: string;
  bitcoind_user?: string;
  bitcoind_pass?: string;
}

export interface CreateWalletResponse {
  message: string;
  mnemonic: string;
  warning: string;
}

export interface RestoreWalletRequest {
  mnemonic: string;
  network: string;
  birthday_height?: number;
  ark_server?: string;
  esplora?: string;
  bitcoind?: string;
  bitcoind_cookie?: string;
  bitcoind_user?: string;
  bitcoind_pass?: string;
}

export interface RestoreWalletResponse {
  message: string;
}

// API functions
export const walletApi = {
  getBalance: async (): Promise<Balance> => {
    const response = await api.get<Balance>('/api/v1/wallet/balance');
    return response.data;
  },

  getAddress: async (): Promise<Address> => {
    const response = await api.put<Address>('/api/v1/wallet/addresses/next');
    return response.data;
  },

  send: async (request: SendRequest): Promise<SendResponse> => {
    const response = await api.post<SendResponse>('/api/v1/wallet/send', request);
    return response.data;
  },

  getMovements: async (): Promise<Movement[]> => {
    const response = await api.get<Movement[]>('/api/v1/wallet/movements');
    return response.data;
  },

  isConnected: async (): Promise<boolean> => {
    const response = await api.get<ConnectedResponse>('/api/v1/wallet/connected');
    return response.data.connected;
  },

  sync: async (): Promise<void> => {
    await api.post('/api/v1/wallet/sync');
  },

  generateMnemonic: async (): Promise<GenerateMnemonicResponse> => {
    const response = await api.post<GenerateMnemonicResponse>('/api/v1/wallet/mnemonic/generate');
    return response.data;
  },

  restoreMnemonic: async (request: RestoreMnemonicRequest): Promise<RestoreMnemonicResponse> => {
    const response = await api.post<RestoreMnemonicResponse>('/api/v1/wallet/mnemonic/restore', request);
    return response.data;
  },
};

export const initApi = {
  getStatus: async (): Promise<InitStatusResponse> => {
    const response = await api.get<InitStatusResponse>('/api/v1/init/status');
    return response.data;
  },

  createWallet: async (request: CreateWalletRequest): Promise<CreateWalletResponse> => {
    const response = await api.post<CreateWalletResponse>('/api/v1/init/create', request);
    return response.data;
  },

  restoreWallet: async (request: RestoreWalletRequest): Promise<RestoreWalletResponse> => {
    const response = await api.post<RestoreWalletResponse>('/api/v1/init/restore', request);
    return response.data;
  },
};

export const lightningApi = {
  createInvoice: async (request: LightningInvoiceRequest): Promise<InvoiceInfo> => {
    const response = await api.post<InvoiceInfo>('/api/v1/lightning/receive/invoice', request);
    return response.data;
  },

  pay: async (request: LightningPayRequest): Promise<LightningPayResponse> => {
    const response = await api.post<LightningPayResponse>('/api/v1/lightning/pay', request);
    return response.data;
  },
};

export interface TransactionInfo {
  txid: string;
  tx: string;
}

export interface UtxoInfo {
  outpoint: string;
  amount_sat: number;
  confirmation_height: number | null;
}

export const onchainApi = {
  getBalance: async (): Promise<OnchainBalance> => {
    const response = await api.get<OnchainBalance>('/api/v1/onchain/balance');
    return response.data;
  },

  getAddress: async (): Promise<Address> => {
    const response = await api.put<Address>('/api/v1/onchain/addresses/next');
    return response.data;
  },

  send: async (request: OnchainSendRequest): Promise<Send> => {
    const response = await api.post<Send>('/api/v1/onchain/send', request);
    return response.data;
  },

  getTransactions: async (): Promise<TransactionInfo[]> => {
    const response = await api.get<TransactionInfo[]>('/api/v1/onchain/transactions');
    return response.data;
  },

  getUtxos: async (): Promise<UtxoInfo[]> => {
    const response = await api.get<UtxoInfo[]>('/api/v1/onchain/utxos');
    return response.data;
  },

  sync: async (): Promise<void> => {
    await api.post('/api/v1/onchain/sync');
  },
};

export default api;

