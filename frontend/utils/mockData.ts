export type Currency = 'ETH' | 'BTC' | 'USDT';

export type Transaction = {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  currency: Currency;
  address: string;
  timestamp: number;
  status: 'completed' | 'pending' | 'failed';
  hash: string;
  fee: number;
};

export type Balances = {
  ETH: number;
  BTC: number;
  USDT: number;
};

// Mock exchange rates (to USD)
export const EXCHANGE_RATES = {
  ETH: 3200,
  BTC: 65000,
  USDT: 1,
};

// Initial balances
export const INITIAL_BALANCES: Balances = {
  ETH: 2.845,
  BTC: 0.0453,
  USDT: 1250.50,
};

// Generate random transaction hash
export const generateTxHash = (): string => {
  return '0x' + Array.from({length: 64}, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

// Generate random address
export const generateAddress = (): string => {
  return '0x' + Array.from({length: 40}, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

// Mock initial transactions
export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    type: 'received',
    amount: 0.5,
    currency: 'ETH',
    address: generateAddress(),
    timestamp: Date.now() - 3600000, // 1 hour ago
    status: 'completed',
    hash: generateTxHash(),
    fee: 0.0021,
  },
  {
    id: '2',
    type: 'sent',
    amount: 0.15,
    currency: 'ETH',
    address: generateAddress(),
    timestamp: Date.now() - 7200000, // 2 hours ago
    status: 'completed',
    hash: generateTxHash(),
    fee: 0.0018,
  },
  {
    id: '3',
    type: 'received',
    amount: 0.01,
    currency: 'BTC',
    address: generateAddress(),
    timestamp: Date.now() - 86400000, // 1 day ago
    status: 'completed',
    hash: generateTxHash(),
    fee: 0.00005,
  },
  {
    id: '4',
    type: 'sent',
    amount: 200,
    currency: 'USDT',
    address: generateAddress(),
    timestamp: Date.now() - 172800000, // 2 days ago
    status: 'completed',
    hash: generateTxHash(),
    fee: 1.5,
  },
];

// Format currency amount
export const formatCurrency = (amount: number, currency: Currency): string => {
  if (currency === 'BTC') {
    return amount.toFixed(4);
  } else if (currency === 'ETH') {
    return amount.toFixed(3);
  } else {
    return amount.toFixed(2);
  }
};

// Format USD
export const formatUSD = (amount: number): string => {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Convert to USD
export const toUSD = (amount: number, currency: Currency): number => {
  return amount * EXCHANGE_RATES[currency];
};

// Truncate address
export const truncateAddress = (address: string, startChars = 6, endChars = 4): string => {
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

// Time ago formatter
export const timeAgo = (timestamp: number): string => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
};

// Calculate biometric strength (mock)
export const calculateBiometricStrength = (): number => {
  // Mock calculation - in real app this would be based on biometric quality
  return 92;
};