package com.example.backend.controller;

import com.example.backend.dto.GovernmentServiceRequest;
import com.example.backend.dto.GovernmentServiceResponse;
import com.example.backend.service.GovernmentServiceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/services")
public class GovernmentServiceController {

    private final GovernmentServiceService governmentServiceService;

    public GovernmentServiceController(
            GovernmentServiceService governmentServiceService) {
        this.governmentServiceService = governmentServiceService;
    }

    // =========================
    // CREATE SERVICE
    // =========================

    @PostMapping
    public ResponseEntity<GovernmentServiceResponse> createService(
            @Valid @RequestBody GovernmentServiceRequest request) {

        GovernmentServiceResponse response = governmentServiceService.createService(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // =========================
    // GET ALL SERVICES
    // =========================

    @GetMapping
    public ResponseEntity<List<GovernmentServiceResponse>> getAllServices() {

        return ResponseEntity.ok(
                governmentServiceService.getAllServices());
    }

    // =========================
    // GET ACTIVE SERVICES
    // =========================

    @GetMapping("/active")
    public ResponseEntity<List<GovernmentServiceResponse>> getActiveServices() {

        return ResponseEntity.ok(
                governmentServiceService.getActiveServices());
    }

    // =========================
    // GET INACTIVE SERVICES
    // =========================

    @GetMapping("/inactive")
    public ResponseEntity<List<GovernmentServiceResponse>> getInactiveServices() {

        return ResponseEntity.ok(
                governmentServiceService.getInactiveServices());
    }

    // =========================
    // GET SERVICE BY ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<GovernmentServiceResponse> getServiceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                governmentServiceService.getServiceById(id));
    }

    // =========================
    // UPDATE SERVICE
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateService(
            @PathVariable Long id,
            @Valid @RequestBody GovernmentServiceRequest request) {

        GovernmentServiceResponse response = governmentServiceService.updateService(id, request);

        Map<String, Object> body = new HashMap<>();

        body.put(
                "message",
                "Government service updated successfully.");

        body.put("data", response);

        return ResponseEntity.ok(body);
    }

    // =========================
    // SOFT DELETE
    // ACTIVE -> INACTIVE
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteService(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        governmentServiceService.deleteService(id)));
    }

    // =========================
    // PERMANENT DELETE
    // =========================

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Map<String, String>> permanentlyDeleteService(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        governmentServiceService
                                .permanentlyDeleteService(id)));
    }

    // =========================
    // ACTIVATE / RESTORE
    // INACTIVE -> ACTIVE
    // =========================

    @PatchMapping("/{id}/activate")
    public ResponseEntity<Map<String, String>> activateService(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        governmentServiceService.activateService(id)));
    }

    @PostMapping("/{serviceId}/versions/{versionId}/publish")
        public ResponseEntity<Void> publishVersion(
                @PathVariable Long serviceId,
                @PathVariable Long versionId) {

        governmentServiceService.publishVersion(serviceId, versionId);

        return ResponseEntity.noContent().build();
        }
}