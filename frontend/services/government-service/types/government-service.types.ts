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
  fieldKey: string;
  label: string;
  helpText: string;
  validationConfig: string;
  options: FieldOptionRequest[];
  displayOrder: number;
}

export interface FieldOptionRequest {
  label: string;
  value: string;
  displayOrder: number;
}

export interface ServiceFieldResponse {
  id: number;
  fieldName: string;
  fieldType: ServiceFieldType;
  required: boolean;
  fieldKey: string;
  label: string;
  helpText: string | null;
  validationConfig: string | null;
  options: FieldOptionResponse[];
  displayOrder: number;
}

export interface FieldOptionResponse extends FieldOptionRequest {
  id: number;
}

export interface FormStepRequest {
  title: string;
  description: string;
  displayOrder: number;
  fields: ServiceFieldRequest[];
}

export interface FormStepResponse {
  id: number;
  title: string;
  description: string | null;
  displayOrder: number;
  fields: ServiceFieldResponse[];
}

export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  applicationFields: ServiceFieldRequest[];
  steps: FormStepRequest[];
}

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  status: "ACTIVE" | "INACTIVE" | "DRAFT" | "ARCHIVED";
  versionId: number | null;
  versionNumber: number | null;
  versionStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED" | null;
  steps: FormStepResponse[];
  applicationFields: ServiceFieldResponse[];
}
