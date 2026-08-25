package com.example.backend.dto;

import com.example.backend.entity.Application;

public record ApplicationResponse(
        Long id,
        Long serviceId,
        String serviceName,
        Long applicantId,
        String applicantEmail,
        String referenceNumber,
        String fullName,
        String dateOfBirth,
        String gender,
        String nationalId,
        String phone,
        String address,
        String documentUrls,
        String message,
        String status,
        String submittedAt,
        String createdAt,
        String updatedAt) {

    public ApplicationResponse(Application application) {
        this(
                application.getId(),
                application.getService().getId(),
                application.getService().getName(),
                application.getUser().getId(),
                application.getUser().getEmail(),
                application.getReferenceNumber(),
                application.getFullName(),
                application.getDateOfBirth().toString(),
                application.getGender(),
                application.getNationalId(),
                application.getPhone(),
                application.getAddress(),
                application.getDocumentUrls(),
                application.getMessage(),
                application.getStatus().name(),
                application.getSubmittedAt().toString(),
                application.getCreatedAt().toString(),
                application.getUpdatedAt().toString());
    }
}
