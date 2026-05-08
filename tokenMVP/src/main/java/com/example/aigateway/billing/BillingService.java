package com.example.aigateway.billing;

import com.example.aigateway.common.BusinessException;
import com.example.aigateway.user.User;
import com.example.aigateway.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;

@Service
public class BillingService {

    private static final Logger log = LoggerFactory.getLogger(BillingService.class);

    private final UserRepository userRepository;
    private final ModelPricingRepository modelPricingRepository;
    private final BalanceLedgerRepository balanceLedgerRepository;

    public BillingService(UserRepository userRepository,
                          ModelPricingRepository modelPricingRepository,
                          BalanceLedgerRepository balanceLedgerRepository) {
        this.userRepository = userRepository;
        this.modelPricingRepository = modelPricingRepository;
        this.balanceLedgerRepository = balanceLedgerRepository;
    }

    public BigDecimal calculateCost(String modelName, int promptTokens, int completionTokens) {
        ModelPricing pricing = modelPricingRepository.findByModelNameAndIsActiveTrue(modelName)
                .orElseThrow(() -> new BusinessException(400, "Unknown model: " + modelName));

        BigDecimal inputCost = pricing.getPricePerInputToken()
                .multiply(BigDecimal.valueOf(promptTokens));
        BigDecimal outputCost = pricing.getPricePerOutputToken()
                .multiply(BigDecimal.valueOf(completionTokens));

        return inputCost.add(outputCost).setScale(10, RoundingMode.HALF_UP);
    }

    public boolean hasSufficientBalance(Long userId, BigDecimal cost) {
        Optional<User> userOpt = userRepository.findById(userId);
        return userOpt.filter(user -> user.getBalance().compareTo(cost) >= 0).isPresent();
    }

    @Transactional
    public void deductBalance(Long userId, BigDecimal cost, String referenceId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(404, "User not found"));

        BigDecimal balanceBefore = user.getBalance();

        int updated = userRepository.deductBalance(userId, cost);
        if (updated == 0) {
            throw new BusinessException(402, "Insufficient balance");
        }

        // Reload to get updated balance
        userRepository.flush();
        User refreshed = userRepository.findById(userId).orElseThrow();
        BigDecimal balanceAfter = refreshed.getBalance();

        // Record ledger entry
        BalanceLedger ledger = BalanceLedger.builder()
                .userId(userId)
                .amount(cost.negate())
                .type("CONSUME")
                .description("API call charge")
                .balanceBefore(balanceBefore)
                .balanceAfter(balanceAfter)
                .referenceId(referenceId)
                .build();
        balanceLedgerRepository.save(ledger);

        log.info("Deducted {} from user {}, balance: {} -> {}", cost, userId, balanceBefore, balanceAfter);
    }
}
