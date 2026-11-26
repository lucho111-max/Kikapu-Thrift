import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { INITIAL_ITEMS } from '../data/items';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { ClothingItem, OrderConfirmation, StoredOrder } from '../types';

function clampString(value: string, maxLen: number, fallback = ''): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function mapItemDoc(id: string, data: Record<string, unknown>): ClothingItem {
  const status = data.status === 'sold' ? 'sold' : 'available';
  return {
    id,
    title: String(data.title ?? ''),
    category: data.category as ClothingItem['category'],
    size: data.size as ClothingItem['size'],
    priceKsh: Number(data.priceKsh ?? 0),
    condition: String(data.condition ?? ''),
    origin: String(data.origin ?? ''),
    measurements: String(data.measurements ?? ''),
    description: String(data.description ?? ''),
    image: String(data.image ?? ''),
    isNewDrop: Boolean(data.isNewDrop),
    status,
    sold: status === 'sold',
    sellerId: typeof data.sellerId === 'string' ? data.sellerId : undefined,
    buyerId: typeof data.buyerId === 'string' ? data.buyerId : undefined,
  };
}

export async function fetchPublicItemsOnce(): Promise<ClothingItem[]> {
  const path = 'items';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'public'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapItemDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialCatalogIfEmpty(sellerId: string): Promise<void> {
  const path = 'items';
  try {
    const checkQ = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(1),
    );
    const existing = await getDocs(checkQ);
    if (!existing.empty) return;

    const batch = writeBatch(db);
    for (const item of INITIAL_ITEMS) {
      const ref = doc(db, path, item.id);
      batch.set(ref, {
        id: item.id,
        title: clampString(item.title, 100),
        category: item.category,
        size: item.size,
        priceKsh: Math.max(100, Math.min(500000, Math.round(item.priceKsh))),
        condition: clampString(item.condition, 80, 'Grade A'),
        origin: clampString(item.origin, 60, 'Nairobi'),
        measurements: clampString(item.measurements, 80, 'Standard fit'),
        description: clampString(item.description, 500, 'Clean mtumba piece.'),
        image: clampString(item.image, 250000),
        visibility: 'public',
        status: 'available',
        isNewDrop: Boolean(item.isNewDrop),
        sellerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToPublicItems(
  onData: (items: ClothingItem[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'items';
  const q = query(collection(db, path), where('visibility', '==', 'public'));
  return onSnapshot(
    q,
    (snapshot) => {
      const mapped = snapshot.docs.map((docSnap) =>
        mapItemDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
      );
      onData(mapped);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export function subscribeToUserIds(
  uid: string,
  subcollection: 'saved' | 'bag',
  onIds: (ids: string[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = `users/${uid}/${subcollection}`;
  return onSnapshot(
    collection(db, 'users', uid, subcollection),
    (snapshot) => {
      onIds(snapshot.docs.map((d) => d.id));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export function subscribeToUserOrders(
  uid: string,
  onOrders: (orders: StoredOrder[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), where('buyerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const mapped: StoredOrder[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        let createdAtLabel = 'Just now';
        if (d.createdAt instanceof Timestamp) {
          createdAtLabel = d.createdAt.toDate().toLocaleString('en-KE', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
        }
        return {
          id: docSnap.id,
          orderNumber: String(d.orderNumber ?? ''),
          buyerId: String(d.buyerId ?? ''),
          itemIds: Array.isArray(d.itemIds) ? d.itemIds.map(String) : [],
          itemsSummary: String(d.itemsSummary ?? ''),
          subtotalKsh: Number(d.subtotalKsh ?? 0),
          deliveryFeeKsh: Number(d.deliveryFeeKsh ?? 0),
          totalKsh: Number(d.totalKsh ?? 0),
          deliveryMethod: d.deliveryMethod as StoredOrder['deliveryMethod'],
          paymentMethod: d.paymentMethod as StoredOrder['paymentMethod'],
          customerName: String(d.customerName ?? ''),
          phone: String(d.phone ?? ''),
          location: String(d.location ?? ''),
          status: 'confirmed',
          createdAtLabel,
        };
      });
      mapped.sort((a, b) => b.id.localeCompare(a.id));
      onOrders(mapped);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function setSavedItemInDb(
  uid: string,
  itemId: string,
  shouldSave: boolean,
): Promise<void> {
  const path = `users/${uid}/saved/${itemId}`;
  const ref = doc(db, 'users', uid, 'saved', itemId);
  try {
    if (shouldSave) {
      await setDoc(ref, { itemId, savedAt: serverTimestamp() });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      shouldSave ? OperationType.CREATE : OperationType.DELETE,
      path,
    );
  }
}

export async function setBagItemInDb(
  uid: string,
  itemId: string,
  shouldAdd: boolean,
): Promise<void> {
  const path = `users/${uid}/bag/${itemId}`;
  const ref = doc(db, 'users', uid, 'bag', itemId);
  try {
    if (shouldAdd) {
      await setDoc(ref, { itemId, addedAt: serverTimestamp() });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      shouldAdd ? OperationType.CREATE : OperationType.DELETE,
      path,
    );
  }
}

export async function publishItemToDb(
  item: ClothingItem,
  sellerId: string,
): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `items/${safeId}`;
  try {
    await setDoc(doc(db, 'items', safeId), {
      id: safeId,
      title: clampString(item.title, 100, 'Mtumba Piece'),
      category: item.category,
      size: item.size,
      priceKsh: Math.max(100, Math.min(500000, Math.round(item.priceKsh))),
      condition: clampString(item.condition, 80, 'Grade A'),
      origin: clampString(item.origin, 60, 'Nairobi'),
      measurements: clampString(item.measurements, 80, `Standard ${item.size} fit`),
      description: clampString(item.description, 500, 'Clean pre-loved piece.'),
      image: clampString(item.image, 250000),
      visibility: 'public',
      status: 'available',
      isNewDrop: Boolean(item.isNewDrop),
      sellerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteItemFromDb(itemId: string): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function placeOrderInDb(
  order: OrderConfirmation,
  buyerId: string,
): Promise<void> {
  const orderId = `${Date.now()}-${order.orderNumber}`;
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const itemsSummary = clampString(
      order.items.map((i) => `${i.title} (${i.size}) - KSh ${i.priceKsh}`).join(', '),
      600,
    );

    batch.set(doc(db, 'orders', orderId), {
      orderNumber: order.orderNumber,
      buyerId,
      itemIds: order.items.slice(0, 20).map((i) => i.id),
      itemsSummary,
      subtotalKsh: Math.round(order.subtotalKsh),
      deliveryFeeKsh: Math.round(order.deliveryFeeKsh),
      totalKsh: Math.round(order.subtotalKsh) + Math.round(order.deliveryFeeKsh),
      deliveryMethod: order.deliveryMethod,
      paymentMethod: order.paymentMethod,
      customerName: clampString(order.customerName, 80),
      phone: clampString(order.phone.replace(/\s+/g, ''), 16),
      location: clampString(order.location, 120),
      status: 'confirmed',
      createdAt: serverTimestamp(),
    });

    for (const item of order.items) {
      batch.update(doc(db, 'items', item.id), {
        status: 'sold',
        buyerId,
        updatedAt: serverTimestamp(),
      });
      batch.delete(doc(db, 'users', buyerId, 'bag', item.id));
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
