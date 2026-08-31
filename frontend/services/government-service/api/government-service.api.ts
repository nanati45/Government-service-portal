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
      } catch (cacheError) {
        console.error("Failed to cache all services:", cacheError);
      }

      return services;
    } catch (apiError) {
      console.error("API failed, falling back to cache:", apiError);
    }
  }

  return getCachedGovernmentServices();
};

export const getActiveGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const services = await api<GovernmentServiceResponse[]>("/services/active");

      try {
        // ONLY update the cache if we are fetching ALL services.
        // Fetching only active services and overwriting the cache will lose inactive services.
        // If you want to cache active only, ensure offline mode only looks for active.
        await saveGovernmentServices(services);
      } catch (cacheError) {
        console.error("Failed to cache active services:", cacheError);
      }

      return services;
    } catch (apiError) {
      console.error("API failed for active services, falling back to cache:", apiError);
    }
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
      const services = await api<GovernmentServiceResponse[]>("/services/inactive");

      try {
        await saveGovernmentServices(services);
      } catch (cacheError) {
        console.error("Failed to cache inactive services:", cacheError);
      }

      return services;
    } catch (apiError) {
      console.error("API failed for inactive services, falling back to cache:", apiError);
    }
  }

  const cached = await getCachedGovernmentServices();
  return cached.filter((service) => service.status === "INACTIVE");
};

export const getGovernmentServiceById = async (
  id: number
): Promise<GovernmentServiceResponse> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const service = await api<GovernmentServiceResponse>(`/services/${id}`);

      try {
        await saveGovernmentService(service);
      } catch (cacheError) {
        console.error("Failed to cache service by ID:", cacheError);
      }

      return service;
    } catch (apiError) {
      console.error("API failed for service by ID, falling back to cache:", apiError);
    }
  }

  const cached = await getCachedGovernmentServiceById(id);

  if (!cached) {
    throw new Error(
      "This service is not available offline. Connect to the internet once to cache this service."
    );
  }

  return cached;
};

export const createGovernmentService = async (
  data: GovernmentServiceRequest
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
      } catch (cacheError) {
        console.error("Failed to cache newly created service:", cacheError);
      }

      return service;
    } catch (apiError) {
      console.error("API failed creating service, queueing offline:", apiError);
      return queueOfflineCreate(data);
    }
  }

  return queueOfflineCreate(data);
};

async function queueOfflineCreate(
  data: GovernmentServiceRequest
): Promise<OfflineAwareService> {
  const tempId = generateTempId();

  const pendingService: OfflineAwareService = {
    id: tempId,
    name: data.name,
    description: data.description,
    requiredDocuments: data.requiredDocuments,
    processingTime: data.processingTime,
    status: "ACTIVE",
    versionId: null,
    versionNumber: 1,
    versionStatus: "PUBLISHED",
    steps:
      data.steps?.map((step, stepIndex) => ({
        ...step,
        id: -(stepIndex + 1),
        description: step.description || null,
        fields: (step.fields || []).map((field, fieldIndex) => ({
          ...field,
          id: -(fieldIndex + 1),
          helpText: field.helpText || null,
          validationConfig: field.validationConfig || null,
          options: (field.options || []).map((option, optionIndex) => ({
            ...option,
            id: -(optionIndex + 1),
          })),
        })),
      })) || [],
    applicationFields: (data.applicationFields || []).map((field, index) => ({
      id: -(index + 1),
      fieldName: field.fieldName,
      fieldType: field.fieldType,
      required: field.required,
      fieldKey: field.fieldKey,
      label: field.label,
      helpText: field.helpText,
      validationConfig: field.validationConfig,
      options: (field.options || []).map((option, optionIndex) => ({
        ...option,
        id: -(optionIndex + 1),
      })),
      displayOrder: field.displayOrder,
    })),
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
  data: GovernmentServiceRequest
): Promise<OfflineAwareService> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const service = await api<GovernmentServiceResponse>(`/services/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });

      try {
        await saveGovernmentService(service);
      } catch (cacheError) {
        console.error("Failed to cache updated service:", cacheError);
      }

      return service;
    } catch (apiError) {
      console.error("API failed updating service, queueing offline:", apiError);
      return queueOfflineUpdate(id, data);
    }
  }

  return queueOfflineUpdate(id, data);
};

async function queueOfflineUpdate(
  id: number,
  data: GovernmentServiceRequest
): Promise<OfflineAwareService> {
  const merged = await updateCachedServiceFields(id, {
    name: data.name,
    description: data.description,
    requiredDocuments: data.requiredDocuments,
    processingTime: data.processingTime,
    applicationFields: (data.applicationFields || []).map((field, index) => ({
      id: -(index + 1),
      fieldName: field.fieldName,
      fieldType: field.fieldType,
      required: field.required,
      fieldKey: field.fieldKey,
      label: field.label,
      helpText: field.helpText,
      validationConfig: field.validationConfig,
      options: (field.options || []).map((option, optionIndex) => ({
        ...option,
        id: -(optionIndex + 1),
      })),
      displayOrder: field.displayOrder,
    })),
  });

  const pending: OfflineAwareService = {
    ...(merged as GovernmentServiceResponse),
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
  id: number
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(`/services/${id}`, {
        method: "DELETE",
      });

      try {
        await deleteCachedGovernmentService(id);
      } catch (cacheError) {
        console.error("Failed to remove deleted service from cache:", cacheError);
      }

      return result;
    } catch (apiError) {
      console.error("API failed deleting service, queueing offline:", apiError);
      return queueOfflineDelete(id, "DELETE");
    }
  }

  return queueOfflineDelete(id, "DELETE");
};

export const permanentlyDeleteGovernmentService = async (
  id: number
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(`/services/${id}/permanent`, {
        method: "DELETE",
      });

      try {
        await deleteCachedGovernmentService(id);
      } catch (cacheError) {
        console.error(
          "Failed to remove permanently deleted service from cache:",
          cacheError
        );
      }

      return result;
    } catch (apiError) {
      console.error("API failed permanently deleting service, queueing offline:", apiError);
      return queueOfflineDelete(id, "PERMANENT_DELETE");
    }
  }

  return queueOfflineDelete(id, "PERMANENT_DELETE");
};

async function queueOfflineDelete(
  id: number,
  type: "DELETE" | "PERMANENT_DELETE"
): Promise<{ message: string; _pendingSync: boolean }> {
  try {
    await deleteCachedGovernmentService(id);
  } catch (cacheError) {
    console.error("Failed to remove service from cache during offline delete:", cacheError);
  }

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
  id: number
): Promise<{ message: string; _pendingSync?: boolean }> => {
  const isOnline = isBrowserOnline();

  if (isOnline) {
    try {
      const result = await api<{ message: string }>(`/services/${id}/activate`, {
        method: "PATCH",
      });

      try {
        const service = await getGovernmentServiceById(id);
        await saveGovernmentService({
          ...service,
          status: "ACTIVE",
        });
      } catch (cacheError) {
        console.error("Failed to update cached service status after activation:", cacheError);
      }

      return result;
    } catch (apiError) {
      console.error("API failed activating service, queueing offline:", apiError);
      return queueOfflineActivate(id);
    }
  }

  return queueOfflineActivate(id);
};

async function queueOfflineActivate(
  id: number
): Promise<{ message: string; _pendingSync: boolean }> {
  try {
    await updateCachedServiceFields(id, {
      status: "ACTIVE",
    });
  } catch (cacheError) {
    console.error("Failed to update cached status during offline activation:", cacheError);
  }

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
    return {
      synced: 0,
      failed: 0,
    };
  }

  const queue = await getSyncQueue();

  if (queue.length === 0) {
    return {
      synced: 0,
      failed: 0,
    };
  }

  const idMap = new Map<number, number>();

  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    const resolvedId = idMap.get(item.serviceId) ?? item.serviceId;

    try {
      switch (item.type) {
        case "CREATE": {
          const service = await api<GovernmentServiceResponse>("/services", {
            method: "POST",
            body: JSON.stringify(item.payload),
          });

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
            }
          );

          await saveGovernmentService(service);

          break;
        }

        case "DELETE": {
          await api<{ message: string }>(`/services/${resolvedId}`, {
            method: "DELETE",
          });

          await deleteCachedGovernmentService(resolvedId);

          break;
        }

        case "PERMANENT_DELETE": {
          await api<{ message: string }>(`/services/${resolvedId}/permanent`, {
            method: "DELETE",
          });

          await deleteCachedGovernmentService(resolvedId);

          break;
        }

        case "ACTIVATE": {
          await api<{ message: string }>(`/services/${resolvedId}/activate`, {
            method: "PATCH",
          });

          const service = await getGovernmentServiceById(resolvedId);

          await saveGovernmentService({
            ...service,
            status: "ACTIVE",
          });

          break;
        }
      }

      if (item.queueId !== undefined) {
        await removeSyncQueueItem(item.queueId);
      }

      synced += 1;
    } catch (syncError) {
      failed += 1;
      console.error("Sync failed for queue item:", item, syncError);
      break; // Added break to avoid infinite loop on persistent failures
    }
  }

  return {
    synced,
    failed,
  };
}