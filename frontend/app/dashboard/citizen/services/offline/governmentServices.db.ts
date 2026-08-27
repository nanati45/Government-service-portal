import type {
  GovernmentServiceResponse,
} from "@/services/government-service/types/government-service.types";
import { getDatabase } from "./db";

export type SyncMutationType =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "PERMANENT_DELETE"
  | "ACTIVATE";

export interface SyncQueueItem {
  queueId?: number;
  type: SyncMutationType;
  serviceId: number;
  payload?: Record<string, unknown>;
  createdAt: number;
}

const GOVERNMENT_SERVICES_STORE = "government-services";
const SYNC_QUEUE_STORE = "government-services-sync-queue";

export function generateTempId(): number {
  return -(Date.now() + Math.floor(Math.random() * 1000));
}

export async function saveGovernmentServices(
  services: GovernmentServiceResponse[],
): Promise<void> {
  console.log(
    `[IndexedDB] Saving ${services.length} government services...`,
    services,
  );

  const db = await getDatabase();
  const transaction = db.transaction(
    GOVERNMENT_SERVICES_STORE,
    "readwrite",
  );
  const store = transaction.objectStore(
    GOVERNMENT_SERVICES_STORE,
  );

  await store.clear();

  for (const service of services) {
    await store.put(service);
    console.log(
      `[IndexedDB] Saved service ${service.id}: ${service.name}`,
    );
  }

  await transaction.done;

  console.log(
    `[IndexedDB] Successfully saved ${services.length} government services.`,
  );
}

export async function getCachedGovernmentServices(): Promise<
  GovernmentServiceResponse[]
> {
  const db = await getDatabase();
  const services = await db.getAll(
    GOVERNMENT_SERVICES_STORE,
  );

  console.log(
    `[IndexedDB] Found ${services.length} cached government services.`,
    services,
  );

  return services;
}

export async function saveGovernmentService(
  service: GovernmentServiceResponse,
): Promise<void> {
  const db = await getDatabase();

  await db.put(
    GOVERNMENT_SERVICES_STORE,
    service,
  );

  console.log(
    `[IndexedDB] Service ${service.id} saved successfully.`,
  );
}

export async function updateCachedServiceFields(
  id: number,
  patch: Partial<GovernmentServiceResponse>,
): Promise<GovernmentServiceResponse> {
  const db = await getDatabase();

  const existing =
    (await db.get(GOVERNMENT_SERVICES_STORE, id)) ??
    ({ id } as GovernmentServiceResponse);

  const merged: GovernmentServiceResponse = {
    ...existing,
    ...patch,
    id,
  };

  await db.put(
    GOVERNMENT_SERVICES_STORE,
    merged,
  );

  console.log(
    `[IndexedDB] Patched cached service ${id}`,
    merged,
  );

  return merged;
}

export async function replaceServiceId(
  tempId: number,
  realService: GovernmentServiceResponse,
): Promise<void> {
  const db = await getDatabase();

  const transaction = db.transaction(
    GOVERNMENT_SERVICES_STORE,
    "readwrite",
  );

  const store = transaction.objectStore(
    GOVERNMENT_SERVICES_STORE,
  );

  await store.delete(tempId);
  await store.put(realService);
  await transaction.done;

  console.log(
    `[IndexedDB] Replaced temp service ${tempId} with real service ${realService.id}`,
  );
}

export async function getCachedGovernmentServiceById(
  id: number,
): Promise<GovernmentServiceResponse | undefined> {
  const db = await getDatabase();

  const service = await db.get(
    GOVERNMENT_SERVICES_STORE,
    id,
  );

  if (service) {
    console.log(
      `[IndexedDB] Service ${id} FOUND.`,
      service,
    );
  } else {
    console.warn(
      `[IndexedDB] Service ${id} NOT FOUND.`,
    );
  }

  return service;
}

export async function deleteCachedGovernmentService(
  id: number,
): Promise<void> {
  const db = await getDatabase();

  await db.delete(
    GOVERNMENT_SERVICES_STORE,
    id,
  );

  console.log(
    `[IndexedDB] Service ${id} deleted.`,
  );
}

export async function clearCachedGovernmentServices(): Promise<void> {
  const db = await getDatabase();

  await db.clear(
    GOVERNMENT_SERVICES_STORE,
  );

  console.log(
    "[IndexedDB] Government services cleared.",
  );
}

export async function addSyncQueueItem(
  item: Omit<SyncQueueItem, "queueId">,
): Promise<number> {
  const db = await getDatabase();

  const queueId = await db.add(
    SYNC_QUEUE_STORE,
    item,
  );

  console.log(
    `[IndexedDB] Queued ${item.type} for service ${item.serviceId} (queueId ${queueId})`,
    item,
  );

  return queueId as number;
}

export async function getSyncQueue(): Promise<
  SyncQueueItem[]
> {
  const db = await getDatabase();

  const items = await db.getAllFromIndex(
    SYNC_QUEUE_STORE,
    "createdAt",
  );

  console.log(
    `[IndexedDB] Sync queue has ${items.length} pending mutation(s).`,
    items,
  );

  return items;
}

export async function getSyncQueueCount(): Promise<number> {
  const db = await getDatabase();

  return db.count(SYNC_QUEUE_STORE);
}

export async function removeSyncQueueItem(
  queueId: number,
): Promise<void> {
  const db = await getDatabase();

  await db.delete(
    SYNC_QUEUE_STORE,
    queueId,
  );

  console.log(
    `[IndexedDB] Removed synced queue item ${queueId}`,
  );
}

export async function clearSyncQueue(): Promise<void> {
  const db = await getDatabase();

  await db.clear(SYNC_QUEUE_STORE);

  console.log(
    "[IndexedDB] Sync queue cleared.",
  );
}