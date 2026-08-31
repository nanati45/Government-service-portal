// types/application.types.ts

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

export interface ApplicationDocument {
  id: number;
  fileName: string;
  fileUrl: string;
  contentType: string;
  publicId?: string;
  fileSize?: number;
}

export interface Application {
  id: number;
  serviceId: number;
  serviceName: string;
  applicantId?: number;
  applicantEmail?: string;
  fullName?: string;
  referenceNumber: string;
  formData: ApplicationFormData;
  message: string;
  status: ApplicationStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  documents?: ApplicationDocument[];
}

export interface ApplicationFormData {
  [key: string]: string | undefined;
  "Father's Full Name"?: string;
  "House Number"?: string;
  "First Name"?: string;
  "Middle Name"?: string;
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
  "Last Name"?: string;
  "Phone Number"?: string;
  "Email Address"?: string;
}

// ✅ ADDED: Application Request Interface
export interface ApplicationRequest {
  serviceId: number;
  formData: Record<string, string>;
  message?: string;
}

// ✅ ADDED: Application Response Interface (for backend responses)
export interface ApplicationResponse {
  id: number;
  serviceId: number;
  serviceName: string;
  referenceNumber: string;
  formData: ApplicationFormData;
  message: string;
  status: ApplicationStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  documents?: ApplicationDocument[];
}

// Helper function to get full name from form data
export const getFullNameFromFormData = (formData: ApplicationFormData): string => {
  return `${formData["First Name"] || ""} ${formData["Middle Name"] || ""} ${formData["Last Name"] || ""}`.trim();
};

// Helper function to get display fields
export const getDisplayFields = (formData: ApplicationFormData) => {
  return {
    fullName: getFullNameFromFormData(formData),
    dateOfBirth: formData["Date of Birth"],
    gender: formData.Gender,
    phone: formData["Phone Number"],
    email: formData["Email Address"],
    address: `${formData["Region"] || ""}, ${formData["Sub-City"] || ""}, Woreda ${formData.Woreda || ""}, Kebele ${formData.Kebele || ""}, House ${formData["House Number"] || ""}`,
    nationality: formData.Nationality,
    maritalStatus: formData["Marital Status"],
    occupation: formData.Occupation,
    previousId: formData["Previous ID Number"],
    reason: formData["Reason for Application"],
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

// ✅ ADDED: Helper to check if application is active
export const isApplicationActive = (status: ApplicationStatus): boolean => {
  return status === "PENDING" || status === "UNDER_REVIEW";
};

// ✅ ADDED: Helper to check if application is completed
export const isApplicationCompleted = (status: ApplicationStatus): boolean => {
  return status === "APPROVED" || status === "REJECTED" || status === "COMPLETED";
};

// ✅ ADDED: Helper to get status description
export const getStatusDescription = (status: ApplicationStatus): string => {
  const descriptions: Record<ApplicationStatus, string> = {
    PENDING: "Your application has been submitted and is waiting for review.",
    UNDER_REVIEW: "Your application is currently being reviewed by our team.",
    APPROVED: "Your application has been approved!",
    REJECTED: "Your application was not approved. Please review the feedback.",
    COMPLETED: "Your application has been fully processed.",
  };

  return descriptions[status];
};

// ✅ ADDED: Helper to get status icon name (for UI)
export const getStatusIcon = (status: ApplicationStatus): string => {
  const icons: Record<ApplicationStatus, string> = {
    PENDING: "Clock",
    UNDER_REVIEW: "Eye",
    APPROVED: "CheckCircle2",
    REJECTED: "XCircle",
    COMPLETED: "CheckCircle2",
  };

  return icons[status];
};