export type ApplicationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED"
  | "CANCELLED";

export const getStatusColor = (status: ApplicationStatus): string => {
  const colors: Record<ApplicationStatus, string> = {
    PENDING: "yellow",
    UNDER_REVIEW: "blue",
    APPROVED: "green",
    REJECTED: "red",
    COMPLETED: "purple",
    CANCELLED: "gray",
  };
  return colors[status];
};

export const getStatusLabel = (status: ApplicationStatus): string => {
  const labels: Record<ApplicationStatus, string> = {
    PENDING: "Pending",
    UNDER_REVIEW: "Under review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };
  return labels[status];
};

export interface Document {
  id: number;
  fileName: string;
  fileUrl: string;
  contentType: string;
}

export interface Application {
  id: number;
  serviceId: number;
  serviceName: string;
  applicantId: number;
  applicantEmail: string;
  fullName: string;
  referenceNumber: string;
  formData: FormData;
  message: string;
  status: ApplicationStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  documents: Document[];
}

export interface FormData {
  [key: string]: string | undefined;
}

export interface ApplicationRequest {
  serviceId: number;
  formData: Record<string, unknown>;
  message?: string;
}

export const getFullNameFromFormData = (formData: FormData): string => {
  const firstName = formData["First Name"] || "";
  const middleName = formData["Middle Name"] || "";
  const lastName = formData["Last Name"] || "";
  return `${firstName} ${middleName} ${lastName}`.trim();
};

export const getDisplayFields = (formData: FormData) => {
  return {
    fullName: getFullNameFromFormData(formData),
    dateOfBirth: formData["Date of Birth"] || "",
    gender: formData.Gender || "",
    phone: formData["Phone Number"] || "",
    email: formData["Email Address"] || "",
    address: `${formData["Region"] || ""}, ${formData["Sub-City"] || ""}, Woreda ${formData.Woreda || ""}, Kebele ${formData.Kebele || ""}, House ${formData["House Number"] || ""}`,
    nationality: formData.Nationality || "",
    maritalStatus: formData["Marital Status"] || "",
    occupation: formData.Occupation || "",
    previousId: formData["Previous ID Number"] || "",
    reason: formData["Reason for Application"] || "",
  };
};

export const hasDocuments = (application: Application): boolean => {
  return application.documents && application.documents.length > 0;
};

export const getDocumentCount = (application: Application): number => {
  return application.documents?.length || 0;
};

export const openDocument = (document: Document): void => {
  window.open(document.fileUrl, "_blank");
};

export const getFileExtension = (contentType: string): string => {
  const extensions: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/jpg": "jpg",
    "text/html": "html",
    "text/plain": "txt",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "application/zip": "zip",
  };
  return extensions[contentType] || "file";
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export const getDocumentDownloadUrl = (document: Document): string => {
  return document.fileUrl;
};