import React, { useState, useMemo } from 'react';
import { TaxBracket, SubscriptionPlan } from '../types';
import { PlusIcon, TrashIcon } from './icons';

interface TaxEstimatorProps {
  totalIncome: number;
  totalExpenses: number;
  subscriptionPlan: SubscriptionPlan;
}

// Default tax brackets based on a simplified progressive model
const DEFAULT_BRACKETS: TaxBracket[] = [
  { id: '1', upTo: 11000, rate: 10 },
  { id: '2', upTo: 44725, rate: 12 },
  { id: '3', upTo: 95375, rate: 22 },
  { id: '4', upTo: 182100, rate: 24 },
  { id: '5', upTo: Infinity, rate: 32 },
];


export const TaxEstimator: React.FC<TaxEstimatorProps> = ({ totalIncome, totalExpenses, subscriptionPlan }) => {
  const [brackets, setBrackets] = useState<TaxBracket[]>(DEFAULT_BRACKETS);

  const taxableIncome = useMemo(() => Math.max(0, totalIncome - totalExpenses), [totalIncome, totalExpenses]);

  const sortedBrackets = useMemo(() => {
    // Ensure the 'Infinity' bracket is always last after sorting
    return [...brackets].sort((a, b) => a.upTo - b.upTo);
  }, [brackets]);

  const estimatedTax = useMemo(() => {
    let tax = 0;
    let incomeRemaining = taxableIncome;
    let lowerBound = 0;

    for (const bracket of sortedBrackets) {
      if (incomeRemaining <= 0) break;

      // The amount of income that falls into the current bracket's range
      const bracketRange = bracket.upTo - lowerBound;
      const taxableInBracket = Math.min(incomeRemaining, bracketRange);

      tax += taxableInBracket * (bracket.rate / 100);

      incomeRemaining -= taxableInBracket;
      lowerBound = bracket.upTo;
    }
    
    return tax;
  }, [taxableIncome, sortedBrackets]);
  
  const handleBracketChange = (id: string, field: 'upTo' | 'rate', value: string) => {
    const numericValue = parseFloat(value);
    
    // Allow empty string for clearing input, but don't update state with NaN
    if (value !== '' && isNaN(numericValue)) return;
    
    setBrackets(prevBrackets =>
      prevBrackets.map(b =>
        b.id === id ? { ...b, [field]: value === '' ? 0 : numericValue } : b
      )
    );
  };

  const addBracket = () => {
    const newId = new Date().getTime().toString();
    const newBrackets = [...brackets];
    
    const infinityBracketIndex = newBrackets.findIndex(b => b.upTo === Infinity);

    if (infinityBracketIndex !== -1) {
        // Insert before the infinity bracket
        const prevBracket = newBrackets[infinityBracketIndex - 1] || { upTo: 0, rate: 0 };
        const newBracket: TaxBracket = {
            id: newId,
            upTo: prevBracket.upTo + 50000,
            rate: prevBracket.rate + 5,
        };
        newBrackets.splice(infinityBracketIndex, 0, newBracket);
        setBrackets(newBrackets);
    } else {
        // If no infinity bracket, add a new one
        const lastBracket = newBrackets[newBrackets.length - 1] || { upTo: 0, rate: 0 };
        const newBracket: TaxBracket = {
            id: newId,
            upTo: lastBracket.upTo + 50000,
            rate: lastBracket.rate + 5
        };
        setBrackets([...newBrackets, newBracket]);
    }
  };

  const removeBracket = (idToRemove: string) => {
    if (brackets.length <= 1) {
        alert("You must have at least one tax bracket.");
        return;
    }
    setBrackets(prevBrackets => prevBrackets.filter(b => b.id !== idToRemove));
  };

  if (subscriptionPlan === 'free') {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700 text-center">
             <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">Tax Estimator</h3>
             <p className="text-gray-500 dark:text-gray-400">
                Upgrade to the <span className="font-bold text-primary">Pro</span> or <span className="font-bold text-primary">Ultra</span> plan to access the tax estimator.
            </p>
        </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Tax Estimator</h3>
            <button
                onClick={addBracket}
                className="flex items-center space-x-1 py-1 px-3 bg-primary text-white rounded-lg hover:bg-primary-focus transition-colors text-sm font-semibold"
            >
                <PlusIcon className="w-4 h-4" />
                <span>Add Bracket</span>
            </button>
        </div>
      
        <div className="space-y-3 mb-4">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Tax Brackets</label>
            {sortedBrackets.map((bracket, index) => {
              const isInfinity = bracket.upTo === Infinity;
              return (
                <div key={bracket.id} className="grid grid-cols-[auto_1fr_auto_1fr_auto_auto] items-center gap-x-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{isInfinity ? "Above $" : "Up to $"}</span>
                    <input
                        type="number"
                        value={isInfinity ? (sortedBrackets[index - 1]?.upTo || 0) : bracket.upTo}
                        onChange={(e) => handleBracketChange(bracket.id, 'upTo', e.target.value)}
                        disabled={isInfinity}
                        placeholder="Income"
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:cursor-not-allowed bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                        aria-label={`Income threshold for bracket ${index + 1}`}
                    />
                    <span className="text-sm text-gray-500 dark:text-gray-400">at</span>
                    <div className="relative">
                        <input
                            type="number"
                            value={bracket.rate}
                            onChange={(e) => handleBracketChange(bracket.id, 'rate', e.target.value)}
                            placeholder="Rate"
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm pr-6 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                            aria-label={`Tax rate for bracket ${index + 1}`}
                            min="0"
                            max="100"
                        />
                        <span className="absolute inset-y-0 right-2 flex items-center text-sm text-gray-500 dark:text-gray-400">%</span>
                    </div>
                    <button
                        onClick={() => removeBracket(bracket.id)}
                        disabled={isInfinity}
                        className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-400"
                        aria-label={`Remove bracket ${index + 1}`}
                    >
                        <TrashIcon className="w-5 h-5"/>
                    </button>
                </div>
              )
            })}
        </div>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/50 border-l-4 border-blue-400 dark:border-blue-500 rounded-r-lg mb-4">
            <p className="text-sm text-blue-700 dark:text-blue-300">Estimated Taxable Income:</p>
            <p className="text-xl font-bold text-blue-800 dark:text-blue-200">${taxableIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className="p-4 bg-teal-50 dark:bg-teal-900/50 border-l-4 border-teal-400 dark:border-teal-500 rounded-r-lg">
            <p className="text-sm text-teal-700 dark:text-teal-300">Estimated Tax Liability:</p>
            <p className="text-2xl font-bold text-teal-800 dark:text-teal-200">${estimatedTax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
    </div>
  );
};
