import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

const QUOTATIONS_COLLECTION = 'quotations';
const SETTINGS_COLLECTION = 'settings';
const MASTER_SETTINGS_DOC = 'master';

// Firestore rejects `undefined` values anywhere in an object; JSON round-trip strips them cleanly.
const sanitizeForFirestore = (data) => JSON.parse(JSON.stringify(data));

/**
 * Subscribe to real-time quotations updates from Firestore.
 * Automatically seeds initial quotations if the Firestore collection is empty.
 */
export const subscribeToQuotations = (initialSeedQuotations, onData, onStatusChange) => {
  const colRef = collection(db, QUOTATIONS_COLLECTION);
  let seeded = false;

  return onSnapshot(
    colRef,
    async (snapshot) => {
      if (snapshot.empty && !seeded && Array.isArray(initialSeedQuotations) && initialSeedQuotations.length > 0) {
        seeded = true;
        try {
          const batch = writeBatch(db);
          initialSeedQuotations.forEach((quote) => {
            const docRef = doc(db, QUOTATIONS_COLLECTION, quote.id);
            batch.set(docRef, {
              ...sanitizeForFirestore(quote),
              updatedAt: serverTimestamp()
            });
          });
          await batch.commit();
          onStatusChange?.('synced', null);
        } catch (err) {
          console.error('Error seeding quotations to Firebase:', err);
          onStatusChange?.('error', err);
        }
        return;
      }

      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return { ...data, id: data.id || d.id };
      });

      // Sort newest first by date, then id
      list.sort((a, b) => {
        const dateDiff = new Date(b.date || 0) - new Date(a.date || 0);
        if (dateDiff !== 0) return dateDiff;
        return String(b.id).localeCompare(String(a.id));
      });

      onData(list);
      onStatusChange?.('synced', null);
    },
    (error) => {
      console.error('Firestore quotations subscription error:', error);
      onStatusChange?.('error', error);
    }
  );
};

/**
 * Subscribe to real-time master settings from Firestore.
 * Automatically seeds default/local settings if Firestore doc does not exist yet.
 */
export const subscribeToSettings = (initialSeedSettings, onData, onStatusChange) => {
  const docRef = doc(db, SETTINGS_COLLECTION, MASTER_SETTINGS_DOC);
  let seeded = false;

  return onSnapshot(
    docRef,
    async (snapshot) => {
      if (!snapshot.exists()) {
        if (!seeded && initialSeedSettings) {
          seeded = true;
          try {
            await setDoc(docRef, {
              ...sanitizeForFirestore(initialSeedSettings),
              updatedAt: serverTimestamp()
            });
            onStatusChange?.('synced', null);
          } catch (err) {
            console.error('Error seeding settings to Firebase:', err);
            onStatusChange?.('error', err);
          }
        }
        return;
      }

      onData(snapshot.data());
      onStatusChange?.('synced', null);
    },
    (error) => {
      console.error('Firestore settings subscription error:', error);
      onStatusChange?.('error', error);
    }
  );
};

/**
 * Save or update a single quotation in Firestore.
 */
export const saveQuotationToFirebase = async (quotation) => {
  const docRef = doc(db, QUOTATIONS_COLLECTION, quotation.id);
  await setDoc(
    docRef,
    {
      ...sanitizeForFirestore(quotation),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
};

/**
 * Delete a quotation from Firestore.
 */
export const deleteQuotationFromFirebase = async (quoteId) => {
  const docRef = doc(db, QUOTATIONS_COLLECTION, quoteId);
  await deleteDoc(docRef);
};

/**
 * Save master company & system settings to Firestore.
 */
export const saveSettingsToFirebase = async (settings) => {
  const docRef = doc(db, SETTINGS_COLLECTION, MASTER_SETTINGS_DOC);
  await setDoc(docRef, {
    ...sanitizeForFirestore(settings),
    updatedAt: serverTimestamp()
  });
};
