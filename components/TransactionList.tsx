import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { ArrowUpIcon, ArrowDownIcon, ChevronUpIcon, ChevronDownIcon } from './icons';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants';

interface TransactionListProps {
  transactions: Transaction[];
}

type SortKey = 'date' | 'amount' | 'description';
type SortDirection = 'asc' | 'desc';

const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const getCategoryLabel = (value: string) => {
  const category = allCategories.find(c => c.value === value);
  return category ? category.label : value;
};

const SortButton: React.FC<{
  label: string;
  sortKey: SortKey;
  activeSortKey: SortKey;
  direction: SortDirection;
  onClick: (key: SortKey) => void;
}> = ({ label, sortKey, activeSortKey, direction, onClick }) => {
  const isActive = activeSortKey === sortKey;
  return (
    <button
      onClick={() => onClick(sortKey)}
      className={`flex items-center space-x-1 px-3 py-1 text-sm rounded-full transition-colors ${
        isActive
          ? 'bg-primary text-white font-semibold'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 font-medium'
      }`}
    >
      <span>{label}</span>
      {isActive && (
        direction === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
      )}
    </button>
  );
};

export const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const sortedTransactions = useMemo(() => {
    const sortable = [...transactions];
    sortable.sort((a, b) => {
      let valA, valB;
      switch (sortKey) {
        case 'amount':
          valA = a.amount;
          valB = b.amount;
          break;
        case 'description':
          valA = a.description.toLowerCase();
          valB = b.description.toLowerCase();
          break;
        case 'date':
        default:
          valA = new Date(a.date).getTime();
          valB = new Date(b.date).getTime();
          break;
      }

      if (valA < valB) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (valA > valB) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sortable;
  }, [transactions, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2 sm:mb-0">Recent Transactions</h3>
        <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Sort by:</span>
            <SortButton label="Date" sortKey="date" activeSortKey={sortKey} direction={sortDirection} onClick={handleSort} />
            <SortButton label="Amount" sortKey="amount" activeSortKey={sortKey} direction={sortDirection} onClick={handleSort} />
            <SortButton label="Desc." sortKey="description" activeSortKey={sortKey} direction={sortDirection} onClick={handleSort} />
        </div>
      </div>
      <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
        {sortedTransactions.length > 0 ? (
          sortedTransactions.map(t => (
            <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${t.type === TransactionType.INCOME ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-500'}`}>
                  {t.type === TransactionType.INCOME ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-200">{t.description}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{getCategoryLabel(t.category)} &middot; {new Date(t.date).toLocaleDateString()}</p>
                </div>
              </div>
              <p className={`font-bold ${t.type === TransactionType.INCOME ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-500'}`}>
                {t.type === TransactionType.INCOME ? '+' : '-'}${t.amount.toFixed(2)}
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">No transactions added yet.</p>
        )}
      </div>
    </div>
  );
};