import { create } from 'zustand';
import {
  subscribeToChecklist,
  addChecklistItem,
  toggleChecklistItem,
  deleteChecklistItem,
  type ChecklistItem,
} from '@/lib/firebase';
import type { Unsubscribe } from 'firebase/firestore';

interface ChecklistState {
  items: ChecklistItem[];
  isLoading: boolean;
  error: string | null;
  optimisticToggle: Set<string>;
  unsubscribeFn: Unsubscribe | null;

  // Actions
  subscribe: (connectionId: string) => void;
  unsubscribe: () => void;
  addItem: (connectionId: string, text: string, userId: string) => Promise<void>;
  toggleItem: (connectionId: string, itemId: string, checked: boolean, userId: string) => Promise<void>;
  deleteItem: (connectionId: string, itemId: string) => Promise<void>;
  clearError: () => void;
}

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  items: [],
  isLoading: true,
  error: null,
  optimisticToggle: new Set(),
  unsubscribeFn: null,

  subscribe: (connectionId: string) => {
    const existing = get().unsubscribeFn;
    if (existing) existing();

    set({ isLoading: true });

    const unsubscribeFn = subscribeToChecklist(connectionId, (items) => {
      set({ items, isLoading: false });
    });

    set({ unsubscribeFn });
  },

  unsubscribe: () => {
    const { unsubscribeFn } = get();
    if (unsubscribeFn) {
      unsubscribeFn();
      set({ unsubscribeFn: null, items: [] });
    }
  },

  addItem: async (connectionId: string, text: string, userId: string) => {
    if (!text.trim()) return;
    try {
      await addChecklistItem(connectionId, text.trim(), userId);
    } catch {
      set({ error: 'Failed to add item. Please try again.' });
    }
  },

  toggleItem: async (connectionId: string, itemId: string, checked: boolean, userId: string) => {
    // Optimistic update
    const { items, optimisticToggle } = get();
    const newOptimistic = new Set(optimisticToggle);
    newOptimistic.add(itemId);

    const updatedItems = items.map((item) =>
      item.id === itemId ? { ...item, checked, checkedBy: checked ? userId : null } : item
    );
    set({ items: updatedItems, optimisticToggle: newOptimistic });

    try {
      await toggleChecklistItem(connectionId, itemId, checked, userId);
    } catch {
      // Revert optimistic update
      set({
        items,
        error: 'Failed to update item. Please try again.',
      });
    } finally {
      const final = new Set(get().optimisticToggle);
      final.delete(itemId);
      set({ optimisticToggle: final });
    }
  },

  deleteItem: async (connectionId: string, itemId: string) => {
    const { items } = get();
    // Optimistic remove
    set({ items: items.filter((i) => i.id !== itemId) });
    try {
      await deleteChecklistItem(connectionId, itemId);
    } catch {
      set({ items, error: 'Failed to delete item.' });
    }
  },

  clearError: () => set({ error: null }),
}));
