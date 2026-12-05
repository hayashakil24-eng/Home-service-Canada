"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { SavedCard } from "./card"
import { demoCards, demoTransactions } from "./demo-customer"

export interface Transaction {
  id: string
  userId: string
  bookingId: string
  kind: "deposit" | "job_payment" | "auto_charge" | "refund"
  description: string
  amount: number
  /** e.g. "Visa •••• 4242". */
  cardLabel: string
  at: string
}

interface BillingState {
  cards: SavedCard[]
  transactions: Transaction[]
  addCard: (c: SavedCard) => void
  removeCard: (id: string) => void
  /** The first card of a user is the one used for payments. */
  makeDefault: (id: string) => void
  addTransaction: (t: Omit<Transaction, "id" | "at">) => Transaction
}

/** Saved cards (brand + last 4 only) and payments, kept in localStorage. Stripe replaces this later. */
export const useBilling = create<BillingState>()(
  persist(
    (set) => ({
      cards: demoCards(),
      transactions: demoTransactions(),
      addCard: (c) => set((s) => ({ cards: [...s.cards, c] })),
      removeCard: (id) => set((s) => ({ cards: s.cards.filter((c) => c.id !== id) })),
      makeDefault: (id) =>
        set((s) => {
          const card = s.cards.find((c) => c.id === id)
          return card ? { cards: [card, ...s.cards.filter((c) => c.id !== id)] } : s
        }),
      addTransaction: (t) => {
        const tx: Transaction = {
          ...t,
          id: `t${Date.now().toString(36)}`,
          at: new Date().toISOString(),
        }
        set((s) => ({ transactions: [tx, ...s.transactions] }))
        return tx
      },
    }),
    // v1 adds the demo customer's cards + payments (old saved data resets once).
    { name: "homehelp-billing", version: 1, skipHydration: true, migrate: () => ({ cards: demoCards(), transactions: demoTransactions() }) as never }
  )
)
