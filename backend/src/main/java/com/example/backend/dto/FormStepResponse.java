package com.example.backend.dto;

import java.util.List;

public record FormStepResponse(
        Long id,
        String title,
        String description,
        Integer displayOrder,
        List<ServiceFieldResponseDTO> fields) {
}