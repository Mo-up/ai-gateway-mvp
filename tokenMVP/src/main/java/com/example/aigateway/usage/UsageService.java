package com.example.aigateway.usage;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class UsageService {

    private final UsageRecordRepository usageRecordRepository;

    public UsageService(UsageRecordRepository usageRecordRepository) {
        this.usageRecordRepository = usageRecordRepository;
    }

    @Transactional
    public void record(Long userId, Long apiKeyId, String modelName,
                       int promptTokens, int completionTokens, int totalTokens,
                       BigDecimal cost, String requestId, String endpoint, String ip) {
        UsageRecord record = UsageRecord.builder()
                .userId(userId)
                .apiKeyId(apiKeyId)
                .modelName(modelName)
                .promptTokens(promptTokens)
                .completionTokens(completionTokens)
                .totalTokens(totalTokens)
                .cost(cost)
                .requestId(requestId)
                .endpoint(endpoint)
                .ipAddress(ip)
                .build();
        usageRecordRepository.save(record);
    }
}
