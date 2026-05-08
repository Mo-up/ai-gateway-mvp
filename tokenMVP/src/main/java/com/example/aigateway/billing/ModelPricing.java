package com.example.aigateway.billing;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "model_pricing")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ModelPricing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "model_name", nullable = false, unique = true, length = 100)
    private String modelName;

    @Column(name = "price_per_input_token", nullable = false, precision = 19, scale = 10)
    private BigDecimal pricePerInputToken;

    @Column(name = "price_per_output_token", nullable = false, precision = 19, scale = 10)
    private BigDecimal pricePerOutputToken;

    @Column(length = 10, nullable = false)
    @Builder.Default
    private String currency = "USD";

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
