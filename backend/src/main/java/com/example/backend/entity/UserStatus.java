package com.example.backend.entity;

public enum UserStatus {

    /**
     * User account is fully active and can access all features
     */
    ACTIVE,

    /**
     * User account is deactivated (e.g., user requested deactivation,
     * or administrative action)
     */
    INACTIVE,

    /**
     * User account is suspended (e.g., due to policy violations,
     * suspicious activity, or security concerns)
     */
    SUSPENDED,

    /**
     * User has registered but email/identity verification is pending
     */
    PENDING_VERIFICATION,

    /**
     * User account is locked after multiple failed login attempts
     */
    LOCKED,

    /**
     * User account is temporarily blocked (e.g., due to suspicious activity)
     */
    BLOCKED,

    /**
     * User account is archived/soft-deleted (data retained but account
     * inaccessible)
     */
    ARCHIVED;

    /**
     * Check if the user can authenticate
     */
    public boolean canAuthenticate() {
        return this == ACTIVE || this == PENDING_VERIFICATION;
    }

    /**
     * Check if the user can perform operations
     */
    public boolean canPerformOperations() {
        return this == ACTIVE;
    }

    /**
     * Check if the account is in a recoverable state
     */
    public boolean isRecoverable() {
        return this == INACTIVE || this == SUSPENDED || this == LOCKED;
    }

    /**
     * Check if the account is in a permanent state
     */
    public boolean isPermanent() {
        return this == ARCHIVED;
    }

    /**
     * Check if the account requires user action
     */
    public boolean requiresUserAction() {
        return this == PENDING_VERIFICATION || this == LOCKED;
    }

    /**
     * Get the display name for UI
     */
    public String getDisplayName() {
        return switch (this) {
            case ACTIVE -> "Active";
            case INACTIVE -> "Inactive";
            case SUSPENDED -> "Suspended";
            case PENDING_VERIFICATION -> "Pending Verification";
            case LOCKED -> "Locked";
            case BLOCKED -> "Blocked";
            case ARCHIVED -> "Archived";
        };
    }

    /**
     * Get CSS class for UI styling
     */
    public String getCssClass() {
        return switch (this) {
            case ACTIVE -> "status-active";
            case INACTIVE -> "status-inactive";
            case SUSPENDED -> "status-suspended";
            case PENDING_VERIFICATION -> "status-pending";
            case LOCKED -> "status-locked";
            case BLOCKED -> "status-blocked";
            case ARCHIVED -> "status-archived";
        };
    }
}