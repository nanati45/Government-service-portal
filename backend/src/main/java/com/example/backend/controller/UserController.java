package com.example.backend.controller;

import com.example.backend.dto.UserResponse;
import com.example.backend.entity.User;
import com.example.backend.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ==========================================
    // USER - GET CURRENT USER PROFILE
    // ==========================================
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(Authentication authentication) {
        User user = userService.getUserFromAuthentication(authentication);
        return ResponseEntity.ok(new UserResponse(user));
    }

    // ==========================================
    // USER - DELETE CURRENT USER ACCOUNT
    // ==========================================
    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteCurrentUser(Authentication authentication) {
        User user = userService.getUserFromAuthentication(authentication);
        userService.deleteUser(user.getId());
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    // ==========================================
    // USER - CHANGE PASSWORD
    // ==========================================
    @PutMapping("/me/change-password")
    public ResponseEntity<Void> changePassword(
            @RequestParam String currentPassword,
            @RequestParam String newPassword,
            Authentication authentication) {
        User user = userService.getUserFromAuthentication(authentication);
        userService.changePassword(user.getId(), currentPassword, newPassword);
        return ResponseEntity.ok().build();
    }

    // ==========================================
    // ADMIN - GET ALL USERS
    // ==========================================
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers()
                .stream()
                .map(UserResponse::new)
                .toList();
        return ResponseEntity.ok(users);
    }

    // ==========================================
    // ADMIN - SEARCH USERS BY EMAIL
    // ==========================================
    @GetMapping("/search")
    public ResponseEntity<UserResponse> searchUserByEmail(@RequestParam String email) {
        User user = userService.findByEmail(email);
        return ResponseEntity.ok(new UserResponse(user));
    }

    // ==========================================
    // ADMIN - CHECK IF USER EXISTS
    // ==========================================
    @GetMapping("/exists")
    public ResponseEntity<Boolean> checkUserExists(@RequestParam String email) {
        boolean exists = userService.existsByEmail(email);
        return ResponseEntity.ok(exists);
    }

    // ==========================================
    // ADMIN - GET USERS BY ROLE
    // ==========================================
    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserResponse>> getUsersByRole(@PathVariable String role) {
        List<UserResponse> users = userService.getUsersByRole(role)
                .stream()
                .map(UserResponse::new)
                .toList();
        return ResponseEntity.ok(users);
    }

    // ==========================================
    // ADMIN - GET USER DETAILS
    // ==========================================
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(new UserResponse(user));
    }

    // ==========================================
    // ADMIN - UPDATE USER ROLE
    // ==========================================
    @PatchMapping("/{id}/role")
    public ResponseEntity<UserResponse> updateUserRole(
            @PathVariable Long id,
            @RequestParam String role) {
        User updatedUser = userService.updateUserRole(id, role);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    // ==========================================
    // ADMIN - ACTIVATE USER
    // ==========================================
    @PatchMapping("/{id}/activate")
    public ResponseEntity<UserResponse> activateUser(@PathVariable Long id) {
        User activatedUser = userService.activateUser(id);
        return ResponseEntity.ok(new UserResponse(activatedUser));
    }

    // ==========================================
    // ADMIN - DEACTIVATE USER
    // ==========================================
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<UserResponse> deactivateUser(@PathVariable Long id) {
        User deactivatedUser = userService.deactivateUser(id);
        return ResponseEntity.ok(new UserResponse(deactivatedUser));
    }

    // ==========================================
    // ADMIN - DELETE USER
    // ==========================================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}