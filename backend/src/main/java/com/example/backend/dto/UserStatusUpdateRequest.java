package com.example.backend.dto;

import com.example.backend.entity.UserStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private UserStatus status;

    @Size(max = 500, message = "Reason cannot exceed 500 characters")
    private String reason;

    @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
    private String notes;

    private Boolean notifyUser;

    private String adminNotes;

    // Alternative: Using String with validation
    /*
     * @NotBlank(message = "Status is required")
     * 
     * @Pattern(
     * regexp =
     * "ACTIVE|INACTIVE|SUSPENDED|PENDING_VERIFICATION|LOCKED|BLOCKED|ARCHIVED",
     * message =
     * "Status must be ACTIVE, INACTIVE, SUSPENDED, PENDING_VERIFICATION, LOCKED, BLOCKED, or ARCHIVED"
     * )
     * private String status;
     */
}