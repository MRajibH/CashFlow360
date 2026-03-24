"use client";

import Dexie, { type EntityTable } from "dexie";
import type { Expense, ExpenseInput } from "@/lib/types";

export type PendingAction = {
  id?: number;
  uid: string;
  type: "create" | "update" | "delete";
  expenseId: string;
  payload?: ExpenseInput;
  timestamp: number;
};

class CashflowDb extends Dexie {
  expenses!: EntityTable<Expense, "id">;
  pendingActions!: EntityTable<PendingAction, "id">;

  constructor() {
    super("cashflow360");
    this.version(1).stores({
      expenses: "id, date, category, updatedAt",
      pendingActions: "++id, uid, timestamp",
    });
  }
}

export const localDb = new CashflowDb();
