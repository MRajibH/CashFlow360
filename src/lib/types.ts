export type ExpenseCategory =
  | "Food"
  | "Transport"
  | "Rent"
  | "Utilities"
  | "Mobile"
  | "Bkash/Nagad"
  | "Healthcare"
  | "Education"
  | "Shopping"
  | "Other";

export type Expense = {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string;
  createdAt: number;
  updatedAt: number;
};

export type ExpenseInput = Pick<
  Expense,
  "amount" | "category" | "description" | "date"
>;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food",
  "Transport",
  "Rent",
  "Utilities",
  "Mobile",
  "Bkash/Nagad",
  "Healthcare",
  "Education",
  "Shopping",
  "Other",
];
