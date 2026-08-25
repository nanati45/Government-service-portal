"use client";

import { create } from "zustand";

import { ApplicationRequest } from "../types/application.types";

// ==========================================
// INITIAL FORM
// ==========================================

const getInitialForm = (): ApplicationRequest => ({
  serviceId: 0,
  fullName: "",
  dateOfBirth: "",
  gender: "",
  nationalId: "",
  phone: "",
  address: "",
  documentUrls: "",
  message: "",
});

// ==========================================
// STORE TYPE
// ==========================================

interface ApplicationState {
  form: ApplicationRequest;

  setForm: (data: Partial<ApplicationRequest>) => void;

  setServiceId: (serviceId: number) => void;

  resetForm: () => void;
}

// ==========================================
// APPLICATION STORE
// ==========================================

export const useApplicationStore = create<ApplicationState>((set) => ({
  form: getInitialForm(),

  // Update one or multiple fields
  setForm: (data) =>
    set((state) => ({
      form: {
        ...state.form,
        ...data,
      },
    })),

  // Set selected government service
  setServiceId: (serviceId) =>
    set((state) => ({
      form: {
        ...state.form,
        serviceId,
      },
    })),

  // Clear application form
  resetForm: () =>
    set({
      form: getInitialForm(),
    }),
}));