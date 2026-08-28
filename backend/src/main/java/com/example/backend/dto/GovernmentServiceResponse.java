package com.example.backend.dto;

import com.example.backend.entity.GovernmentServiceStatus;

import java.util.List;
import com.example.backend.entity.ServiceVersionStatus;

public class GovernmentServiceResponse {

    private Long id;

    private String name;

    private String description;

    private String requiredDocuments;

    private String processingTime;

    private GovernmentServiceStatus status;

    private Long versionId;
    private Integer versionNumber;
    private ServiceVersionStatus versionStatus;
    private List<FormStepResponse> steps;

    private List<ServiceFieldResponseDTO> applicationFields;

    public GovernmentServiceResponse(
            Long id,
            String name,
            String description,
            String requiredDocuments,
            String processingTime,
            GovernmentServiceStatus status,
            Long versionId,
            Integer versionNumber,
            ServiceVersionStatus versionStatus,
            List<FormStepResponse> steps,
            List<ServiceFieldResponseDTO> applicationFields) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.requiredDocuments = requiredDocuments;
        this.processingTime = processingTime;
        this.status = status;
        this.versionId = versionId;
        this.versionNumber = versionNumber;
        this.versionStatus = versionStatus;
        this.steps = steps;
        this.applicationFields = applicationFields;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getRequiredDocuments() {
        return requiredDocuments;
    }

    public void setRequiredDocuments(String requiredDocuments) {
        this.requiredDocuments = requiredDocuments;
    }

    public String getProcessingTime() {
        return processingTime;
    }

    public void setProcessingTime(String processingTime) {
        this.processingTime = processingTime;
    }

    public GovernmentServiceStatus getStatus() {
        return status;
    }

    public void setStatus(GovernmentServiceStatus status) {
        this.status = status;
    }

    public Long getVersionId() { return versionId; }
    public Integer getVersionNumber() { return versionNumber; }
    public ServiceVersionStatus getVersionStatus() { return versionStatus; }
    public List<FormStepResponse> getSteps() { return steps; }

    public List<ServiceFieldResponseDTO> getApplicationFields() {
        return applicationFields;
    }

    public void setApplicationFields(List<ServiceFieldResponseDTO> applicationFields) {
        this.applicationFields = applicationFields;
    }
}