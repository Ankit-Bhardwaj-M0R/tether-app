import { useEffect } from 'react';
import { useChecklistStore } from '@/stores/checklistStore';

export function useChecklist(connectionId: string | null) {
  const { items, isLoading, error, subscribe, unsubscribe, addItem, toggleItem, deleteItem } =
    useChecklistStore();

  useEffect(() => {
    if (!connectionId) return;
    subscribe(connectionId);
    return () => unsubscribe();
  }, [connectionId, subscribe, unsubscribe]);

  return { items, isLoading, error, addItem, toggleItem, deleteItem };
}
