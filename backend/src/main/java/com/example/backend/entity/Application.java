package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.*;

@Entity
@Table(name = "applications")
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_id", nullable = false)
    private GovernmentServiceEntity service;

    @Column(nullable = false, unique = true)
    private String referenceNumber;

    @ElementCollection
    @CollectionTable(name = "application_form_data", joinColumns = @JoinColumn(name = "application_id"))
    @MapKeyColumn(name = "field_name")
    @Column(name = "field_value", length = 5000)
    private Map<String, String> formData = new HashMap<>();

    @Column(length = 2000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<ApplicationDocument> documents = new ArrayList<>();

    protected Application() {
    }

    public Application(
            User user,
            GovernmentServiceEntity service,
            Map<String, Object> formData,
            String message) {
        this.user = user;
        this.service = service;

        this.referenceNumber = "APP-" +
                UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase();

        if (formData != null) {
            formData.forEach((key, value) -> {
                if (value != null) {
                    this.formData.put(key, String.valueOf(value));
                }
            });
        }

        this.message = message;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        if (referenceNumber == null) {
            referenceNumber = "APP-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();
        }

        submittedAt = now;
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // ✅ DOCUMENT MANAGEMENT METHODS
    public void addDocument(ApplicationDocument document) {
        if (documents == null) {
            documents = new ArrayList<>();
        }
        documents.add(document);
        document.setApplication(this);
    }

    public void removeDocument(ApplicationDocument document) {
        if (documents != null) {
            documents.remove(document);
            document.setApplication(null);
        }
    }

    // ✅ GETTERS & SETTERS FOR DOCUMENTS
    public List<ApplicationDocument> getDocuments() {
        return documents;
    }

    public void setDocuments(List<ApplicationDocument> documents) {
        this.documents = documents;
    }

    // ✅ STANDARD GETTERS & SETTERS
    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public GovernmentServiceEntity getService() {
        return service;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public Map<String, String> getFormData() {
        return formData;
    }

    public void setFormData(Map<String, String> formData) {
        this.formData.clear();

        if (formData != null) {
            this.formData.putAll(formData);
        }
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}