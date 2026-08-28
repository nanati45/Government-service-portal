package com.example.backend.repository;

import com.example.backend.entity.ServiceVersionEntity;
import com.example.backend.entity.ServiceVersionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceVersionRepository
        extends JpaRepository<ServiceVersionEntity, Long> {

    Optional<ServiceVersionEntity> findByServiceIdAndStatus(
            Long serviceId,
            ServiceVersionStatus status
    );

    Optional<ServiceVersionEntity> findTopByServiceIdOrderByVersionNumberDesc(
            Long serviceId
    );
}