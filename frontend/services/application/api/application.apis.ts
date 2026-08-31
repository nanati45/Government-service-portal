import { api } from "../../api/api";

import {
  Application,
  ApplicationRequest,
} from "../types/application.types";

export const submitApplication = async (
  data: ApplicationRequest,
  documents?: File[]
): Promise<Application> => {
  const formData = new FormData();

  formData.append(
    "application",
    new Blob([JSON.stringify(data)], { type: "application/json" })
  );

  if (documents && documents.length > 0) {
    documents.forEach((file) => {
      formData.append("documents", file);
    });
  }

  return api("/applications", {
    method: "POST",
    body: formData,
  });
};

export const getMyApplications = async (): Promise<Application[]> => {
  return api("/applications/my", {
    method: "GET",
  });
};

export const getMyApplicationById = async (
  id: number
): Promise<Application> => {
  return api(`/applications/my/${id}`, {
    method: "GET",
  });
};

// ✅ NEW: Update application (without files)
export const updateMyApplication = async (
  id: number,
  data: ApplicationRequest
): Promise<Application> => {
  return api(`/applications/my/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// ✅ NEW: Update application with files
export const updateMyApplicationWithFiles = async (
  id: number,
  data: ApplicationRequest,
  documents?: File[]
): Promise<Application> => {
  const formData = new FormData();

  formData.append(
    "application",
    new Blob([JSON.stringify(data)], { type: "application/json" })
  );

  if (documents && documents.length > 0) {
    documents.forEach((file) => {
      formData.append("documents", file);
    });
  }

  return api(`/applications/my/${id}`, {
    method: "PUT",
    body: formData,
  });
};

// ✅ NEW: Cancel application
export const cancelMyApplication = async (
  id: number
): Promise<Application> => {
  return api(`/applications/my/${id}/cancel`, {
    method: "PATCH",
  });
};

// ===== ADMIN APIS =====

export const getAllApplications = async (): Promise<Application[]> => {
  return api("/applications", {
    method: "GET",
  });
};

export const getApplicationById = async (
  id: number
): Promise<Application> => {
  return api(`/applications/${id}`, {
    method: "GET",
  });
};

export const updateApplicationStatus = async (
  id: number,
  status: string
): Promise<Application> => {
  return api(`/applications/${id}/status?status=${status}`, {
    method: "PATCH",
  });
};


export interface DocumentUploadResponse {
  fileName: string;
  fileUrl: string;
  publicId: string;
  fileType: string;
}

export const uploadDocument = async (
  file: File
): Promise<DocumentUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  return api("/documents/upload", {
    method: "POST",
    body: formData,
  });
};

export const uploadDocuments = async (
  files: File[]
): Promise<DocumentUploadResponse[]> => {
  return Promise.all(files.map((file) => uploadDocument(file)));
};