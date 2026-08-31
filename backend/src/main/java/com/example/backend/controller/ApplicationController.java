package com.example.backend.controller;

import com.example.backend.dto.ApplicationRequest;
import com.example.backend.dto.ApplicationResponse;
import com.example.backend.entity.ApplicationStatus;
import com.example.backend.service.ApplicationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final ObjectMapper objectMapper;

    public ApplicationController(
            ApplicationService applicationService,
            ObjectMapper objectMapper) {

        this.applicationService = applicationService;
        this.objectMapper = objectMapper;
    }

    // ============================================================
    // CREATE APPLICATION
    // POST /api/v1/applications
    // Content-Type: multipart/form-data
    // ============================================================

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApplicationResponse> submit(
            @Valid @RequestPart("application") String applicationJson,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents) throws IOException {

        System.out.println("========================================");
        System.out.println("CREATE APPLICATION REQUEST");
        System.out.println("========================================");

        System.out.println("Application JSON:");
        System.out.println(applicationJson);

        System.out.println(
                "Documents: " +
                        (documents == null ? 0 : documents.size()));

        // Convert JSON string to ApplicationRequest
        ApplicationRequest request = objectMapper.readValue(
                applicationJson,
                ApplicationRequest.class);

        System.out.println("Service ID: " + request.serviceId());
        System.out.println("Form Data: " + request.formData());

        // Submit application
        ApplicationResponse response = new ApplicationResponse(
                applicationService.submit(
                        request,
                        documents));

        System.out.println("========================================");
        System.out.println("APPLICATION CREATED SUCCESSFULLY");
        System.out.println("========================================");

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // ============================================================
    // GET MY APPLICATIONS
    // GET /api/v1/applications/my
    // ============================================================

    @GetMapping("/my")
    public List<ApplicationResponse> getMine() {

        return applicationService
                .getMine()
                .stream()
                .map(ApplicationResponse::new)
                .toList();
    }

    // ============================================================
    // GET MY APPLICATION BY ID
    // GET /api/v1/applications/my/{id}
    // ============================================================

    @GetMapping("/my/{id}")
    public ApplicationResponse getMineById(
            @PathVariable Long id) {

        return new ApplicationResponse(
                applicationService.getMineById(id));
    }

    // ============================================================
    // CANCEL MY APPLICATION
    // PATCH /api/v1/applications/my/{id}/cancel
    // ============================================================

    @PatchMapping("/my/{id}/cancel")
    public ResponseEntity<ApplicationResponse> cancelMyApplication(
            @PathVariable Long id) {

        ApplicationResponse response = new ApplicationResponse(
                applicationService.cancelApplication(id));

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // UPDATE MY APPLICATION
    // PUT /api/v1/applications/my/{id}
    // Content-Type: application/json
    // ============================================================

    @PutMapping(value = "/my/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApplicationResponse> updateMyApplication(
            @PathVariable Long id,
            @Valid @RequestBody ApplicationRequest request) {

        ApplicationResponse response = new ApplicationResponse(
                applicationService.updateApplication(
                        id,
                        request));

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // UPDATE MY APPLICATION WITH FILES
    // PUT /api/v1/applications/my/{id}
    // Content-Type: multipart/form-data
    // ============================================================

    @PutMapping(value = "/my/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApplicationResponse> updateMyApplicationWithFiles(
            @PathVariable Long id,
            @RequestPart("application") String applicationJson,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents) throws IOException {

        System.out.println("========================================");
        System.out.println("UPDATE APPLICATION REQUEST");
        System.out.println("========================================");

        System.out.println("Application JSON:");
        System.out.println(applicationJson);

        System.out.println(
                "Documents: " +
                        (documents == null ? 0 : documents.size()));

        ApplicationRequest request = objectMapper.readValue(
                applicationJson,
                ApplicationRequest.class);

        ApplicationResponse response = new ApplicationResponse(
                applicationService.updateApplication(
                        id,
                        request,
                        documents));

        return ResponseEntity.ok(response);
    }

    // ============================================================
    // GET ALL APPLICATIONS
    // GET /api/v1/applications
    // ============================================================

    @GetMapping
    public List<ApplicationResponse> getAll() {

        return applicationService
                .getAll()
                .stream()
                .map(ApplicationResponse::new)
                .toList();
    }

    // ============================================================
    // GET APPLICATION BY ID
    // GET /api/v1/applications/{id}
    // ============================================================

    @GetMapping("/{id}")
    public ApplicationResponse getById(
            @PathVariable Long id) {

        return new ApplicationResponse(
                applicationService.getById(id));
    }

    // ============================================================
    // UPDATE APPLICATION STATUS
    // PATCH /api/v1/applications/{id}/status
    // ============================================================

    @PatchMapping("/{id}/status")
    public ApplicationResponse updateStatus(
            @PathVariable Long id,
            @RequestParam ApplicationStatus status) {

        return new ApplicationResponse(
                applicationService.updateStatus(
                        id,
                        status));
    }
}