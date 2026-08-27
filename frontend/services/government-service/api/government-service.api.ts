import { api } from "@/services/api/api";

import type {
  GovernmentServiceRequest,
  GovernmentServiceResponse,
} from "../types/government-service.types";

import {
  addSyncQueueItem,
  deleteCachedGovernmentService,
  generateTempId,
  getCachedGovernmentServiceById,
  getCachedGovernmentServices,
  getSyncQueue,
  getSyncQueueCount,
  removeSyncQueueItem,
  replaceServiceId,
  saveGovernmentService,
  saveGovernmentServices,
  updateCachedServiceFields,
} from "@/app/dashboard/citizen/services/offline/governmentServices.db";

const isBrowserOnline = (): boolean =>
  typeof navigator !== "undefined" ? navigator.onLine : false;

export type OfflineAwareService = GovernmentServiceResponse & {
  _pendingSync?: boolean;
};

export const getAllGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const services = await api<GovernmentServiceResponse[]>("/services");

      try {
        await saveGovernmentServices(services);
      } catch {}

      return services;
    } catch {}
  }

  return getCachedGovernmentServices();
};

export const getActiveGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const services = await api<GovernmentServiceResponse[]>(
        "/services/active",
      );

      try {
        await saveGovernmentServices(services);
      } catch {}

      return services;
    } catch {}
  }

  const cached = await getCachedGovernmentServices();

  return cached.filter((service) => service.status === "ACTIVE");
};

export const getInactiveGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const services = await api<GovernmentServiceResponse[]>(
        "/services/inactive",
      );

      try {
        for (const service of services) {
          await saveGovernmentService(service);
        }
      } catch {}

      return services;
    } catch {}
  }

  const cached = await getCachedGovernmentServices();

  return cached.filter((service) => service.status === "INACTIVE");
};

export const getGovernmentServiceById = async (
  id: number,
): Promise<GovernmentServiceResponse> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const service = await api<GovernmentServiceResponse>(
        `/services/${id}`,
      );

      try {
        await saveGovernmentService(service);
      } catch {}

      return service;
    } catch {}
  }

  const cached = await getCachedGovernmentServiceById(id);

  if (!cached) {
    throw new Error(
      "This service is not available offline. Connect to the internet once to cache this service.",
    );
  }

  return cached;
};

export const createGovernmentService = async (
  data: GovernmentServiceRequest,
): Promise<OfflineAwareService> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const service = await api<GovernmentServiceResponse>("/services", {
        method: "POST",
        body: JSON.stringify(data),
      });

      try {
        await saveGovernmentService(service);
      } catch {}

      return service;
    } catch {
      return queueOfflineCreate(data);
    }
  }

  return queueOfflineCreate(data);
};

async function queueOfflineCreate(
  data: GovernmentServiceRequest,
): Promise<OfflineAwareService> {
  const tempId = generateTempId();

  const pendingService: OfflineAwareService = {
    ...(data as unknown as GovernmentServiceResponse),
    id: tempId,
    _pendingSync: true,
  };

  await saveGovernmentService(pendingService);

  await addSyncQueueItem({
    type: "CREATE",
    serviceId: tempId,
    payload: data as unknown as Record<string, unknown>,
    createdAt: Date.now(),
  });

  return pendingService;
}

export const updateGovernmentService = async (
  id: number,
  data: GovernmentServiceRequest,
): Promise<OfflineAwareService> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const service = await api<GovernmentServiceResponse>(
        `/services/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
      );

      try {
        await saveGovernmentService(service);
      } catch {}

      return service;
    } catch {
      return queueOfflineUpdate(id, data);
    }
  }

  return queueOfflineUpdate(id, data);
};

async function queueOfflineUpdate(
  id: number,
  data: GovernmentServiceRequest,
): Promise<OfflineAwareService> {
  const merged = await updateCachedServiceFields(id, {
    ...(data as unknown as GovernmentServiceResponse),
  });

  const pending: OfflineAwareService = {
    ...merged,
    _pendingSync: true,
  };

  await saveGovernmentService(pending);

  await addSyncQueueItem({
    type: "UPDATE",
    serviceId: id,
    payload: data as unknown as Record<string, unknown>,
    createdAt: Date.now(),
  });

  return pending;
}

export const deleteGovernmentService = async (
  id: number,
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(`/services/${id}`, {
        method: "DELETE",
      });

      try {
        await deleteCachedGovernmentService(id);
      } catch {}

      return result;
    } catch {
      return queueOfflineDelete(id, "DELETE");
    }
  }

  return queueOfflineDelete(id, "DELETE");
};

export const permanentlyDeleteGovernmentService = async (
  id: number,
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(
        `/services/${id}/permanent`,
        {
          method: "DELETE",
        },
      );

      try {
        await deleteCachedGovernmentService(id);
      } catch {}

      return result;
    } catch {
      return queueOfflineDelete(id, "PERMANENT_DELETE");
    }
  }

  return queueOfflineDelete(id, "PERMANENT_DELETE");
};

async function queueOfflineDelete(
  id: number,
  type: "DELETE" | "PERMANENT_DELETE",
): Promise<{ message: string; _pendingSync: boolean }> {
  try {
    await deleteCachedGovernmentService(id);
  } catch {}

  await addSyncQueueItem({
    type,
    serviceId: id,
    createdAt: Date.now(),
  });

  return {
    message: "Saved offline. This will sync once you're back online.",
    _pendingSync: true,
  };
}

export const activateGovernmentService = async (
  id: number,
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(
        `/services/${id}/activate`,
        {
          method: "PATCH",
        },
      );

      try {
        await deleteCachedGovernmentService(id);
      } catch {}

      return result;
    } catch {
      return queueOfflineActivate(id);
    }
  }

  return queueOfflineActivate(id);
};

async function queueOfflineActivate(
  id: number,
): Promise<{ message: string; _pendingSync: boolean }> {
  try {
    await updateCachedServiceFields(id, {
      status: "ACTIVE",
    } as Partial<GovernmentServiceResponse>);
  } catch {}

  await addSyncQueueItem({
    type: "ACTIVATE",
    serviceId: id,
    createdAt: Date.now(),
  });

  return {
    message: "Saved offline. This will sync once you're back online.",
    _pendingSync: true,
  };
}

export const getPendingSyncCount = getSyncQueueCount;

export async function syncPendingGovernmentServices(): Promise<{
  synced: number;
  failed: number;
}> {
  if (!isBrowserOnline()) {
    return { synced: 0, failed: 0 };
  }

  const queue = await getSyncQueue();

  if (queue.length === 0) {
    return { synced: 0, failed: 0 };
  }

  const idMap = new Map<number, number>();
  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    const resolvedId = idMap.get(item.serviceId) ?? item.serviceId;

    try {
      switch (item.type) {
        case "CREATE": {
          const service = await api<GovernmentServiceResponse>(
            "/services",
            {
              method: "POST",
              body: JSON.stringify(item.payload),
            },
          );

          await replaceServiceId(resolvedId, service);
          idMap.set(item.serviceId, service.id);
          break;
        }

        case "UPDATE": {
          const service = await api<GovernmentServiceResponse>(
            `/services/${resolvedId}`,
            {
              method: "PUT",
              body: JSON.stringify(item.payload),
            },
          );

          await saveGovernmentService(service);
          break;
        }

        case "DELETE": {
          await api<{ message: string }>(
            `/services/${resolvedId}`,
            {
              method: "DELETE",
            },
          );

          await deleteCachedGovernmentService(resolvedId);
          break;
        }

        case "PERMANENT_DELETE": {
          await api<{ message: string }>(
            `/services/${resolvedId}/permanent`,
            {
              method: "DELETE",
            },
          );

          await deleteCachedGovernmentService(resolvedId);
          break;
        }

        case "ACTIVATE": {
          await api<{ message: string }>(
            `/services/${resolvedId}/activate`,
            {
              method: "PATCH",
            },
          );

          await deleteCachedGovernmentService(resolvedId);
          break;
        }
      }

      if (item.queueId !== undefined) {
        await removeSyncQueueItem(item.queueId);
      }

      synced += 1;
    } catch {
      failed += 1;
      break;
    }
  }

  return { synced, failed };
}