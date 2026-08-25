package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ApplicationRequest(
        @NotNull Long serviceId,
        @NotBlank @Size(min = 3, max = 100) String fullName,
        @NotNull LocalDate dateOfBirth,
        @NotBlank String gender,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9-]{5,30}$", message = "National ID must contain 5-30 letters, numbers, or hyphens") String nationalId,
        @NotBlank @Pattern(regexp = "^[0-9+() -]{7,20}$", message = "Phone number is invalid") String phone,
        @NotBlank @Size(max = 1000) String address,
        @NotBlank String documentUrls,
        String message) {
}
