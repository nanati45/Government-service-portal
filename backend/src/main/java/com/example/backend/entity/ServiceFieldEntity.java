package com.example.backend.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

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

    // REPLACED String options WITH OneToMany List<FieldOptionEntity>
    @OneToMany(
        mappedBy = "field",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<FieldOptionEntity> options = new ArrayList<>();

    @Column(nullable = false)
    private Integer displayOrder;

    @Column(nullable = false)
    private String fieldKey;

    @Column(nullable = false)
    private String label;

    @Column(length = 2000)
    private String helpText;

    @Column(columnDefinition = "TEXT")
    private String validationConfig;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "step_id", nullable = false)
    private FormStepEntity step;

    protected ServiceFieldEntity() {
        // Required by JPA
    }

    public ServiceFieldEntity(
            String fieldName,
            ServiceFieldType fieldType,
            boolean required,
            Integer displayOrder) {
        this.fieldName = fieldName;
        this.fieldType = fieldType;
        this.required = required;
        this.displayOrder = displayOrder;
    }

    // ===== Relationship Helper Methods =====
    public void addOption(FieldOptionEntity option) {
        options.add(option);
        option.setField(this);
    }

    public void removeOption(FieldOptionEntity option) {
        options.remove(option);
        option.setField(null);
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

    public List<FieldOptionEntity> getOptions() {
        return options;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public String getFieldKey() {
        return fieldKey;
    }

    public String getLabel() {
        return label;
    }

    public String getHelpText() {
        return helpText;
    }

    public String getValidationConfig() {
        return validationConfig;
    }

    public FormStepEntity getStep() {
        return step;
    }

    // ===== Setters =====
    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }

    public void setFieldType(ServiceFieldType fieldType) {
        this.fieldType = fieldType;
    }

    public void setRequired(boolean required) {
        this.required = required;
    }

    public void setOptions(List<FieldOptionEntity> options) {
        this.options.clear();
        if (options != null) {
            for (FieldOptionEntity option : options) {
                addOption(option);
            }
        }
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }

    public void setFieldKey(String fieldKey) {
        this.fieldKey = fieldKey;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public void setHelpText(String helpText) {
        this.helpText = helpText;
    }

    public void setValidationConfig(String validationConfig) {
        this.validationConfig = validationConfig;
    }

    public void setStep(FormStepEntity step) {
        this.step = step;
    }

    // ===== toString for debugging =====
    @Override
    public String toString() {
        return "ServiceFieldEntity{" +
                "id=" + id +
                ", fieldName='" + fieldName + '\'' +
                ", fieldType=" + fieldType +
                ", required=" + required +
                ", displayOrder=" + displayOrder +
                '}';
    }
}