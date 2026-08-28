package com.example.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "field_options")
public class FieldOptionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "field_id", nullable = false)
    private ServiceFieldEntity field;

    @Column(nullable = false)
    private String label;

    @Column(nullable = false)
    private String value;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    protected FieldOptionEntity() {
    }

    public FieldOptionEntity(
            String label,
            String value,
            Integer displayOrder) {
        this.label = label;
        this.value = value;
        this.displayOrder = displayOrder;
    }

    public void setField(ServiceFieldEntity field) {
        this.field = field;
    }

    public Long getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public String getValue() {
        return value;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }
}