package com.example.backend.repository;

import com.example.backend.entity.Application;
import com.example.backend.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    @Query("SELECT a FROM Application a LEFT JOIN FETCH a.documents ORDER BY a.createdAt DESC")
    List<Application> findAllWithDocuments();

    @Query("SELECT a FROM Application a LEFT JOIN FETCH a.documents WHERE a.id = :id")
    Optional<Application> findByIdWithDocuments(@Param("id") Long id);

    @Query("""
            SELECT a FROM Application a
            LEFT JOIN FETCH a.documents
            WHERE a.user.id = :userId
            ORDER BY a.createdAt DESC
            """)
    List<Application> findByUserIdWithDocuments(@Param("userId") Long userId);

    @Query("""
            SELECT a FROM Application a
            LEFT JOIN FETCH a.documents
            WHERE a.id = :id
            AND a.user.id = :userId
            """)
    Optional<Application> findByIdAndUserIdWithDocuments(
            @Param("id") Long id,
            @Param("userId") Long userId);

    List<Application> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Application> findByIdAndUserId(Long id, Long userId);

    List<Application> findAllByOrderByCreatedAtDesc();

    boolean existsByUserIdAndServiceId(Long userId, Long serviceId);

    boolean existsByUserIdAndServiceIdAndStatus(
            Long userId,
            Long serviceId,
            ApplicationStatus status);

    @Query("""
            SELECT COUNT(a) > 0
            FROM Application a
            WHERE a.user.id = :userId
            AND a.service.id = :serviceId
            AND a.status IN :statuses
            """)
    boolean existsByUserIdAndServiceIdAndStatusIn(
            @Param("userId") Long userId,
            @Param("serviceId") Long serviceId,
            @Param("statuses") Collection<ApplicationStatus> statuses);

    @Query("""
            SELECT a
            FROM Application a
            WHERE a.user.id = :userId
            AND a.service.id = :serviceId
            AND a.status = :status
            """)
    Optional<Application> findByUserIdAndServiceIdAndStatus(
            @Param("userId") Long userId,
            @Param("serviceId") Long serviceId,
            @Param("status") ApplicationStatus status);

    @Query("""
            SELECT a
            FROM Application a
            WHERE a.user.id = :userId
            AND a.service.id = :serviceId
            """)
    Optional<Application> findByUserIdAndServiceId(
            @Param("userId") Long userId,
            @Param("serviceId") Long serviceId);
}