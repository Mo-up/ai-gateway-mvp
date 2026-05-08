package com.example.aigateway.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;

public interface RiskEventRepository extends JpaRepository<RiskEvent, Long> {
    long countByUserIdAndCreatedAtAfter(Long userId, LocalDateTime after);
}
