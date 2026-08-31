package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Configuration
public class CorsConfig {

    private static final List<String> LOCAL_ORIGINS = List.of(
            "http://localhost:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3001");

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${CORS_ALLOWED_ORIGINS:http://localhost:3000,http://localhost:3001}") String allowedOrigins) {

        CorsConfiguration configuration = new CorsConfiguration();

        Set<String> origins = new LinkedHashSet<>();
        for (String origin : allowedOrigins.split(",")) {
            String normalized = stripTrailingSlash(origin.trim());
            if (!normalized.isEmpty()) {
                origins.add(normalized);
            }
        }
        origins.addAll(LOCAL_ORIGINS);

        configuration.setAllowedOriginPatterns(new ArrayList<>(origins));
        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private static String stripTrailingSlash(String origin) {
        if (origin.endsWith("/") && origin.length() > 1) {
            return origin.substring(0, origin.length() - 1);
        }
        return origin;
    }
}
