package com.example.backend.repository;

import com.example.backend.entity.Application;
import com.example.backend.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Application> findByIdAndUserId(Long id, Long userId);
    List<Application> findAllByOrderByCreatedAtDesc();
    boolean existsByUserIdAndServiceId(Long userId, Long serviceId);
    boolean existsByUserIdAndServiceIdAndStatusIn(
            Long userId,
            Long serviceId,
            Collection<ApplicationStatus> statuses);
}
