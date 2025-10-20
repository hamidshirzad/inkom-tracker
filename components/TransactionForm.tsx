import React, { useState, useRef } from 'react';
import { Transaction, TransactionType, Category, SubscriptionPlan } from '../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../constants';
import { suggestCategory, analyzeBill } from '../services/geminiService';
import { SparklesIcon, CameraIcon } from './icons';

interface TransactionFormProps {
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  subscriptionPlan: SubscriptionPlan;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ addTransaction, subscriptionPlan }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUltraPlan = subscriptionPlan === 'ultra';
  const categories = type === TransactionType.INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSuggestCategory = async () => {
    if (!isUltraPlan) {
        alert("Upgrade to the Ultra plan to use AI category suggestions.");
        return;
    }
    if (!description) {
      alert("Please enter a description first.");
      return;
    }
    setIsSuggesting(true);
    try {
      const suggested = await suggestCategory(description);
      if (suggested && EXPENSE_CATEGORIES.some(c => c.value === suggested)) {
        setCategory(suggested);
      } else {
        alert("Could not suggest a category. Please select one manually.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while suggesting a category.");
    } finally {
      setIsSuggesting(false);
    }
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setType(TransactionType.EXPENSE);
    setIsScanning(true);
    
    const reader = new FileReader();
    reader.onloadend = async () => {
        try {
            const base64String = (reader.result as string).split(',')[1];
            const result = await analyzeBill(base64String, file.type);
            if (result) {
                setDescription(result.description);
                setAmount(result.amount.toString());
                if (EXPENSE_CATEGORIES.some(c => c.value === result.category)) {
                    setCategory(result.category);
                }
            } else {
                alert("Could not extract details from the bill. Please enter them manually.");
            }
        } catch (error) {
            console.error(error);
            alert("An error occurred while scanning the bill.");
        } finally {
            setIsScanning(false);
        }
    };
    reader.onerror = () => {
        console.error("Error reading file");
        alert("Could not read the selected file.");
        setIsScanning(false);
    }
    reader.readAsDataURL(file);

    event.target.value = '';
  };
  
  const handleScanClick = () => {
    if (!isUltraPlan) {
        alert("Upgrade to the Ultra plan to scan bills.");
        return;
    }
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category || !date) {
      alert("Please fill out all fields.");
      return;
    }
    addTransaction({
      type,
      description,
      amount: parseFloat(amount),
      category,
      date,
    });
    // Reset form
    setDescription('');
    setAmount('');
    setCategory('');
  };
  
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(''); // Reset category on type change
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Add Transaction</h3>
        <button
          onClick={handleScanClick}
          disabled={isScanning || !isUltraPlan}
          className="flex items-center space-x-2 py-2 px-3 bg-primary text-white rounded-lg hover:bg-primary-focus disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-semibold"
          aria-label="Scan a bill with your camera"
          title={!isUltraPlan ? 'Available on the Ultra plan' : 'Scan a bill'}
        >
          {isScanning ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Scanning...</span>
            </>
          ) : (
            <>
              <CameraIcon className="w-5 h-5" />
              <span>Scan Bill</span>
            </>
          )}
        </button>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
            capture="environment"
        />
      </div>

      <div className="flex mb-4 rounded-lg bg-gray-200 dark:bg-gray-700 p-1">
        <button
          onClick={() => handleTypeChange(TransactionType.EXPENSE)}
          className={`w-1/2 p-2 rounded-md font-semibold text-sm transition-colors ${type === TransactionType.EXPENSE ? 'bg-white dark:bg-gray-800 shadow text-primary' : 'text-gray-600 dark:text-gray-300'}`}
        >
          Expense
        </button>
        <button
          onClick={() => handleTypeChange(TransactionType.INCOME)}
          className={`w-1/2 p-2 rounded-md font-semibold text-sm transition-colors ${type === TransactionType.INCOME ? 'bg-white dark:bg-gray-800 shadow text-primary' : 'text-gray-600 dark:text-gray-300'}`}
        >
          Income
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="description" className="text-sm font-medium text-gray-600 dark:text-gray-400">Description</label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={type === TransactionType.EXPENSE ? 'e.g., Coffee with client' : 'e.g., Monthly salary'}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
          />
        </div>
        <div>
          <label htmlFor="amount" className="text-sm font-medium text-gray-600 dark:text-gray-400">Amount ($)</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
          />
        </div>
        <div className="relative">
          <label htmlFor="category" className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg appearance-none focus:ring-primary focus:border-primary bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
          >
            <option value="" disabled>Select a category</option>
            {categories.map((cat: Category) => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
          {type === TransactionType.EXPENSE && (
            <button
              type="button"
              onClick={handleSuggestCategory}
              disabled={isSuggesting || !description || !isUltraPlan}
              className="absolute right-1 bottom-1 p-2 bg-amber-400 text-white rounded-lg hover:bg-amber-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              title={!isUltraPlan ? "Suggest Category with AI (Ultra Plan only)" : "Suggest Category with AI"}
            >
              {isSuggesting ? (
                 <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        <div>
          <label htmlFor="date" className="text-sm font-medium text-gray-600 dark:text-gray-400">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-focus focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
        >
          Add {type === TransactionType.EXPENSE ? 'Expense' : 'Income'}
        </button>
      </form>
    </div>
  );
};
