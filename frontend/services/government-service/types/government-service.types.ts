export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
}

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  status: "ACTIVE" | "INACTIVE";
}


