package com.example.backend.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record ApplicationRequest(

                @NotNull Long serviceId,

                @NotNull Map<String, Object> formData,

                String message

) {
}