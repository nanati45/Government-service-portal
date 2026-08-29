package com.example.backend.service;

import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // AUTHENTICATION HELPERS
    // ==========================================

    // Get current authenticated user
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return getUserFromAuthentication(authentication);
    }

    // Get user from Authentication object
    public User getUserFromAuthentication(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    // ==========================================
    // USER - CHANGE PASSWORD
    // ==========================================

    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = getUserById(userId);

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    // ==========================================
    // ADMIN - UPDATE USER ROLE
    // ==========================================

    @Transactional
    public User updateUserRole(Long userId, String role) {
        String normalizedRole = role == null ? "" : role.trim().toUpperCase(Locale.ROOT);

        if (!normalizedRole.equals("CITIZEN") && !normalizedRole.equals("ADMIN")) {
            throw new IllegalArgumentException("Role must be CITIZEN or ADMIN");
        }

        User user = getUserById(userId);
        user.setRole(normalizedRole);

        return userRepository.save(user);
    }

    // ==========================================
    // ADMIN - ACTIVATE USER
    // ==========================================

    @Transactional
    public User activateUser(Long userId) {
        User user = getUserById(userId);
        user.setActive(true);
        return userRepository.save(user);
    }

    // ==========================================
    // ADMIN - DEACTIVATE USER
    // ==========================================

    @Transactional
    public User deactivateUser(Long userId) {
        User user = getUserById(userId);
        user.setActive(false);
        return userRepository.save(user);
    }

    // ==========================================
    // CRUD OPERATIONS
    // ==========================================

    // Find user by email
    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    // Check if user exists
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    // Save user
    public User save(User user) {
        return userRepository.save(user);
    }

    // Get user by ID
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }

    // Get all users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get users by role
    public List<User> getUsersByRole(String role) {
        return userRepository.findByRoleIgnoreCase(role);
    }

    // Delete user
    @Transactional
    public void deleteUser(Long userId) {
        User user = getUserById(userId);
        userRepository.delete(user);
    }
}