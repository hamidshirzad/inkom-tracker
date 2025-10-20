
import { Category } from './types';

export const EXPENSE_CATEGORIES: Category[] = [
  { value: 'housing', label: 'Housing' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'food', label: 'Food' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'personal', label: 'Personal Spending' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'business', label: 'Business' },
  { value: 'debt', label: 'Debt Payments' },
  { value: 'other', label: 'Other' },
];

export const INCOME_CATEGORIES: Category[] = [
  { value: 'salary', label: 'Salary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'investment', label: 'Investment' },
  { value: 'business_income', label: 'Business Income' },
  { value: 'other', label: 'Other' },
];
