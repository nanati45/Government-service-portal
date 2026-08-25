package com.example.backend.entity;

import jakarta.persistence.*;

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

    protected GovernmentServiceEntity() {
        // required by JPA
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

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getRequiredDocuments() {
        return requiredDocuments;
    }

    public void setRequiredDocuments(String requiredDocuments) {
        this.requiredDocuments = requiredDocuments;
    }

    public String getProcessingTime() {
        return processingTime;
    }

    public void setProcessingTime(String processingTime) {
        this.processingTime = processingTime;
    }

    public GovernmentServiceStatus getStatus() {
        return status;
    }

    public void setStatus(GovernmentServiceStatus status) {
        this.status = status;
    }
}