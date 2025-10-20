export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  category: string;
  date: string;
}

export interface Category {
  value: string;
  label: string;
}

export type SubscriptionPlan = 'free' | 'pro' | 'ultra';

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  subscriptionPlan: SubscriptionPlan;
}

export interface TaxBracket {
  id: string;
  upTo: number;
  rate: number;
}
