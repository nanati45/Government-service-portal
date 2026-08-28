package com.example.backend.dto;

import java.util.List;

public record FormStepRequest(
        String title,
        String description,
        Integer displayOrder,
        List<ServiceFieldRequestDTO> fields
) {
}