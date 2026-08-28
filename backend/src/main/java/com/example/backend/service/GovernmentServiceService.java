package com.example.backend.service;

import com.example.backend.dto.FormStepRequest;
import com.example.backend.dto.FormStepResponse;
import com.example.backend.dto.GovernmentServiceRequest;
import com.example.backend.dto.GovernmentServiceResponse;
import com.example.backend.dto.ServiceFieldRequestDTO;
import com.example.backend.dto.ServiceFieldResponseDTO;
import com.example.backend.entity.FieldOptionEntity;
import com.example.backend.entity.FormStepEntity;
import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.entity.GovernmentServiceStatus;
import com.example.backend.entity.ServiceFieldEntity;
import com.example.backend.entity.ServiceVersionEntity;
import com.example.backend.entity.ServiceVersionStatus;
import com.example.backend.exception.DuplicateServiceException;
import com.example.backend.exception.InvalidStateException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.repository.GovernmentServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.HashSet;
import java.util.Set;

@Service
public class GovernmentServiceService {

    private final GovernmentServiceRepository governmentServiceRepository;
    private final com.example.backend.repository.ServiceVersionRepository versionRepository;

    public GovernmentServiceService(
            GovernmentServiceRepository governmentServiceRepository,
            com.example.backend.repository.ServiceVersionRepository versionRepository) {
        this.governmentServiceRepository = governmentServiceRepository;
        this.versionRepository = versionRepository;
    }

    // =========================
    // CREATE SERVICE
    // =========================

    @Transactional
    public GovernmentServiceResponse createService(
            GovernmentServiceRequest request) {

        governmentServiceRepository.findByNameIgnoreCase(request.getName())
                .ifPresent(existing -> {
                    throw new DuplicateServiceException(
                            "A service named '" + request.getName() + "' already exists.");
                });

        GovernmentServiceEntity service = new GovernmentServiceEntity(
                request.getName(),
                request.getDescription(),
                request.getRequiredDocuments(),
                request.getProcessingTime(),
                GovernmentServiceStatus.ACTIVE);

        ServiceVersionEntity version = buildVersion(service, 1,
                ServiceVersionStatus.PUBLISHED, request.getSteps(), request.getApplicationFields());
        service.addVersion(version);

        return convertToResponse(
                governmentServiceRepository.save(service));
    }

    // =========================
    // GET ALL SERVICES
    // =========================

    @Transactional(readOnly = true)
    public List<GovernmentServiceResponse> getAllServices() {

        return governmentServiceRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // =========================
    // GET ACTIVE SERVICES
    // =========================

    @Transactional(readOnly = true)
    public List<GovernmentServiceResponse> getActiveServices() {

        return governmentServiceRepository
                .findByStatus(GovernmentServiceStatus.ACTIVE)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // =========================
    // GET INACTIVE SERVICES
    // =========================

    @Transactional(readOnly = true)
    public List<GovernmentServiceResponse> getInactiveServices() {

        return governmentServiceRepository
                .findByStatus(GovernmentServiceStatus.INACTIVE)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // =========================
    // GET SERVICE BY ID
    // =========================

    @Transactional(readOnly = true)
    public GovernmentServiceResponse getServiceById(Long id) {

        return convertToResponse(findEntityOrThrow(id));
    }

    // =========================
    // UPDATE SERVICE
    // =========================

    @Transactional
    public GovernmentServiceResponse updateService(
            Long id,
            GovernmentServiceRequest request) {

        GovernmentServiceEntity service = findEntityOrThrow(id);

        governmentServiceRepository.findByNameIgnoreCase(request.getName())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(existing -> {
                    throw new DuplicateServiceException(
                            "A service named '" + request.getName() + "' already exists.");
                });

        service.setName(request.getName());
        service.setDescription(request.getDescription());
        service.setRequiredDocuments(request.getRequiredDocuments());
        service.setProcessingTime(request.getProcessingTime());

        int nextVersion = service.getVersions().stream()
            .map(ServiceVersionEntity::getVersionNumber)
            .max(Integer::compareTo)
            .orElse(0) + 1;

        ServiceVersionEntity draft = buildVersion(service, nextVersion,
            ServiceVersionStatus.DRAFT, request.getSteps(), request.getApplicationFields());
        service.addVersion(draft);

        return convertToResponse(
                governmentServiceRepository.save(service));
    }

    // =========================
    // SOFT DELETE — ACTIVE -> INACTIVE
    // =========================

    @Transactional
    public String deleteService(Long id) {

        GovernmentServiceEntity service = findEntityOrThrow(id);

        if (service.getStatus() == GovernmentServiceStatus.INACTIVE) {
            throw new InvalidStateException(
                    "Service is already inactive.");
        }

        service.setStatus(GovernmentServiceStatus.INACTIVE);

        governmentServiceRepository.save(service);

        return "Government service deleted successfully.";
    }

    // =========================
    // PERMANENT DELETE
    // =========================

    @Transactional
    public String permanentlyDeleteService(Long id) {

        GovernmentServiceEntity service = findEntityOrThrow(id);

        governmentServiceRepository.delete(service);

        return "Government service permanently deleted successfully.";
    }

    // =========================
    // ACTIVATE / RESTORE
    // INACTIVE -> ACTIVE
    // =========================

    @Transactional
    public String activateService(Long id) {

        GovernmentServiceEntity service = findEntityOrThrow(id);

        if (service.getStatus() == GovernmentServiceStatus.ACTIVE) {
            throw new InvalidStateException(
                    "Service is already active.");
        }

        service.setStatus(GovernmentServiceStatus.ACTIVE);

        governmentServiceRepository.save(service);

        return "Government service activated successfully.";
    }

    // =========================
    // FIND SERVICE
    // =========================

    private GovernmentServiceEntity findEntityOrThrow(Long id) {

        return governmentServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Government service with id "
                                + id
                                + " not found."));
    }

    @Transactional
    public void publishVersion(Long serviceId, Long versionId) {
        ServiceVersionEntity version = versionRepository.findById(versionId)
                .orElseThrow(() -> new ResourceNotFoundException("Service version not found."));

        if (!version.getService().getId().equals(serviceId)) {
            throw new IllegalArgumentException("Version does not belong to this service.");
        }
        if (version.getStatus() != ServiceVersionStatus.DRAFT) {
            throw new InvalidStateException("Only draft versions can be published.");
        }

        versionRepository.findByServiceIdAndStatus(serviceId, ServiceVersionStatus.PUBLISHED)
                .ifPresent(current -> current.setStatus(ServiceVersionStatus.ARCHIVED));
        version.setStatus(ServiceVersionStatus.PUBLISHED);
    }

    // =========================
    // CONVERT ENTITY TO RESPONSE
    // =========================

    private GovernmentServiceResponse convertToResponse(
            GovernmentServiceEntity service) {

        ServiceVersionEntity version = service.getLatestVersion();
        List<FormStepResponse> steps = version == null ? List.<FormStepResponse>of() : version.getSteps().stream()
            .map(step -> new FormStepResponse(
                step.getId(), step.getTitle(), step.getDescription(), step.getDisplayOrder(),
                step.getFields().stream().map(ServiceFieldResponseDTO::new).toList()))
            .toList();

        List<ServiceFieldResponseDTO> applicationFields = steps.stream()
            .flatMap(step -> step.fields().stream())
            .collect(java.util.stream.Collectors.toList());

        return new GovernmentServiceResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getRequiredDocuments(),
                service.getProcessingTime(),
                service.getStatus(),
                version == null ? null : version.getId(),
                version == null ? null : version.getVersionNumber(),
                version == null ? null : version.getStatus(),
                steps,
                applicationFields);
    }

    private ServiceVersionEntity buildVersion(
            GovernmentServiceEntity service,
            int versionNumber,
            ServiceVersionStatus status,
            List<FormStepRequest> requestedSteps,
            List<ServiceFieldRequestDTO> legacyFields) {
        ServiceVersionEntity version = new ServiceVersionEntity(service, versionNumber, status);
        List<FormStepRequest> steps = requestedSteps;
        if ((steps == null || steps.isEmpty()) && legacyFields != null && !legacyFields.isEmpty()) {
            steps = List.of(new FormStepRequest("Application details", null, 1, legacyFields));
        }
        if (steps != null) {
            Set<Integer> stepOrders = new HashSet<>();
            Set<String> fieldKeys = new HashSet<>();
            for (FormStepRequest stepRequest : steps) {
                if (stepRequest.title() == null || stepRequest.title().isBlank()) {
                    throw new IllegalArgumentException("Every form step needs a title.");
                }
                if (stepRequest.displayOrder() == null || stepRequest.displayOrder() < 1
                        || !stepOrders.add(stepRequest.displayOrder())) {
                    throw new IllegalArgumentException("Form step display orders must be unique positive numbers.");
                }
                FormStepEntity step = new FormStepEntity(
                        stepRequest.title(), stepRequest.description(), stepRequest.displayOrder());
                if (stepRequest.fields() != null) {
                    Set<Integer> fieldOrders = new HashSet<>();
                    for (ServiceFieldRequestDTO fieldRequest : stepRequest.fields()) {
                        String key = fieldRequest.getFieldKey() == null || fieldRequest.getFieldKey().isBlank()
                                ? fieldRequest.getFieldName() : fieldRequest.getFieldKey();
                        String label = fieldRequest.getLabel() == null || fieldRequest.getLabel().isBlank()
                                ? fieldRequest.getFieldName() : fieldRequest.getLabel();
                        if (key == null || key.isBlank() || !fieldKeys.add(key)) {
                            throw new IllegalArgumentException("Field keys must be non-blank and unique within a form version.");
                        }
                        if (fieldRequest.getFieldType() == null || fieldRequest.getDisplayOrder() == null
                            || fieldRequest.getDisplayOrder() < 1
                            || !fieldOrders.add(fieldRequest.getDisplayOrder())) {
                            throw new IllegalArgumentException("Every field needs a type and positive display order.");
                        }
                        if ((fieldRequest.getFieldType() == com.example.backend.entity.ServiceFieldType.SELECT
                                || fieldRequest.getFieldType() == com.example.backend.entity.ServiceFieldType.RADIO)
                                && (fieldRequest.getOptions() == null || fieldRequest.getOptions().isEmpty())) {
                            throw new IllegalArgumentException("Select and radio fields require options.");
                        }
                        ServiceFieldEntity field = new ServiceFieldEntity(
                                fieldRequest.getFieldName(), fieldRequest.getFieldType(),
                                fieldRequest.isRequired(), fieldRequest.getDisplayOrder());
                        field.setFieldKey(key);
                        field.setLabel(label);
                        field.setHelpText(fieldRequest.getHelpText());
                        field.setValidationConfig(fieldRequest.getValidationConfig());
                        if (fieldRequest.getOptions() != null) {
                            fieldRequest.getOptions().forEach(option -> field.addOption(
                                    new FieldOptionEntity(option.label(), option.value(), option.displayOrder())));
                        }
                        step.addField(field);
                    }
                }
                version.addStep(step);
            }
        }
        return version;
    }
}