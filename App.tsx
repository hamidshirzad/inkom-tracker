import React, { useState, useMemo, useEffect } from 'react';
import { Transaction, TransactionType, User, SubscriptionPlan } from './types';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { SummaryCard } from './components/SummaryCard';
import { CategoryChart } from './components/CategoryChart';
import { TaxEstimator } from './components/TaxEstimator';
import { WalletIcon, TrendingUpIcon, TrendingDownIcon } from './components/icons';
import { DataImport } from './components/DataImport';
import { Login } from './components/Login';
import { Header } from './components/Header';
import { onAuthStateChanged, signOut } from './services/authService';
import { Settings } from './components/Settings';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [view, setView] = useState<'dashboard' | 'settings'>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedPrefs = window.localStorage.getItem('theme');
      if (storedPrefs === 'light' || storedPrefs === 'dark') {
        return storedPrefs;
      }
      const userMedia = window.matchMedia('(prefers-color-scheme: dark)');
      if (userMedia.matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    // Check auth state on initial load
    const unsubscribe = onAuthStateChanged(currentUser => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Load/clear transactions when user state changes
    if (user) {
      const savedTransactions = localStorage.getItem(`transactions_${user.uid}`);
      setTransactions(savedTransactions ? JSON.parse(savedTransactions) : []);
    } else {
      setTransactions([]);
    }
  }, [user]);

  useEffect(() => {
    // Save transactions when they change for the current user
    if (user) {
      localStorage.setItem(`transactions_${user.uid}`, JSON.stringify(transactions));
    }
  }, [transactions, user]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: new Date().getTime().toString(),
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const addTransactions = (newTransactions: Omit<Transaction, 'id'>[]) => {
    const transactionsWithIds: Transaction[] = newTransactions.map((t, index) => ({
      ...t,
      id: `${new Date().getTime()}-${index}`,
    }));
    setTransactions(prev => [...prev, ...transactionsWithIds]);
  };
  
  const handleLogout = async () => {
    await signOut();
    setUser(null);
    setView('dashboard');
  };

  const handleSubscriptionChange = (newPlan: SubscriptionPlan) => {
    if (user) {
        const updatedUser = { ...user, subscriptionPlan: newPlan };
        setUser(updatedUser);
        localStorage.setItem(`subscription_${user.uid}`, newPlan);
        alert(`Successfully changed to the ${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)} plan!`);
        setView('dashboard');
    }
  };

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
    };
  }, [transactions]);
  
  const Dashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
          <TransactionForm addTransaction={addTransaction} subscriptionPlan={user!.subscriptionPlan} />
          <DataImport addTransactions={addTransactions} subscriptionPlan={user!.subscriptionPlan} />
          <TransactionList transactions={transactions} />
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SummaryCard
              title="Total Income"
              amount={totalIncome}
              icon={<TrendingUpIcon className="w-6 h-6 text-green-800 dark:text-green-400" />}
              colorClass="bg-green-100 dark:bg-green-500/10"
            />
            <SummaryCard
              title="Total Expenses"
              amount={totalExpenses}
              icon={<TrendingDownIcon className="w-6 h-6 text-red-800 dark:text-red-400" />}
              colorClass="bg-red-100 dark:bg-red-500/10"
            />
            <SummaryCard
              title="Balance"
              amount={balance}
              icon={<WalletIcon className="w-6 h-6 text-blue-800 dark:text-blue-400" />}
              colorClass="bg-blue-100 dark:bg-blue-500/10"
            />
          </div>
          
          <CategoryChart transactions={transactions} />
          
          <TaxEstimator totalIncome={totalIncome} totalExpenses={totalExpenses} subscriptionPlan={user!.subscriptionPlan} />
        </div>
      </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-base-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login onLoginSuccess={setUser} />;
  }

  return (
    <div className="min-h-screen bg-base-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Header user={user} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} setView={setView} />
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {view === 'dashboard' && <Dashboard />}
        {view === 'settings' && <Settings user={user} onSubscriptionChange={handleSubscriptionChange} setView={setView} />}
      </main>
    </div>
  );
};

export default App;
