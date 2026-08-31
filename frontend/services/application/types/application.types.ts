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
  fileSize?: number;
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

  // Resident ID application fields
  "Father's Full Name"?: string;
  "House Number"?: string;
  "First Name"?: string;
  "Middle Name"?: string;
  "Last Name"?: string;
  Gender?: string;
  Kebele?: string;
  "Sub-City"?: string;
  "Previous ID Number"?: string;
  "Mother's Full Name"?: string;
  City?: string;
  "Reason for Application"?: string;
  "Additional Document"?: string;
  "Marital Status"?: string;
  Nationality?: string;
  Woreda?: string;
  Occupation?: string;
  "Passport Photo"?: string;
  Region?: string;
  "Date of Birth"?: string;
  "Birth Certificate"?: string;
  "Phone Number"?: string;
  "Email Address"?: string;
}

export interface ApplicationRequest {
  serviceId: number;
  formData: Record<string, unknown>;
  message?: string;
}

/**
 * Build the applicant's full name from form data.
 */
export const getFullNameFromFormData = (
  formData: FormData
): string => {
  const firstName = formData["First Name"] || "";
  const middleName = formData["Middle Name"] || "";
  const lastName = formData["Last Name"] || "";

  return `${firstName} ${middleName} ${lastName}`
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Extract commonly displayed application fields.
 */
export const getDisplayFields = (formData: FormData) => {
  return {
    fullName: getFullNameFromFormData(formData),

    dateOfBirth: formData["Date of Birth"] || "",

    gender: formData.Gender || "",

    phone: formData["Phone Number"] || "",

    email: formData["Email Address"] || "",

    address: [
      formData.Region,
      formData["Sub-City"],
      formData.Woreda
        ? `Woreda ${formData.Woreda}`
        : "",
      formData.Kebele
        ? `Kebele ${formData.Kebele}`
        : "",
      formData["House Number"]
        ? `House ${formData["House Number"]}`
        : "",
    ]
      .filter(Boolean)
      .join(", "),

    nationality: formData.Nationality || "",

    maritalStatus: formData["Marital Status"] || "",

    occupation: formData.Occupation || "",

    previousId: formData["Previous ID Number"] || "",

    reason: formData["Reason for Application"] || "",
  };
};

/**
 * Check whether an application has uploaded documents.
 */
export const hasDocuments = (
  application: Application
): boolean => {
  return application.documents?.length > 0;
};

/**
 * Get the number of uploaded documents.
 */
export const getDocumentCount = (
  application: Application
): number => {
  return application.documents?.length ?? 0;
};

/**
 * Open a document in a new browser tab.
 */
export const openDocument = (
  document: Document
): void => {
  if (!document.fileUrl) {
    return;
  }

  window.open(
    document.fileUrl,
    "_blank",
    "noopener,noreferrer"
  );
};

/**
 * Get a file extension from its MIME content type.
 */
export const getFileExtension = (
  contentType: string
): string => {
  const extensions: Record<string, string> = {
    "application/pdf": "pdf",

    "image/jpeg": "jpg",
    "image/png": "png",
    "image/jpg": "jpg",

    "text/html": "html",
    "text/plain": "txt",

    "application/msword": "doc",

    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "docx",

    "application/vnd.ms-excel": "xls",

    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      "xlsx",

    "application/zip": "zip",
  };

  return extensions[contentType] || "file";
};

/**
 * Format a file size in a human-readable format.
 */
export const formatFileSize = (
  bytes: number
): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 Bytes";
  }

  const units = [
    "Bytes",
    "KB",
    "MB",
    "GB",
    "TB",
  ];

  const k = 1024;
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(k)),
    units.length - 1
  );

  const size = bytes / Math.pow(k, index);

  return `${parseFloat(size.toFixed(2))} ${units[index]}`;
};

/**
 * Get the document URL for viewing/downloading.
 */
export const getDocumentDownloadUrl = (
  document: Document
): string => {
  return document.fileUrl;
};