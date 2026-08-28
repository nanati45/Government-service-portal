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
  formData: FormData;
  message: string;
  status: ApplicationStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormData {
  "Father's Full Name": string;
  "House Number": string;
  "First Name": string;
  "Middle Name": string;
  Gender: string;
  Kebele: string;
  "Sub-City": string;
  "Previous ID Number": string;
  "Mother's Full Name": string;
  City: string;
  "Reason for Application": string;
  "Additional Document": string;
  "Marital Status": string;
  Nationality: string;
  Woreda: string;
  Occupation: string;
  "Passport Photo": string;
  Region: string;
  "Date of Birth": string;
  "Birth Certificate": string;
  "Last Name": string;
  "Phone Number": string;
  "Email Address": string;
}

export interface ApplicationRequest {
  serviceId: number;
  formData: Omit<FormData, "Additional Document" | "Passport Photo" | "Birth Certificate"> & {
    AdditionalDocument?: File | string;
    PassportPhoto?: File | string;
    BirthCertificate?: File | string;
  };
  message?: string;
}

export const getFullNameFromFormData = (formData: FormData): string => {
  return `${formData["First Name"]} ${formData["Middle Name"]} ${formData["Last Name"]}`.trim();
};

export const getDisplayFields = (formData: FormData) => {
  return {
    fullName: getFullNameFromFormData(formData),
    dateOfBirth: formData["Date of Birth"],
    gender: formData.Gender,
    phone: formData["Phone Number"],
    email: formData["Email Address"],
    address: `${formData["Region"]}, ${formData["Sub-City"]}, Woreda ${formData.Woreda}, Kebele ${formData.Kebele}, House ${formData["House Number"]}`,
    nationality: formData.Nationality,
    maritalStatus: formData["Marital Status"],
    occupation: formData.Occupation,
    previousId: formData["Previous ID Number"],
    reason: formData["Reason for Application"],
  };
};