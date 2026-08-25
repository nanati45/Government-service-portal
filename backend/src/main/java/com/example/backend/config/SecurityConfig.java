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

        public SecurityConfig(
                        JwtAuthenticationFilter jwtAuthenticationFilter) {

                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                .cors(cors -> {
                                })

                                .csrf(csrf -> csrf.disable())

                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(HttpMethod.OPTIONS, "/**")
                                                .permitAll()
                                                .requestMatchers("/api/v1/auth/**")
                                                .permitAll()

                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/v1/services",
                                                                "/api/v1/services/**")
                                                .permitAll()

                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/v1/services/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers(
                                                                HttpMethod.PUT,
                                                                "/api/v1/services/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers(
                                                                HttpMethod.PATCH,
                                                                "/api/v1/services/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers(
                                                                HttpMethod.DELETE,
                                                                "/api/v1/services/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/api/v1/admin/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/api/v1/citizen/**")
                                                .hasRole("CITIZEN")

                                                .requestMatchers("/api/v1/applications/my/**")
                                                .hasRole("CITIZEN")

                                                .requestMatchers(HttpMethod.POST, "/api/v1/applications")
                                                .hasRole("CITIZEN")

                                                .requestMatchers(HttpMethod.GET, "/api/v1/applications")
                                                .hasRole("ADMIN")

                                                .requestMatchers(HttpMethod.GET, "/api/v1/applications/*")
                                                .hasRole("ADMIN")

                                                .requestMatchers(HttpMethod.PATCH, "/api/v1/applications/*/status")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/api/v1/users/me/**")
                                                .hasAnyRole("CITIZEN", "ADMIN")

                                                .requestMatchers("/api/v1/users/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html")
                                                .permitAll()

                                                .anyRequest()
                                                .authenticated())

                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))

                                .addFilterBefore(
                                                jwtAuthenticationFilter,
                                                UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }
}