package com.example.backend.service;

import com.example.backend.dto.ApplicationRequest;
import com.example.backend.entity.Application;
import com.example.backend.entity.ApplicationDocument;
import com.example.backend.entity.ApplicationStatus;
import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.repository.ApplicationDocumentRepository;
import com.example.backend.repository.ApplicationRepository;
import com.example.backend.repository.GovernmentServiceRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ApplicationService {

        private static final Logger log = LoggerFactory.getLogger(ApplicationService.class);

        private final ApplicationRepository applicationRepository;
        private final GovernmentServiceRepository serviceRepository;
        private final ApplicationDocumentRepository applicationDocumentRepository;
        private final UserService userService;
        private final CloudinaryService cloudinaryService;

        public ApplicationService(
                        ApplicationRepository applicationRepository,
                        GovernmentServiceRepository serviceRepository,
                        ApplicationDocumentRepository applicationDocumentRepository,
                        UserService userService,
                        CloudinaryService cloudinaryService) {

                this.applicationRepository = applicationRepository;
                this.serviceRepository = serviceRepository;
                this.applicationDocumentRepository = applicationDocumentRepository;
                this.userService = userService;
                this.cloudinaryService = cloudinaryService;
        }

        @Transactional
        public Application submit(
                        ApplicationRequest request,
                        List<MultipartFile> documents) throws IOException {

                log.info("Submitting new application for service: {}", request.serviceId());

                var user = userService.getCurrentUser();

                log.info("User submitting application: {}", user.getEmail());

                GovernmentServiceEntity service = serviceRepository
                                .findById(request.serviceId())
                                .orElseThrow(() -> new RuntimeException("Government service not found"));

                log.info("Service found: {}", service.getName());

                if ("INACTIVE".equals(service.getStatus().name())) {
                        throw new IllegalStateException(
                                        "This government service is not accepting applications");
                }

                if (request.formData() == null || request.formData().isEmpty()) {
                        throw new IllegalArgumentException(
                                        "Application form data cannot be empty");
                }

                List<ApplicationStatus> activeStatuses = List.of(
                                ApplicationStatus.PENDING,
                                ApplicationStatus.UNDER_REVIEW,
                                ApplicationStatus.APPROVED,
                                ApplicationStatus.COMPLETED);

                boolean hasActiveApplication = applicationRepository.existsByUserIdAndServiceIdAndStatusIn(
                                user.getId(),
                                service.getId(),
                                activeStatuses);

                if (hasActiveApplication) {
                        log.warn(
                                        "User {} already has an active application for service {}",
                                        user.getId(),
                                        service.getId());

                        throw new IllegalStateException(
                                        "You already have an active application for this service");
                }

                Application application = new Application(
                                user,
                                service,
                                request.formData(),
                                request.message());

                Application savedApplication = applicationRepository.save(application);

                log.info(
                                "Application saved. ID: {}, Reference: {}",
                                savedApplication.getId(),
                                savedApplication.getReferenceNumber());

                uploadDocuments(savedApplication, documents);

                log.info(
                                "Application submitted successfully: {}",
                                savedApplication.getReferenceNumber());

                return savedApplication;
        }

        @Transactional(readOnly = true)
        public List<Application> getMine() {

                Long userId = userService.getCurrentUser().getId();

                log.info("Fetching applications for user: {}", userId);

                return applicationRepository.findByUserIdWithDocuments(userId);
        }

        @Transactional(readOnly = true)
        public Application getMineById(Long id) {

                Long userId = userService.getCurrentUser().getId();

                log.info(
                                "Fetching application {} for user {}",
                                id,
                                userId);

                return applicationRepository
                                .findByIdAndUserIdWithDocuments(id, userId)
                                .orElseThrow(() -> new RuntimeException("Application not found"));
        }

        @Transactional
        public Application cancelApplication(Long id) {

                Long userId = userService.getCurrentUser().getId();

                log.info(
                                "Cancelling application {} for user {}",
                                id,
                                userId);

                Application application = applicationRepository
                                .findByIdAndUserId(id, userId)
                                .orElseThrow(() -> new RuntimeException("Application not found"));

                if (application.getStatus() != ApplicationStatus.PENDING) {
                        throw new IllegalStateException(
                                        "Only pending applications can be cancelled");
                }

                application.setStatus(ApplicationStatus.CANCELLED);

                Application updated = applicationRepository.save(application);

                log.info(
                                "Application {} cancelled successfully",
                                id);

                return updated;
        }

        @Transactional
        public Application updateApplication(
                        Long id,
                        ApplicationRequest request) {

                Long userId = userService.getCurrentUser().getId();

                log.info(
                                "Updating application {} for user {}",
                                id,
                                userId);

                Application application = applicationRepository
                                .findByIdAndUserId(id, userId)
                                .orElseThrow(() -> new RuntimeException("Application not found"));

                validatePendingApplication(application);

                if (request.formData() != null && !request.formData().isEmpty()) {
                        application.setFormData(
                                        convertToMap(request.formData()));
                }

                if (request.message() != null) {
                        application.setMessage(request.message());
                }

                Application updated = applicationRepository.save(application);

                log.info(
                                "Application {} updated successfully",
                                id);

                return updated;
        }

        @Transactional
        public Application updateApplication(
                        Long id,
                        ApplicationRequest request,
                        List<MultipartFile> files) throws IOException {

                Long userId = userService.getCurrentUser().getId();

                log.info(
                                "Updating application {} with files for user {}",
                                id,
                                userId);

                Application application = applicationRepository
                                .findByIdAndUserId(id, userId)
                                .orElseThrow(() -> new RuntimeException("Application not found"));

                validatePendingApplication(application);

                if (request.formData() != null && !request.formData().isEmpty()) {
                        application.setFormData(
                                        convertToMap(request.formData()));
                }

                if (request.message() != null) {
                        application.setMessage(request.message());
                }

                if (files != null && !files.isEmpty()) {

                        applicationDocumentRepository
                                        .deleteByApplicationId(application.getId());

                        log.info(
                                        "Removed existing documents for application {}",
                                        id);

                        uploadDocuments(application, files);
                }

                Application updated = applicationRepository.save(application);

                log.info(
                                "Application {} updated with files successfully",
                                id);

                return updated;
        }

        @Transactional(readOnly = true)
        public List<Application> getAll() {

                log.info("Fetching all applications (Admin)");

                return applicationRepository.findAllWithDocuments();
        }

        @Transactional(readOnly = true)
        public Application getById(Long id) {

                log.info(
                                "Fetching application {} (Admin)",
                                id);

                return applicationRepository
                                .findByIdWithDocuments(id)
                                .orElseThrow(() -> new RuntimeException("Application not found"));
        }

        @Transactional
        public Application updateStatus(
                        Long id,
                        ApplicationStatus status) {

                log.info(
                                "Updating application {} status to {}",
                                id,
                                status);

                Application application = applicationRepository
                                .findById(id)
                                .orElseThrow(() -> new RuntimeException("Application not found"));

                application.setStatus(status);

                Application updated = applicationRepository.save(application);

                log.info(
                                "Application {} status updated to {}",
                                id,
                                status);

                return updated;
        }

        /**
         * THIS METHOD NOW UPLOADS TO CLOUDINARY AND SAVES THE REAL URL!
         */
        private void uploadDocuments(
                        Application application,
                        List<MultipartFile> documents) throws IOException {

                if (documents == null || documents.isEmpty()) {
                        return;
                }

                log.info("Processing {} documents for application {}", documents.size(), application.getId());

                for (MultipartFile file : documents) {

                        if (file == null || file.isEmpty()) {
                                log.warn("Skipping empty file");
                                continue;
                        }

                        try {
                                log.info("Uploading file: {}", file.getOriginalFilename());

                                CloudinaryService.DocumentUploadResult result = cloudinaryService.uploadDocument(file);

                                log.info("File uploaded successfully: {}", result.fileUrl());

                                ApplicationDocument document = new ApplicationDocument();
                                document.setApplication(application);
                                document.setFileName(result.fileName());
                                document.setFileUrl(result.fileUrl()); // <--- REAL CLOUDINARY URL
                                document.setContentType(result.fileType());
                                document.setPublicId(result.publicId());
                                document.setFileSize(file.getSize());

                                application.addDocument(document);
                                applicationDocumentRepository.save(document);

                                log.info("Document saved with ID: {}", document.getId());

                        } catch (Exception e) {
                                log.error("Error uploading document: {}", e.getMessage(), e);
                                throw new RuntimeException("Failed to upload document: " + e.getMessage(), e);
                        }
                }
        }

        private void validatePendingApplication(
                        Application application) {

                if (application.getStatus() != ApplicationStatus.PENDING) {
                        throw new IllegalStateException(
                                        "Only pending applications can be updated");
                }
        }

        private Map<String, String> convertToMap(
                        Map<String, ?> source) {

                Map<String, String> result = new HashMap<>();

                if (source == null) {
                        return result;
                }

                source.forEach((key, value) -> {

                        if (value != null) {

                                if (value instanceof Map) {
                                        result.put(key, value.toString());
                                } else {
                                        result.put(key, String.valueOf(value));
                                }
                        }
                });

                return result;
        }
}