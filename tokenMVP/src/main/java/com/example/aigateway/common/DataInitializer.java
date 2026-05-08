package com.example.aigateway.common;

import com.example.aigateway.apikey.ApiKey;
import com.example.aigateway.apikey.ApiKeyRepository;
import com.example.aigateway.billing.ModelPricing;
import com.example.aigateway.billing.ModelPricingRepository;
import com.example.aigateway.user.User;
import com.example.aigateway.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final ModelPricingRepository modelPricingRepository;
    private final ApiKeyRepository apiKeyRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           ModelPricingRepository modelPricingRepository,
                           ApiKeyRepository apiKeyRepository,
                           BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.modelPricingRepository = modelPricingRepository;
        this.apiKeyRepository = apiKeyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        initTestUser();
        initModelPricing();
        initTestApiKey();
    }

    private void initTestUser() {
        var existing = userRepository.findByEmail("test@example.com");
        if (existing.isPresent()) {
            User user = existing.get();
            if (!"ADMIN".equals(user.getRole())) {
                user.setRole("ADMIN");
                userRepository.save(user);
                log.info("Test user upgraded to ADMIN: test@example.com");
            }
        } else {
            User user = User.builder()
                    .email("test@example.com")
                    .passwordHash(passwordEncoder.encode("123456"))
                    .nickname("Test User")
                    .balance(new BigDecimal("100.000000"))
                    .status("ACTIVE")
                    .role("ADMIN")
                    .build();
            userRepository.save(user);
            log.info("Test user created: test@example.com / 123456");
        }
    }

    private void initModelPricing() {
        if (modelPricingRepository.findByModelNameAndIsActiveTrue("gpt-3.5-turbo").isEmpty()) {
            modelPricingRepository.save(ModelPricing.builder()
                    .modelName("gpt-3.5-turbo")
                    .pricePerInputToken(new BigDecimal("0.0010000000"))
                    .pricePerOutputToken(new BigDecimal("0.0020000000"))
                    .build());
        }
        if (modelPricingRepository.findByModelNameAndIsActiveTrue("gpt-4").isEmpty()) {
            modelPricingRepository.save(ModelPricing.builder()
                    .modelName("gpt-4")
                    .pricePerInputToken(new BigDecimal("0.0300000000"))
                    .pricePerOutputToken(new BigDecimal("0.0600000000"))
                    .build());
        }
        if (modelPricingRepository.findByModelNameAndIsActiveTrue("gpt-4-turbo").isEmpty()) {
            modelPricingRepository.save(ModelPricing.builder()
                    .modelName("gpt-4-turbo")
                    .pricePerInputToken(new BigDecimal("0.0100000000"))
                    .pricePerOutputToken(new BigDecimal("0.0300000000"))
                    .build());
        }
        log.info("Model pricing initialized");
    }

    private void initTestApiKey() {
        var testUser = userRepository.findByEmail("test@example.com");
        if (testUser.isPresent() && apiKeyRepository.findByUserId(testUser.get().getId()).isEmpty()) {
            String rawKey = "sk-aigateway-" + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 24);
            ApiKey apiKey = ApiKey.builder()
                    .userId(testUser.get().getId())
                    .keyHash(passwordEncoder.encode(rawKey))
                    .keyPrefix("sk-aigateway")
                    .name("Default Test Key")
                    .status("ACTIVE")
                    .build();
            apiKeyRepository.save(apiKey);
            log.info("========================================");
            log.info("Test API Key (save this!): {}", rawKey);
            log.info("========================================");
        }
    }
}
