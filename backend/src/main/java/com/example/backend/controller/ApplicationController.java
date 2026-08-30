package com.example.backend.controller;

import com.example.backend.dto.ApplicationRequest;
import com.example.backend.dto.ApplicationResponse;
import com.example.backend.entity.ApplicationStatus;
import com.example.backend.service.ApplicationService;
import com.fasterxml.jackson.databind.ObjectMapper;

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

        @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
        public ResponseEntity<ApplicationResponse> submit(
                        @RequestPart("application") String applicationJson,
                        @RequestPart(value = "documents", required = false) List<MultipartFile> documents)
                        throws IOException {

                ApplicationRequest request = objectMapper.readValue(
                                applicationJson,
                                ApplicationRequest.class);

                ApplicationResponse response = new ApplicationResponse(
                                applicationService.submit(request, documents));

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        @GetMapping("/my")
        public List<ApplicationResponse> getMine() {
                return applicationService.getMine()
                                .stream()
                                .map(ApplicationResponse::new)
                                .toList();
        }

        @GetMapping("/my/{id}")
        public ApplicationResponse getMineById(
                        @PathVariable Long id) {

                return new ApplicationResponse(
                                applicationService.getMineById(id));
        }

        // ✅ NEW: Citizen can cancel their own pending application
        @PatchMapping("/my/{id}/cancel")
        public ResponseEntity<ApplicationResponse> cancelMyApplication(
                        @PathVariable Long id) {

                ApplicationResponse response = new ApplicationResponse(
                                applicationService.cancelApplication(id));

                return ResponseEntity.ok(response);
        }

        // ✅ NEW: Citizen can update their own pending application (without files)
        @PutMapping("/my/{id}")
        public ResponseEntity<ApplicationResponse> updateMyApplication(
                        @PathVariable Long id,
                        @RequestBody ApplicationRequest request) {

                ApplicationResponse response = new ApplicationResponse(
                                applicationService.updateApplication(id, request));

                return ResponseEntity.ok(response);
        }

        @PutMapping(value = "/my/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
        public ResponseEntity<ApplicationResponse> updateMyApplicationWithFiles(
                        @PathVariable Long id,
                        @RequestPart("application") String applicationJson,
                        @RequestPart(value = "documents", required = false) List<MultipartFile> documents)
                        throws IOException {

                ApplicationRequest request = objectMapper.readValue(
                                applicationJson,
                                ApplicationRequest.class);

                ApplicationResponse response = new ApplicationResponse(
                                applicationService.updateApplication(id, request, documents));

                return ResponseEntity.ok(response);
        }

        @GetMapping
        public List<ApplicationResponse> getAll() {
                return applicationService.getAll()
                                .stream()
                                .map(ApplicationResponse::new)
                                .toList();
        }

        @GetMapping("/{id}")
        public ApplicationResponse getById(
                        @PathVariable Long id) {

                return new ApplicationResponse(
                                applicationService.getById(id));
        }

        @PatchMapping("/{id}/status")
        public ApplicationResponse updateStatus(
                        @PathVariable Long id,
                        @RequestParam ApplicationStatus status) {

                return new ApplicationResponse(
                                applicationService.updateStatus(id, status));
        }
}