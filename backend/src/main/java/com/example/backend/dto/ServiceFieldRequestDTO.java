package com.example.backend.dto;

import java.util.List;

import com.example.backend.entity.ServiceFieldType;

public class ServiceFieldRequestDTO {

    private String fieldName;

    private ServiceFieldType fieldType;

    private boolean required;

    private Integer displayOrder;

    private String fieldKey;
    private String label;

    private String helpText;

    private String validationConfig;

    private List<FieldOptionRequest> options;

    public ServiceFieldRequestDTO() {
    }

    public ServiceFieldRequestDTO(
            String fieldName,
            ServiceFieldType fieldType,
            boolean required,
            List<FieldOptionRequest> options,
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

    public List<FieldOptionRequest> getOptions() {
        return options;
    }

    public void setOptions(List<FieldOptionRequest> options) {
        this.options = options;
    }

    public String getFieldKey() { return fieldKey; }
    public void setFieldKey(String fieldKey) { this.fieldKey = fieldKey; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getHelpText() { return helpText; }
    public void setHelpText(String helpText) { this.helpText = helpText; }
    public String getValidationConfig() { return validationConfig; }
    public void setValidationConfig(String validationConfig) { this.validationConfig = validationConfig; }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}