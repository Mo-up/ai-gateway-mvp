package com.example.aigateway.gateway;

import com.example.aigateway.billing.BillingService;
import com.example.aigateway.common.BusinessException;
import com.example.aigateway.provider.MockOpenAIProvider;
import com.example.aigateway.usage.UsageService;
import com.example.aigateway.user.RiskEvent;
import com.example.aigateway.user.RiskEventRepository;
import com.example.aigateway.usage.UsageRecordRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class GatewayService {

    private static final Logger log = LoggerFactory.getLogger(GatewayService.class);

    private final MockOpenAIProvider mockProvider;
    private final BillingService billingService;
    private final UsageService usageService;
    private final UsageRecordRepository usageRecordRepository;
    private final RiskEventRepository riskEventRepository;

    public GatewayService(MockOpenAIProvider mockProvider, BillingService billingService,
                          UsageService usageService, UsageRecordRepository usageRecordRepository,
                          RiskEventRepository riskEventRepository) {
        this.mockProvider = mockProvider;
        this.billingService = billingService;
        this.usageService = usageService;
        this.usageRecordRepository = usageRecordRepository;
        this.riskEventRepository = riskEventRepository;
    }

    @Transactional
    public Map<String, Object> chatCompletion(Long userId, Long apiKeyId, String model,
                                               List<Map<String, Object>> messages, String ip) {
        // Risk check: high frequency detection
        LocalDateTime oneMinuteAgo = LocalDateTime.now().minusMinutes(1);
        long recentCalls = usageRecordRepository.countByUserIdSince(userId, oneMinuteAgo);
        if (recentCalls > 100) {
            RiskEvent risk = RiskEvent.builder()
                    .userId(userId)
                    .eventType("HIGH_FREQUENCY")
                    .severity("HIGH")
                    .description("User made " + recentCalls + " calls in the last minute")
                    .ipAddress(ip)
                    .build();
            riskEventRepository.save(risk);
            log.warn("High frequency detected for user {}: {} calls/min", userId, recentCalls);
        }

        // Call mock provider
        Map<String, Object> result = mockProvider.chatCompletion(model, messages);

        @SuppressWarnings("unchecked")
        Map<String, Object> usage = (Map<String, Object>) result.get("usage");
        int promptTokens = ((Number) usage.get("prompt_tokens")).intValue();
        int completionTokens = ((Number) usage.get("completion_tokens")).intValue();
        int totalTokens = ((Number) usage.get("total_tokens")).intValue();

        // Calculate cost
        BigDecimal cost = billingService.calculateCost(model, promptTokens, completionTokens);

        // Check balance
        if (!billingService.hasSufficientBalance(userId, cost)) {
            // Low balance risk event
            RiskEvent risk = RiskEvent.builder()
                    .userId(userId)
                    .eventType("INSUFFICIENT_BALANCE")
                    .severity("WARNING")
                    .description("Insufficient balance: need " + cost)
                    .ipAddress(ip)
                    .build();
            riskEventRepository.save(risk);
            throw new BusinessException(402, "Insufficient balance. Required: " + cost);
        }

        // Deduct balance (transactional)
        String requestId = UUID.randomUUID().toString().substring(0, 12);
        billingService.deductBalance(userId, cost, requestId);

        // Record usage
        usageService.record(userId, apiKeyId, model, promptTokens, completionTokens, totalTokens,
                cost, requestId, "/v1/chat/completions", ip);

        return result;
    }
}
