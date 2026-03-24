"use client";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { localDb } from "@/lib/local-db";
import type { Expense, ExpenseInput } from "@/lib/types";

const coll = (uid: string) => {
  if (!db) throw new Error("Firebase config missing");
  return collection(db, "users", uid, "expenses");
};

export async function fetchExpenses(uid: string): Promise<Expense[]> {
  if (!navigator.onLine) {
    return localDb.expenses.orderBy("date").reverse().toArray();
  }
  const snap = await getDocs(query(coll(uid), orderBy("date", "desc")));
  const remote = snap.docs.map((d) => d.data() as Expense);
  await localDb.expenses.clear();
  await localDb.expenses.bulkPut(remote);
  return remote;
}

export async function createExpense(uid: string, payload: ExpenseInput) {
  const id = crypto.randomUUID();
  const now = Date.now();
  const expense: Expense = { id, ...payload, createdAt: now, updatedAt: now };
  await localDb.expenses.put(expense);
  if (navigator.onLine) {
    if (!db) throw new Error("Firebase config missing");
    await setDoc(doc(db, "users", uid, "expenses", id), expense);
    return;
  }
  await localDb.pendingActions.add({
    uid,
    type: "create",
    expenseId: id,
    payload,
    timestamp: now,
  });
}

export async function updateExpense(
  uid: string,
  expenseId: string,
  payload: ExpenseInput,
) {
  const existing = await localDb.expenses.get(expenseId);
  if (!existing) return;
  const updated: Expense = { ...existing, ...payload, updatedAt: Date.now() };
  await localDb.expenses.put(updated);
  if (navigator.onLine) {
    if (!db) throw new Error("Firebase config missing");
    await setDoc(doc(db, "users", uid, "expenses", expenseId), updated);
    return;
  }
  await localDb.pendingActions.add({
    uid,
    type: "update",
    expenseId,
    payload,
    timestamp: Date.now(),
  });
}

export async function removeExpense(uid: string, expenseId: string) {
  await localDb.expenses.delete(expenseId);
  if (navigator.onLine) {
    if (!db) throw new Error("Firebase config missing");
    await deleteDoc(doc(db, "users", uid, "expenses", expenseId));
    return;
  }
  await localDb.pendingActions.add({
    uid,
    type: "delete",
    expenseId,
    timestamp: Date.now(),
  });
}

export async function syncPendingActions(uid: string) {
  if (!navigator.onLine) return;
  const actions = await localDb.pendingActions.where("uid").equals(uid).sortBy("timestamp");
  for (const action of actions) {
    if (!db) throw new Error("Firebase config missing");
    if (action.type === "delete") {
      await deleteDoc(doc(db, "users", uid, "expenses", action.expenseId));
    } else {
      const record = await localDb.expenses.get(action.expenseId);
      if (record) {
        await setDoc(doc(db, "users", uid, "expenses", action.expenseId), record);
      }
    }
    if (action.id) {
      await localDb.pendingActions.delete(action.id);
    }
  }
}
