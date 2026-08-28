package com.example.backend.service;

import com.example.backend.dto.GovernmentServiceRequest;
import com.example.backend.dto.GovernmentServiceResponse;
import com.example.backend.dto.ServiceFieldRequestDTO;
import com.example.backend.dto.ServiceFieldResponseDTO;
import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.entity.GovernmentServiceStatus;
import com.example.backend.entity.ServiceFieldEntity;
import com.example.backend.exception.DuplicateServiceException;
import com.example.backend.exception.InvalidStateException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.repository.GovernmentServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GovernmentServiceService {

        private final GovernmentServiceRepository governmentServiceRepository;

        public GovernmentServiceService(
                        GovernmentServiceRepository governmentServiceRepository) {
                this.governmentServiceRepository = governmentServiceRepository;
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

                if (request.getApplicationFields() != null) {
                        for (ServiceFieldRequestDTO fieldRequest : request.getApplicationFields()) {

                                ServiceFieldEntity field = new ServiceFieldEntity(
                                                fieldRequest.getFieldName(),
                                                fieldRequest.getFieldType(),
                                                fieldRequest.isRequired(),
                                                fieldRequest.getOptions(),
                                                fieldRequest.getDisplayOrder());

                                service.addApplicationField(field);
                        }
                }

                return convertToResponse(
                                governmentServiceRepository.save(service));
        }

        // =========================
        // GET ALL SERVICES
        // =========================

        public List<GovernmentServiceResponse> getAllServices() {

                return governmentServiceRepository.findAll()
                                .stream()
                                .map(this::convertToResponse)
                                .toList();
        }

        // =========================
        // GET ACTIVE SERVICES
        // =========================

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

                /*
                 * Update application fields.
                 *
                 * Existing fields are removed and the fields
                 * from the request are added again.
                 */
                if (request.getApplicationFields() != null) {

                        service.setApplicationFields(
                                        request.getApplicationFields()
                                                        .stream()
                                                        .map(this::convertToEntity)
                                                        .toList());

                } else {
                        service.setApplicationFields(List.of());
                }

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

        // =========================
        // CONVERT REQUEST FIELD
        // TO ENTITY
        // =========================

        private ServiceFieldEntity convertToEntity(
                        ServiceFieldRequestDTO fieldRequest) {

                return new ServiceFieldEntity(
                                fieldRequest.getFieldName(),
                                fieldRequest.getFieldType(),
                                fieldRequest.isRequired(),
                                fieldRequest.getOptions(),
                                fieldRequest.getDisplayOrder());
        }

        // =========================
        // CONVERT ENTITY
        // TO RESPONSE
        // =========================

        private GovernmentServiceResponse convertToResponse(
                        GovernmentServiceEntity service) {

                List<ServiceFieldResponseDTO> applicationFields = service.getApplicationFields()
                                .stream()
                                .map(field -> new ServiceFieldResponseDTO(
                                                field.getId(),
                                                field.getFieldName(),
                                                field.getFieldType(),
                                                field.isRequired(),
                                                field.getOptions(),
                                                field.getDisplayOrder()))
                                .toList();

                return new GovernmentServiceResponse(
                                service.getId(),
                                service.getName(),
                                service.getDescription(),
                                service.getRequiredDocuments(),
                                service.getProcessingTime(),
                                service.getStatus(),
                                applicationFields);
        }
}