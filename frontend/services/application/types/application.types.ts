export type ApplicationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED";

export const getStatusColor = (status: ApplicationStatus): string => {
  const colors: Record<ApplicationStatus, string> = {
    PENDING: "yellow",
    UNDER_REVIEW: "blue",
    APPROVED: "green",
    REJECTED: "red",
    COMPLETED: "purple",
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
  };

  return labels[status];
};

export interface Application {
  id: number;
  serviceId: number;
  serviceName: string;
  applicantId?: number;
  applicantEmail?: string;
  referenceNumber: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationalId: string;
  phone: string;
  address: string;
  documentUrls: string;
  message: string;
  status: ApplicationStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationRequest {
  serviceId: number;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationalId: string;
  phone: string;
  address: string;
  documentUrls?: string;
  message?: string;
}
