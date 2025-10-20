import React, { useState, useRef } from 'react';
import { Transaction, TransactionType, SubscriptionPlan } from '../types';
import { BankIcon, FileUploadIcon } from './icons';

interface DataImportProps {
  addTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  subscriptionPlan: SubscriptionPlan;
}

const parseCSV = (csvText: string): Omit<Transaction, 'id'>[] => {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
        throw new Error("CSV file is empty or only contains a header row.");
    }
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const transactions: Omit<Transaction, 'id'>[] = [];

    const requiredHeaders = ['date', 'description', 'amount', 'type', 'category'];
    if (!requiredHeaders.every(h => headers.includes(h))) {
        throw new Error(`CSV must contain the following headers: ${requiredHeaders.join(', ')}`);
    }

    const dateIndex = headers.indexOf('date');
    const descIndex = headers.indexOf('description');
    const amountIndex = headers.indexOf('amount');
    const typeIndex = headers.indexOf('type');
    const categoryIndex = headers.indexOf('category');

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        if (values.length !== headers.length) {
            console.warn(`Skipping row ${i+1}: Mismatched number of columns.`);
            continue;
        }

        try {
            const typeStr = values[typeIndex].trim().toUpperCase();
            if (typeStr !== TransactionType.INCOME && typeStr !== TransactionType.EXPENSE) {
                console.warn(`Skipping row ${i+1}: Invalid transaction type "${values[typeIndex]}"`);
                continue;
            }

            const amount = parseFloat(values[amountIndex].trim());
            if (isNaN(amount)) {
                console.warn(`Skipping row ${i+1}: Invalid amount "${values[amountIndex]}"`);
                continue;
            }

            transactions.push({
                date: new Date(values[dateIndex].trim()).toISOString().split('T')[0],
                description: values[descIndex].trim(),
                amount: Math.abs(amount), // Ensure amount is positive
                type: typeStr as TransactionType,
                category: values[categoryIndex].trim().toLowerCase(),
            });
        } catch (e) {
            console.warn(`Skipping row ${i+1} due to parsing error:`, e);
        }
    }
    return transactions;
};


export const DataImport: React.FC<DataImportProps> = ({ addTransactions, subscriptionPlan }) => {
    const [isConnectingBank, setIsConnectingBank] = useState(false);
    const [isImportingCsv, setIsImportingCsv] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isProOrUltra = subscriptionPlan === 'pro' || subscriptionPlan === 'ultra';
    const isUltra = subscriptionPlan === 'ultra';

    const handleBankConnect = () => {
        if (!isUltra) {
            alert("Upgrade to the Ultra plan to connect your bank account.");
            return;
        }
        setIsConnectingBank(true);
        // Simulate a Plaid Link flow or similar bank connection API call
        setTimeout(() => {
            const today = new Date();
            const sampleTransactions: Omit<Transaction, 'id'>[] = [
              { type: TransactionType.EXPENSE, description: 'Starbucks Coffee', amount: 5.75, category: 'food', date: new Date(today.setDate(today.getDate() - 1)).toISOString().split('T')[0] },
              { type: TransactionType.EXPENSE, description: 'Monthly Metro Pass', amount: 120.00, category: 'transportation', date: new Date(today.setDate(today.getDate() - 2)).toISOString().split('T')[0] },
              { type: TransactionType.INCOME, description: 'Freelance Project', amount: 1500.00, category: 'freelance', date: new Date(today.setDate(today.getDate() - 3)).toISOString().split('T')[0] },
              { type: TransactionType.EXPENSE, description: 'Amazon Purchase', amount: 78.50, category: 'personal', date: new Date(today.setDate(today.getDate() - 4)).toISOString().split('T')[0] },
              { type: TransactionType.EXPENSE, description: 'Electricity Bill', amount: 95.20, category: 'utilities', date: new Date(today.setDate(today.getDate() - 5)).toISOString().split('T')[0] },
            ];
            addTransactions(sampleTransactions);
            setIsConnectingBank(false);
            alert(`Bank connection successful! ${sampleTransactions.length} sample transactions were imported.`);
        }, 2000);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsImportingCsv(true);
        const reader = new FileReader();

        reader.onload = (e) => {
            const text = e.target?.result as string;
            try {
                const parsedTransactions = parseCSV(text);
                 if (parsedTransactions.length > 0) {
                    addTransactions(parsedTransactions);
                    alert(`Successfully imported ${parsedTransactions.length} transactions.`);
                } else {
                    alert("Could not import any transactions. Please check the file format and content.");
                }
            } catch (error: any) {
                alert(`Error parsing CSV file: ${error.message}`);
            } finally {
                setIsImportingCsv(false);
            }
        };
        
        reader.onerror = () => {
             alert('Failed to read file.');
             setIsImportingCsv(false);
        }

        reader.readAsText(file);
        
        // Clear the input value to allow re-uploading the same file
        if(event.target) {
            event.target.value = '';
        }
    };
    
    const handleImportClick = () => {
        if (!isProOrUltra) {
            alert("Upgrade to the Pro or Ultra plan to import from CSV.");
            return;
        }
        fileInputRef.current?.click();
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:shadow-none dark:border dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Import Transactions</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Connect your bank account for automatic imports or upload a CSV file.
              The CSV needs columns: `Date,Description,Amount,Type,Category`.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={handleBankConnect}
                    disabled={isConnectingBank || isImportingCsv || !isUltra}
                    className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold"
                    aria-label="Connect bank account"
                    title={!isUltra ? 'Available on the Ultra plan' : 'Connect bank account'}
                >
                    {isConnectingBank ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Connecting...</span>
                        </>
                    ) : (
                        <>
                            <BankIcon className="w-5 h-5" />
                            <span>Connect Bank</span>
                        </>
                    )}
                </button>
                <button
                    onClick={handleImportClick}
                    disabled={isConnectingBank || isImportingCsv || !isProOrUltra}
                    className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 bg-secondary text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold"
                    aria-label="Import transactions from a CSV file"
                    title={!isProOrUltra ? 'Available on the Pro or Ultra plan' : 'Import from CSV'}
                >
                     {isImportingCsv ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Importing...</span>
                        </>
                    ) : (
                        <>
                           <FileUploadIcon className="w-5 h-5" />
                           <span>Import from CSV</span>
                        </>
                    )}
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".csv"
                />
            </div>
        </div>
    );
};
