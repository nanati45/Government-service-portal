package com.example.backend.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "form_steps")
public class FormStepEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_version_id", nullable = false)
    private ServiceVersionEntity serviceVersion;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    @OneToMany(
        mappedBy = "step",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<ServiceFieldEntity> fields = new ArrayList<>();

    protected FormStepEntity() {
    }

    public FormStepEntity(
            String title,
            String description,
            Integer displayOrder) {
        this.title = title;
        this.description = description;
        this.displayOrder = displayOrder;
    }

    public void setServiceVersion(ServiceVersionEntity serviceVersion) {
        this.serviceVersion = serviceVersion;
    }

    public void addField(ServiceFieldEntity field) {
        fields.add(field);
        field.setStep(this);
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public List<ServiceFieldEntity> getFields() {
        return fields;
    }
}