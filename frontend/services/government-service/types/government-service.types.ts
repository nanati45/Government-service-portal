export interface GovernmentServiceOption {
  id: number;
  label: string;
  value?: string | number;
}

export interface GovernmentServiceField {
  id: number;
  fieldName: string;
  fieldType: string;
  required: boolean;
  fieldKey?: string;
  label?: string;
  helpText?: string | null;
  validationConfig?: Record<string, unknown> | null;
  options?: GovernmentServiceOption[];
  displayOrder?: number;
}

export interface GovernmentServiceStep {
  id: number;
  title?: string;
  description?: string | null;
  displayOrder?: number;
  fields: GovernmentServiceField[];
}

export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string[];
  processingTime: string;
  steps: Array<Omit<GovernmentServiceStep, 'id' | 'fields'> & { fields: Array<Omit<GovernmentServiceField, 'id' | 'options'> & { options?: Array<Omit<GovernmentServiceOption, 'id'>> }> }>;
  applicationFields: Array<Omit<GovernmentServiceField, 'id' | 'options'> & { options?: Array<Omit<GovernmentServiceOption, 'id'>> }>;
}

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string[];
  processingTime: string;
  status: "ACTIVE" | "INACTIVE" | string;
  versionId: number | null;
  versionNumber: number;
  versionStatus: string;
  steps: GovernmentServiceStep[];
  applicationFields: GovernmentServiceField[];
}