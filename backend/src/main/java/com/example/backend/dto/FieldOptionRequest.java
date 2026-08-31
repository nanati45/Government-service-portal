package com.example.backend.dto;

public record FieldOptionRequest(
        String label,
        String value,
        Integer displayOrder
) {
}