package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class GovernmentServiceRequest {

    @NotBlank(message = "Name is required.")
    private String name;

    @NotBlank(message = "Description is required.")
    private String description;

    @NotBlank(message = "Required documents field cannot be blank.")
    private String requiredDocuments;

    @NotNull(message = "Processing time is required.")
    private String processingTime;

    private List<ServiceFieldRequestDTO> applicationFields;
    private List<FormStepRequest> steps;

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

    public List<ServiceFieldRequestDTO> getApplicationFields() {
        return applicationFields;
    }

    public void setApplicationFields(List<ServiceFieldRequestDTO> applicationFields) {
        this.applicationFields = applicationFields;
    }

    public List<FormStepRequest> getSteps() {
        return steps;
    }

    public void setSteps(List<FormStepRequest> steps) {
        this.steps = steps;
    }
}