
export type ServiceFieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "DATE"
  | "PHONE"
  | "EMAIL"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "FILE";

export interface ServiceFieldRequest {
  fieldName: string;
  fieldType: ServiceFieldType;
  required: boolean;
  options: string | null;
  displayOrder: number;
}

export interface ServiceFieldResponse {
  id: number;
  fieldName: string;
  fieldType: ServiceFieldType;
  required: boolean;
  options: string | null;
  displayOrder: number;
}

export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  applicationFields: ServiceFieldRequest[];
}

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  status: "ACTIVE" | "INACTIVE" | "DRAFT" | "ARCHIVED";
  applicationFields: ServiceFieldResponse[];
}