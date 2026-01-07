package com.example.springsocial.repository;

import com.example.springsocial.model.PasswordResetLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PasswordResetLogRepository extends JpaRepository<PasswordResetLog, Long> {

    @Query("SELECT prl FROM PasswordResetLog prl WHERE prl.email = :email AND prl.resetTime >= :startOfDay AND prl.resetTime <= :endOfDay")
    List<PasswordResetLog> findByEmailAndResetTimeBetween(
            String email,
            LocalDateTime startOfDay,
            LocalDateTime endOfDay);
}