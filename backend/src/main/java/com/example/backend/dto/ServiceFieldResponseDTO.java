package com.example.backend.dto;

import com.example.backend.entity.ServiceFieldEntity;
import com.example.backend.entity.ServiceFieldType;

public class ServiceFieldResponseDTO {

    private Long id;
    private String fieldName;
    private ServiceFieldType fieldType;
    private boolean required;
    private String options;
    private Integer displayOrder;

    public ServiceFieldResponseDTO() {
    }

    public ServiceFieldResponseDTO(
            Long id,
            String fieldName,
            ServiceFieldType fieldType,
            boolean required,
            String options,
            Integer displayOrder) {
        this.id = id;
        this.fieldName = fieldName;
        this.fieldType = fieldType;
        this.required = required;
        this.options = options;
        this.displayOrder = displayOrder;
    }

    // ===== CONSTRUCTOR FROM ENTITY =====
    public ServiceFieldResponseDTO(ServiceFieldEntity entity) {
        this.id = entity.getId();
        this.fieldName = entity.getFieldName();
        this.fieldType = entity.getFieldType();
        this.required = entity.isRequired();
        this.options = entity.getOptions();
        this.displayOrder = entity.getDisplayOrder();
    }

    // ===== Getters =====
    public Long getId() {
        return id;
    }

    public String getFieldName() {
        return fieldName;
    }

    public ServiceFieldType getFieldType() {
        return fieldType;
    }

    public boolean isRequired() {
        return required;
    }

    public String getOptions() {
        return options;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    // ===== Setters =====
    public void setId(Long id) {
        this.id = id;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public void setFieldType(ServiceFieldType fieldType) {
        this.fieldType = fieldType;
    }

    public void setRequired(boolean required) {
        this.required = required;
    }

    public void setOptions(String options) {
        this.options = options;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}