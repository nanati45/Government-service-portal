package com.example.backend.repository;

import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.entity.GovernmentServiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GovernmentServiceRepository
                extends JpaRepository<GovernmentServiceEntity, Long> {

        List<GovernmentServiceEntity> findByStatus(GovernmentServiceStatus status);

        Optional<GovernmentServiceEntity> findByNameIgnoreCase(String name);
}