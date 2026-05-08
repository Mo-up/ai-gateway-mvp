package com.example.aigateway.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RechargeOrderRepository extends JpaRepository<RechargeOrder, Long> {
    List<RechargeOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
}
