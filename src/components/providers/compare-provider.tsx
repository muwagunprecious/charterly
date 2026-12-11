"use client";

import * as React from "react";
import { toast } from "sonner";

export interface CompareItemSummary {
  listingId: string;
  slug: string;
  name: string;
  countryName: string;
  categoryName: string;
}

interface CompareContextValue {
  items: CompareItemSummary[];
  addItem: (item: CompareItemSummary) => void;
  removeItem: (listingId: string) => void;
  toggleItem: (item: CompareItemSummary) => void;
  clearAll: () => void;
  isSelected: (listingId: string) => boolean;
}

const CompareContext = React.createContext<CompareContextValue | null>(null);
const STORAGE_KEY = "charterly-compare-v1";
const MAX_COMPARE = 3;

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CompareItemSummary[]>([]);

  React.useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed.slice(0, MAX_COMPARE));
          }
        }
      } catch {
        // Ignore malformed storage
      }
    });
  }, []);

  const persist = React.useCallback((next: CompareItemSummary[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const addItem = React.useCallback(
    (item: CompareItemSummary) => {
      if (items.some((x) => x.listingId === item.listingId)) return;
      if (items.length >= MAX_COMPARE) {
        toast.warning("You can compare up to 3 licensed businesses at once.");
        return;
      }
      persist([...items, item]);
      toast.success(`${item.name} added to comparison`);
    },
    [items, persist]
  );

  const removeItem = React.useCallback(
    (listingId: string) => {
      persist(items.filter((x) => x.listingId !== listingId));
    },
    [items, persist]
  );

  const toggleItem = React.useCallback(
    (item: CompareItemSummary) => {
      if (items.some((x) => x.listingId === item.listingId)) {
        persist(items.filter((x) => x.listingId !== item.listingId));
        toast.info(`${item.name} removed from comparison`);
      } else {
        addItem(item);
      }
    },
    [items, persist, addItem]
  );

  const clearAll = React.useCallback(() => {
    persist([]);
  }, [persist]);

  const isSelected = React.useCallback(
    (listingId: string) => items.some((x) => x.listingId === listingId),
    [items]
  );

  return (
    <CompareContext.Provider value={{ items, addItem, removeItem, toggleItem, clearAll, isSelected }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = React.useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider");
  return ctx;
}
