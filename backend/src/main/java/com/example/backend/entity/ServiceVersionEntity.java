package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "service_versions",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_service_version_number",
        columnNames = {"service_id", "version_number"}
    )
)
public class ServiceVersionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_id", nullable = false)
    private GovernmentServiceEntity service;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceVersionStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime publishedAt;

    @OneToMany(
        mappedBy = "serviceVersion",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("displayOrder ASC")
    private List<FormStepEntity> steps = new ArrayList<>();

    protected ServiceVersionEntity() {
    }

    public ServiceVersionEntity(
            GovernmentServiceEntity service,
            Integer versionNumber,
            ServiceVersionStatus status) {
        this.service = service;
        this.versionNumber = versionNumber;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (status == ServiceVersionStatus.PUBLISHED) {
            publishedAt = createdAt;
        }
    }

    public void addStep(FormStepEntity step) {
        steps.add(step);
        step.setServiceVersion(this);
    }

    public Long getId() {
        return id;
    }

    public GovernmentServiceEntity getService() {
        return service;
    }

    public void setService(GovernmentServiceEntity service) {
        this.service = service;
    }

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public ServiceVersionStatus getStatus() {
        return status;
    }

    public void setStatus(ServiceVersionStatus status) {
        this.status = status;

        if (status == ServiceVersionStatus.PUBLISHED && publishedAt == null) {
            publishedAt = LocalDateTime.now();
        }
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public List<FormStepEntity> getSteps() {
        return steps;
    }
}