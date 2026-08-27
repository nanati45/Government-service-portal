import { openDB, type IDBPDatabase } from "idb";

export const DB_NAME = "citizen-portal-db";
export const DB_VERSION = 3;
export const GOVERNMENT_SERVICES_STORE = "government-services";
export const APPLICATION_DRAFTS_STORE = "application-drafts";
export const SYNC_QUEUE_STORE = "government-services-sync-queue";

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDatabase() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  if (!dbPromise) {
    console.log(
      "[IndexedDB] Opening database:",
      DB_NAME,
      "version:",
      DB_VERSION,
    );

    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        console.log("[IndexedDB] Running database upgrade...");

        if (!db.objectStoreNames.contains(GOVERNMENT_SERVICES_STORE)) {
          console.log(
            "[IndexedDB] Creating government-services store",
          );

          db.createObjectStore(GOVERNMENT_SERVICES_STORE, {
            keyPath: "id",
          });
        }

        if (!db.objectStoreNames.contains(APPLICATION_DRAFTS_STORE)) {
          console.log(
            "[IndexedDB] Creating application-drafts store",
          );

          db.createObjectStore(APPLICATION_DRAFTS_STORE, {
            keyPath: "id",
          });
        }

        if (!db.objectStoreNames.contains(SYNC_QUEUE_STORE)) {
          console.log(
            "[IndexedDB] Creating government-services-sync-queue store",
          );

          const queueStore = db.createObjectStore(SYNC_QUEUE_STORE, {
            keyPath: "queueId",
            autoIncrement: true,
          });

          queueStore.createIndex("createdAt", "createdAt");
        }
      },
      blocked() {
        console.warn("[IndexedDB] Database opening is BLOCKED.");
      },
      blocking() {
        console.warn(
          "[IndexedDB] Another connection is blocking the database upgrade.",
        );
      },
      terminated() {
        console.warn(
          "[IndexedDB] Database connection was terminated.",
        );
      },
    });
  }

  return dbPromise;
}