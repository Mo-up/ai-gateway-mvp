package com.example.aigateway.billing;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "balance_ledger")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class BalanceLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(precision = 19, scale = 6, nullable = false)
    private BigDecimal amount;

    @Column(length = 20, nullable = false)
    private String type;

    @Column(length = 500)
    private String description;

    @Column(name = "balance_before", precision = 19, scale = 6, nullable = false)
    private BigDecimal balanceBefore;

    @Column(name = "balance_after", precision = 19, scale = 6, nullable = false)
    private BigDecimal balanceAfter;

    @Column(name = "reference_id", length = 64)
    private String referenceId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
