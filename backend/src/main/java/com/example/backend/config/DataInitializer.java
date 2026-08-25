package com.example.backend.config;

import com.example.backend.entity.GovernmentServiceEntity;
import com.example.backend.entity.GovernmentServiceStatus;
import com.example.backend.repository.GovernmentServiceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedGovernmentServices(GovernmentServiceRepository repository) {
        return args -> {
            seed(repository, "National ID Replacement", "Request a replacement for a lost or damaged national ID.", "National ID, police report", "10 business days");
            seed(repository, "Residential Certificate", "Apply for an official certificate of residence.", "National ID, proof of address", "5 business days");
        };
    }

    private void seed(
            GovernmentServiceRepository repository,
            String name,
            String description,
            String requiredDocuments,
            String processingTime) {
        if (repository.findByNameIgnoreCase(name).isEmpty()) {
            repository.save(new GovernmentServiceEntity(
                    name,
                    description,
                    requiredDocuments,
                    processingTime,
                    GovernmentServiceStatus.ACTIVE));
        }
    }
}
