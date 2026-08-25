package com.example.backend.controller;

import com.example.backend.dto.ApplicationRequest;
import com.example.backend.dto.ApplicationResponse;
import com.example.backend.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.example.backend.entity.ApplicationStatus;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    public ResponseEntity<ApplicationResponse> submit(@Valid @RequestBody ApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApplicationResponse(applicationService.submit(request)));
    }

    @GetMapping("/my")
    public List<ApplicationResponse> getMine() {
        return applicationService.getMine().stream().map(ApplicationResponse::new).toList();
    }

    @GetMapping("/my/{id}")
    public ApplicationResponse getMineById(@PathVariable Long id) {
        return new ApplicationResponse(applicationService.getMineById(id));
    }

    @GetMapping
    public List<ApplicationResponse> getAll() {
        return applicationService.getAll().stream().map(ApplicationResponse::new).toList();
    }

    @GetMapping("/{id}")
    public ApplicationResponse getById(@PathVariable Long id) {
        return new ApplicationResponse(applicationService.getById(id));
    }

    @PatchMapping("/{id}/status")
    public ApplicationResponse updateStatus(@PathVariable Long id, @RequestParam ApplicationStatus status) {
        return new ApplicationResponse(applicationService.updateStatus(id, status));
    }
}
