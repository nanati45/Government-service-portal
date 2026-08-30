package com.example.backend.config;

import com.example.backend.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            // ==========================================
            // CORS
            // ==========================================
            .cors(cors -> {})

            // ==========================================
            // CSRF
            // ==========================================
            .csrf(csrf -> csrf.disable())

            // ==========================================
            // AUTHORIZATION
            // ==========================================
            .authorizeHttpRequests(auth -> auth

                // CORS preflight
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Authentication
                .requestMatchers("/api/v1/auth/**").permitAll()

                // ==========================================
                // PUBLIC SERVICES
                // ==========================================
                .requestMatchers(HttpMethod.GET, "/api/v1/services", "/api/v1/services/**").permitAll()

                // ==========================================
                // CITIZEN ENDPOINTS - MUST BE BEFORE ADMIN
                // ==========================================
                .requestMatchers("/api/v1/citizen/**").hasRole("CITIZEN")
                .requestMatchers(HttpMethod.POST, "/api/v1/applications").hasRole("CITIZEN")

                // ✅ FIXED: Citizen application endpoints with exact paths
                .requestMatchers(HttpMethod.GET, "/api/v1/applications/my").hasRole("CITIZEN")
                .requestMatchers(HttpMethod.GET, "/api/v1/applications/my/{id}").hasRole("CITIZEN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/applications/my/{id}").hasRole("CITIZEN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/applications/my/{id}/cancel").hasRole("CITIZEN")

                // ==========================================
                // ADMIN SERVICE MANAGEMENT
                // ==========================================
                .requestMatchers(HttpMethod.POST, "/api/v1/services/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/services/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/services/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/services/**").hasRole("ADMIN")

                // ==========================================
                // ADMIN ENDPOINTS
                // ==========================================
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                // ==========================================
                // ADMIN APPLICATIONS
                // ==========================================
                .requestMatchers(HttpMethod.GET, "/api/v1/applications").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/applications/{id}").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/applications/{id}/status").hasRole("ADMIN")

                // ==========================================
                // CURRENT USER - CITIZEN + ADMIN
                // ==========================================
                .requestMatchers("/api/v1/users/me/**").hasAnyRole("CITIZEN", "ADMIN")

                // ==========================================
                // ADMIN USER MANAGEMENT
                // ==========================================
                .requestMatchers("/api/v1/users/**").hasRole("ADMIN")

                // ==========================================
                // SWAGGER
                // ==========================================
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()

                // ==========================================
                // EVERYTHING ELSE
                // ==========================================
                .anyRequest().authenticated()
            )

            // ==========================================
            // STATELESS SESSION
            // ==========================================
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // ==========================================
            // JWT FILTER
            // ==========================================
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ==========================================
    // PASSWORD ENCODER
    // ==========================================

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}