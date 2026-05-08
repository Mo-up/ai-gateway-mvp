package com.example.aigateway.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ModelPricingRepository extends JpaRepository<ModelPricing, Long> {
    Optional<ModelPricing> findByModelNameAndIsActiveTrue(String modelName);
}
