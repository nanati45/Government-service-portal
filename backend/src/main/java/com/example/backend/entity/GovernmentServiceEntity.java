package com.example.backend.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "government_services")
public class GovernmentServiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, length = 2000)
    private String requiredDocuments;

    @Column(nullable = false)
    private String processingTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GovernmentServiceStatus status;

    @OneToMany(
    mappedBy = "service",
    cascade = CascadeType.ALL,
    orphanRemoval = true
)
    @OrderBy("versionNumber DESC")
    private List<ServiceVersionEntity> versions = new ArrayList<>();

    public void addVersion(ServiceVersionEntity version) {
        versions.add(version);
        version.setService(this);
    }
    protected GovernmentServiceEntity() {
    }

    public GovernmentServiceEntity(
            String name,
            String description,
            String requiredDocuments,
            String processingTime,
            GovernmentServiceStatus status) {
        this.name = name;
        this.description = description;
        this.requiredDocuments = requiredDocuments;
        this.processingTime = processingTime;
        this.status = status;
    }

    // ===== Getters =====
    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getRequiredDocuments() {
        return requiredDocuments;
    }

    public String getProcessingTime() {
        return processingTime;
    }

    public GovernmentServiceStatus getStatus() {
        return status;
    }

    public List<ServiceVersionEntity> getVersions() {
        return versions;
    }

    // ===== Setters =====
    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setRequiredDocuments(String requiredDocuments) {
        this.requiredDocuments = requiredDocuments;
    }

    public void setProcessingTime(String processingTime) {
        this.processingTime = processingTime;
    }

    public void setStatus(GovernmentServiceStatus status) {
        this.status = status;
    }

    public void setVersions(List<ServiceVersionEntity> versions) {
        this.versions.clear();

        if (versions != null) {
            for (ServiceVersionEntity version : versions) {
                addVersion(version);
            }
        }
    }

    public ServiceVersionEntity getLatestVersion() {
        return versions.isEmpty() ? null : versions.get(0);
    }

    // ===== toString for debugging =====
    @Override
    public String toString() {
        return "GovernmentServiceEntity{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", description='" + description + '\'' +
                ", processingTime='" + processingTime + '\'' +
                ", status=" + status +
                ", versionsCount=" + versions.size() +
                '}';
    }
}