import { create } from "zustand";

import type {
  GovernmentServiceResponse,
} from "../types/government-service.types";

interface GovernmentServiceStore {
  createdService: GovernmentServiceResponse | null;
  services: GovernmentServiceResponse[];
  activeServices: GovernmentServiceResponse[];
  inactiveServices: GovernmentServiceResponse[];
  selectedService: GovernmentServiceResponse | null;

  setCreatedService: (service: GovernmentServiceResponse) => void;
  setServices: (services: GovernmentServiceResponse[]) => void;
  setActiveServices: (services: GovernmentServiceResponse[]) => void;
  setInactiveServices: (services: GovernmentServiceResponse[]) => void;
  setSelectedService: (
    service: GovernmentServiceResponse | null
  ) => void;

  clearCreatedService: () => void;
  clearServices: () => void;
  clearSelectedService: () => void;
}

export const useGovernmentServiceStore =
  create<GovernmentServiceStore>((set) => ({
    createdService: null,
    services: [],
    activeServices: [],
    inactiveServices: [],
    selectedService: null,

    setCreatedService: (service) => {
      set({
        createdService: service,
      });
    },

    setServices: (services) => {
      set({
        services,
      });
    },

    setActiveServices: (services) => {
      set({
        activeServices: services,
      });
    },

    setInactiveServices: (services) => {
      set({
        inactiveServices: services,
      });
    },

    setSelectedService: (service) => {
      set({
        selectedService: service,
      });
    },

    clearCreatedService: () => {
      set({
        createdService: null,
      });
    },

    clearServices: () => {
      set({
        services: [],
        activeServices: [],
        inactiveServices: [],
      });
    },

    clearSelectedService: () => {
      set({
        selectedService: null,
      });
    },
  }));