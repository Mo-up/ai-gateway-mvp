package com.example.aigateway.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;

public interface LoginAuditLogRepository extends JpaRepository<LoginAuditLog, Long> {
    int countByEmailAndSuccessAndCreatedAtAfter(String email, boolean success, LocalDateTime after);
    int countByIpAddressAndSuccessAndCreatedAtAfter(String ipAddress, boolean success, LocalDateTime after);
}
