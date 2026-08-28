package com.example.backend.dto;

import com.example.backend.entity.ServiceFieldType;

public class ServiceFieldRequestDTO {

    private String fieldName;

    private ServiceFieldType fieldType;

    private boolean required;

    private String options;

    private Integer displayOrder;

    public ServiceFieldRequestDTO() {
    }

    public ServiceFieldRequestDTO(
            String fieldName,
            ServiceFieldType fieldType,
            boolean required,
            String options,
            Integer displayOrder) {
        this.fieldName = fieldName;
        this.fieldType = fieldType;
        this.required = required;
        this.options = options;
        this.displayOrder = displayOrder;
    }

    public String getFieldName() {
        return fieldName;
    }

    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public ServiceFieldType getFieldType() {
        return fieldType;
    }

    public void setFieldType(ServiceFieldType fieldType) {
        this.fieldType = fieldType;
    }

    public boolean isRequired() {
        return required;
    }

    public void setRequired(boolean required) {
        this.required = required;
    }

    public String getOptions() {
        return options;
    }

    public void setOptions(String options) {
        this.options = options;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}