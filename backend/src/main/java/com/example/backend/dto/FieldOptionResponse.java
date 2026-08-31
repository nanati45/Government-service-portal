package com.example.backend.dto;

public record FieldOptionResponse(
        Long id,
        String label,
        String value,
        Integer displayOrder) {
}