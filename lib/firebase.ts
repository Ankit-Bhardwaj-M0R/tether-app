import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  checkedBy: string | null;
  createdBy: string;
  createdAt: Date;
  resetMode: 'daily' | 'weekly' | 'manual';
}

export function subscribeToChecklist(
  connectionId: string,
  onUpdate: (items: ChecklistItem[]) => void
): Unsubscribe {
  const itemsRef = collection(db, 'checklists', connectionId, 'items');
  const q = query(itemsRef, orderBy('createdAt', 'asc'));

  return onSnapshot(q, (snapshot) => {
    const items: ChecklistItem[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ChecklistItem, 'id'>),
      createdAt: d.data().createdAt?.toDate() ?? new Date(),
    }));
    onUpdate(items);
  });
}

export async function addChecklistItem(
  connectionId: string,
  text: string,
  createdBy: string,
  resetMode: ChecklistItem['resetMode'] = 'daily'
): Promise<void> {
  const itemsRef = collection(db, 'checklists', connectionId, 'items');
  await addDoc(itemsRef, {
    text,
    checked: false,
    checkedBy: null,
    createdBy,
    createdAt: serverTimestamp(),
    resetMode,
  });
}

export async function toggleChecklistItem(
  connectionId: string,
  itemId: string,
  checked: boolean,
  userId: string
): Promise<void> {
  const itemRef = doc(db, 'checklists', connectionId, 'items', itemId);
  await updateDoc(itemRef, {
    checked,
    checkedBy: checked ? userId : null,
  });
}

export async function deleteChecklistItem(
  connectionId: string,
  itemId: string
): Promise<void> {
  const itemRef = doc(db, 'checklists', connectionId, 'items', itemId);
  await deleteDoc(itemRef);
}
