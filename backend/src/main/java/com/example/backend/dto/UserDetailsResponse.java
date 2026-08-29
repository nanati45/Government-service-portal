package com.example.backend.dto;

import com.example.backend.entity.User;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
public class UserDetailsResponse {

    private UserResponse user;
    private UserProfile profile;
    private UserStatistics statistics;
    private List<ApplicationSummary> applications;
    private List<AuditLogEntry> auditLog;

    public UserDetailsResponse(User user) {
        this.user = new UserResponse(user);
        this.profile = new UserProfile();
        this.statistics = new UserStatistics();
    }

    @Data
    @NoArgsConstructor
    public static class UserProfile {
        private String nationalId;
        private String dateOfBirth;
        private String gender;
        private String address;
        private String county;
        private String subCounty;
        private String ward;
        private String postalCode;
        private String city;
        private String country;
        private String profilePictureUrl;
        private String bio;
        private String occupation;
        private String employer;
        private String maritalStatus;
        private String nextOfKin;
        private String nextOfKinPhone;
        private String nextOfKinRelationship;
    }

    @Data
    @NoArgsConstructor
    public static class UserStatistics {
        private Long totalApplications = 0L;
        private Long pendingApplications = 0L;
        private Long approvedApplications = 0L;
        private Long rejectedApplications = 0L;
        private Long draftApplications = 0L;
        private Long inProgressApplications = 0L;
        private List<String> servicesUsed;
        private Map<String, Long> applicationsByService;
        private Double averageProcessingTime;
        private Long totalLogins;
        private LocalDateTime lastLogin;
        private Long totalNotifications;
        private Long unreadNotifications;
    }

    @Data
    @NoArgsConstructor
    public static class ApplicationSummary {
        private String id;
        private String serviceName;
        private String serviceType;
        private String status;
        private String statusDisplay;
        private LocalDateTime submittedAt;
        private LocalDateTime updatedAt;
        private LocalDateTime approvedAt;
        private LocalDateTime rejectedAt;
        private String rejectionReason;
        private String referenceNumber;
        private Map<String, Object> metadata;
        private String assignedOfficer;
        private String assignedOfficerEmail;
        private List<ApplicationStep> steps;

        @Data
        @NoArgsConstructor
        public static class ApplicationStep {
            private String stepName;
            private String status;
            private LocalDateTime completedAt;
            private String assignedTo;
            private String comments;
        }
    }

    @Data
    @NoArgsConstructor
    public static class AuditLogEntry {
        private String action;
        private String actionType;
        private LocalDateTime timestamp;
        private String ipAddress;
        private String userAgent;
        private String entityType;
        private String entityId;
        private Map<String, Object> details;
    }
}