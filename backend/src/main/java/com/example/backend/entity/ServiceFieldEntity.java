package com.example.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "service_fields")
public class ServiceFieldEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fieldName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceFieldType fieldType;

    @Column(nullable = false)
    private boolean required;

    @Column(length = 2000)
    private String options;

    @Column(nullable = false)
    private Integer displayOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "government_service_id", nullable = false)
    private GovernmentServiceEntity governmentService;

    protected ServiceFieldEntity() {
        // Required by JPA
    }

    public ServiceFieldEntity(
            String fieldName,
            ServiceFieldType fieldType, // ✅ CORRECT parameter type
            boolean required,
            String options,
            Integer displayOrder) {
        this.fieldName = fieldName;
        this.fieldType = fieldType;
        this.required = required;
        this.options = options;
        this.displayOrder = displayOrder;
    }

    // ===== Getters =====
    public Long getId() {
        return id;
    }

    public String getFieldName() {
        return fieldName;
    }

    public ServiceFieldType getFieldType() { // ✅ Returns ServiceFieldType enum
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

    public GovernmentServiceEntity getGovernmentService() {
        return governmentService;
    }

    // ===== Setters =====
    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public void setFieldType(ServiceFieldType fieldType) { // ✅ Correct parameter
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

    public void setGovernmentService(GovernmentServiceEntity governmentService) {
        this.governmentService = governmentService;
    }

    // ===== toString for debugging =====
    @Override
    public String toString() {
        return "ServiceFieldEntity{" +
                "id=" + id +
                ", fieldName='" + fieldName + '\'' +
                ", fieldType=" + fieldType +
                ", required=" + required +
                ", options='" + options + '\'' +
                ", displayOrder=" + displayOrder +
                '}';
    }
}