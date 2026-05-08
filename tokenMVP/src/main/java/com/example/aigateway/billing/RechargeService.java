package com.example.aigateway.billing;

import com.example.aigateway.common.BusinessException;
import com.example.aigateway.user.User;
import com.example.aigateway.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class RechargeService {

    private static final Logger log = LoggerFactory.getLogger(RechargeService.class);

    private final RechargeOrderRepository rechargeOrderRepository;
    private final UserRepository userRepository;
    private final BalanceLedgerRepository balanceLedgerRepository;

    public RechargeService(RechargeOrderRepository rechargeOrderRepository,
                           UserRepository userRepository,
                           BalanceLedgerRepository balanceLedgerRepository) {
        this.rechargeOrderRepository = rechargeOrderRepository;
        this.userRepository = userRepository;
        this.balanceLedgerRepository = balanceLedgerRepository;
    }

    @Transactional
    public RechargeOrder createOrder(Long userId, BigDecimal amount, String paymentMethod) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(404, "User not found"));

        RechargeOrder order = RechargeOrder.builder()
                .userId(userId)
                .amount(amount)
                .paymentMethod(paymentMethod)
                .status("PENDING")
                .build();
        return rechargeOrderRepository.save(order);
    }

    @Transactional
    public void payOrder(Long orderId, Long userId) {
        RechargeOrder order = rechargeOrderRepository.findById(orderId)
                .orElseThrow(() -> new BusinessException(404, "Order not found"));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "Not your order");
        }
        if (!"PENDING".equals(order.getStatus())) {
            throw new BusinessException(400, "Order is not pending");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(404, "User not found"));

        BigDecimal balanceBefore = user.getBalance();
        BigDecimal balanceAfter = balanceBefore.add(order.getAmount());

        // Update order
        order.setStatus("PAID");
        order.setUpdatedAt(LocalDateTime.now());
        rechargeOrderRepository.save(order);

        // Add balance
        user.setBalance(balanceAfter);

        // Upgrade TRIAL user to PAID on first successful recharge
        if ("TRIAL".equals(user.getRole())) {
            user.setRole("PAID");
        }
        userRepository.save(user);

        // Record ledger
        BalanceLedger ledger = BalanceLedger.builder()
                .userId(userId)
                .amount(order.getAmount())
                .type("RECHARGE")
                .description("Recharge order #" + orderId)
                .balanceBefore(balanceBefore)
                .balanceAfter(balanceAfter)
                .referenceId(String.valueOf(orderId))
                .build();
        balanceLedgerRepository.save(ledger);

        log.info("Recharge order #{} paid: user {} balance {} -> {}, role {} -> {}",
                orderId, userId, balanceBefore, balanceAfter,
                "TRIAL".equals(user.getRole()) ? "TRIAL" : "PAID", user.getRole());
    }
}
