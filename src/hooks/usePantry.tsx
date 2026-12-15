import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_LOCATIONS, type PantryItem, type StorageLocation } from '../types';

export const PANTRY_KEY = 'cooking-recipe:pantry';

function isItem(x: unknown): x is PantryItem {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.name === 'string' &&
    STORAGE_LOCATIONS.includes(o.location as StorageLocation)
  );
}

function load(): PantryItem[] {
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isItem) : [];
  } catch {
    return [];
  }
}

interface PantryValue {
  items: PantryItem[];
  addItem: (name: string, location: StorageLocation) => void;
  removeItem: (id: string) => void;
}

const PantryContext = createContext<PantryValue | null>(null);

export function PantryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<PantryItem[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(PANTRY_KEY, JSON.stringify(items));
    } catch {
      /* 저장소를 쓸 수 없는 환경 — 메모리에서만 유지 */
    }
  }, [items]);

  const addItem = useCallback((name: string, location: StorageLocation) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setItems((prev) => {
      const key = trimmed.replace(/\s+/g, '');
      if (prev.some((p) => p.name.replace(/\s+/g, '') === key)) return prev;
      return [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: trimmed, location }];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value = useMemo(() => ({ items, addItem, removeItem }), [items, addItem, removeItem]);

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry(): PantryValue {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error('usePantry must be used inside PantryProvider');
  return ctx;
}
