import { LucideIcon } from 'lucide-react';

interface BalanceCardProps {
  title: string;
  balance: number;
  pending: number;
  icon: LucideIcon;
}

export default function BalanceCard({ title, balance, pending, icon: Icon }: BalanceCardProps) {
  const formatSats = (sats: number) => {
    return new Intl.NumberFormat('en-US').format(sats);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">{title}</h3>
        <div className="bg-primary-100 dark:bg-primary-900 rounded-md p-2">
          <Icon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
        </div>
      </div>
      <div className="mb-2">
        <p className="text-3xl font-bold text-gray-900 dark:text-white">
          {formatSats(balance)} <span className="text-lg text-gray-500 dark:text-gray-400">sats</span>
        </p>
      </div>
      {pending > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">{formatSats(pending)} sats</p>
        </div>
      )}
    </div>
  );
}

