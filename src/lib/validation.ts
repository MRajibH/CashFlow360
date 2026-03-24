import { z } from "zod";
import { EXPENSE_CATEGORIES } from "@/lib/types";

export const expenseSchema = z.object({
  amount: z
    .number({ error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(10_000_000, "Amount is too high"),
  category: z.enum(EXPENSE_CATEGORIES),
  description: z.string().trim().min(2, "Description is too short").max(180),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format"),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
