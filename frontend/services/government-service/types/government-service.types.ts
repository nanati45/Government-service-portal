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

export interface FieldOptionRequest {
  label: string;
  value?: string;
  displayOrder?: number;
}

export interface FieldOptionResponse {
  id: number;
  label: string;
  value?: string;
  displayOrder?: number;
}

export type GovernmentServiceOption = FieldOptionResponse;

export interface ServiceFieldRequest {
  fieldName: string;
  fieldType: ServiceFieldType | string;
  required: boolean;
  fieldKey?: string;
  label?: string;
  helpText?: string | null;
  validationConfig?: string | null;
  options: FieldOptionRequest[];
  displayOrder?: number;
}

export interface ServiceFieldResponse {
  id: number;
  fieldName: string;
  fieldType: ServiceFieldType | string;
  required: boolean;
  fieldKey?: string;
  label?: string;
  helpText?: string | null;
  validationConfig?: string | null;
  options: FieldOptionResponse[];
  displayOrder?: number;
}

export type GovernmentServiceField = ServiceFieldResponse;

export interface FormStepRequest {
  title?: string;
  description?: string | null;
  displayOrder?: number;
  fields: ServiceFieldRequest[];
}

export interface FormStepResponse {
  id: number;
  title?: string;
  description?: string | null;
  displayOrder?: number;
  fields: ServiceFieldResponse[];
}

export type GovernmentServiceStep = FormStepResponse;

export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  steps: FormStepRequest[];
  applicationFields: ServiceFieldRequest[];
}

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  status: "ACTIVE" | "INACTIVE" | string;
  versionId: number | null;
  versionNumber: number;
  versionStatus: string;
  steps: FormStepResponse[];
  applicationFields: ServiceFieldResponse[];
}
