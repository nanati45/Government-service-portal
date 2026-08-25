package com.example.backend.repository;

import com.example.backend.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Application> findByIdAndUserId(Long id, Long userId);
    List<Application> findAllByOrderByCreatedAtDesc();
    boolean existsByUserIdAndServiceId(Long userId, Long serviceId);
}
