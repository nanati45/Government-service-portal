package com.example.backend.service;

import com.example.backend.dto.ApplicationRequest;
import com.example.backend.entity.Application;
import com.example.backend.entity.ApplicationStatus;
import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.repository.ApplicationRepository;
import com.example.backend.repository.GovernmentServiceRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.EnumSet;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final GovernmentServiceRepository serviceRepository;
    private final UserService userService;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            GovernmentServiceRepository serviceRepository,
            UserService userService) {
        this.applicationRepository = applicationRepository;
        this.serviceRepository = serviceRepository;
        this.userService = userService;
    }

    @Transactional
    public Application submit(ApplicationRequest request) {

        var user = userService.getCurrentUser();

        GovernmentServiceEntity service = serviceRepository
                .findById(request.serviceId())
                .orElseThrow(() -> new RuntimeException("Government service not found"));

        if (service.getStatus().name().equals("INACTIVE")) {
            throw new RuntimeException(
                    "This government service is not accepting applications");
        }

        if (request.formData() == null || request.formData().isEmpty()) {
            throw new IllegalArgumentException(
                    "Application form data cannot be empty");
        }

        if (applicationRepository.existsByUserIdAndServiceIdAndStatusIn(
                user.getId(),
                service.getId(),
                EnumSet.of(ApplicationStatus.PENDING, ApplicationStatus.UNDER_REVIEW))) {
            throw new IllegalStateException(
                    "You already have an active application for this service");
        }

        Application application = new Application(
                user,
                service,
                request.formData(),
                request.message());

        return applicationRepository.save(application);
    }

    public List<Application> getMine() {

        return applicationRepository.findByUserIdOrderByCreatedAtDesc(
                userService.getCurrentUser().getId());
    }

    public Application getMineById(Long id) {

        return applicationRepository
                .findByIdAndUserId(
                        id,
                        userService.getCurrentUser().getId())
                .orElseThrow(() -> new RuntimeException("Application not found"));
    }

    public List<Application> getAll() {

        return applicationRepository.findAllByOrderByCreatedAtDesc();
    }

    public Application getById(Long id) {

        return applicationRepository
                .findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));
    }

    @Transactional
    public Application updateStatus(
            Long id,
            ApplicationStatus status) {

        Application application = applicationRepository
                .findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(status);

        return applicationRepository.save(application);
    }
}