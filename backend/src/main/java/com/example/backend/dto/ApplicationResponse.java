package com.example.backend.dto;

import com.example.backend.entity.Application;

import java.util.Map;

public record ApplicationResponse(

        Long id,

        Long serviceId,

        String serviceName,

        Long applicantId,

        String applicantEmail,

        String referenceNumber,

        Map<String, String> formData,

        String message,

        String status,

        String submittedAt,

        String createdAt,

        String updatedAt

) {

    public ApplicationResponse(Application application) {

        this(
                application.getId(),

                application.getService().getId(),

                application.getService().getName(),

                application.getUser().getId(),

                application.getUser().getEmail(),

                application.getReferenceNumber(),

                application.getFormData(),

                application.getMessage(),

                application.getStatus() != null
                        ? application.getStatus().name()
                        : null,

                application.getSubmittedAt() != null
                        ? application.getSubmittedAt().toString()
                        : null,

                application.getCreatedAt() != null
                        ? application.getCreatedAt().toString()
                        : null,

                application.getUpdatedAt() != null
                        ? application.getUpdatedAt().toString()
                        : null);
    }
}