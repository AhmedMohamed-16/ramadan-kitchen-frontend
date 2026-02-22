// src/app/core/models/expense.model.ts

export type ExpenseCategory =
  | 'FOOD'
  | 'TRANSPORT'
  | 'UTILITIES'
  | 'SUPPLIES'
  | 'MAINTENANCE'
  | 'OTHER';

export interface Expense {
  id: string;
  name: string;
  description?: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFilters {
  page?: number;
  limit?: number;
  category?: ExpenseCategory | '';
  startDate?: string;
  endDate?: string;
}
