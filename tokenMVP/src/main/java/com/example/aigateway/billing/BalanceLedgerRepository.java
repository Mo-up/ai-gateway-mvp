package com.example.aigateway.billing;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BalanceLedgerRepository extends JpaRepository<BalanceLedger, Long> {
    Page<BalanceLedger> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}
