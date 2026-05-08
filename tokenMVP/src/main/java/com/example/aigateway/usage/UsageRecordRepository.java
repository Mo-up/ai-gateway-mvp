package com.example.aigateway.usage;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface UsageRecordRepository extends JpaRepository<UsageRecord, Long> {
    Page<UsageRecord> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(u.cost), 0) FROM UsageRecord u WHERE u.createdAt BETWEEN :start AND :end")
    BigDecimal sumCostBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(COUNT(u), 0) FROM UsageRecord u WHERE u.userId = :userId AND u.createdAt > :since")
    long countByUserIdSince(@Param("userId") Long userId, @Param("since") LocalDateTime since);

    long countByUserIdAndCreatedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
}
