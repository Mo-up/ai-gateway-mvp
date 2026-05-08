package com.example.aigateway.apikey;

import com.example.aigateway.common.BusinessException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ApiKeyService {

    private static final String KEY_PREFIX = "sk-aigateway";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final ApiKeyRepository apiKeyRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public ApiKeyService(ApiKeyRepository apiKeyRepository, BCryptPasswordEncoder passwordEncoder) {
        this.apiKeyRepository = apiKeyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Map<String, Object> createKey(Long userId, String name) {
        String rawKey = generateRawKey();
        String keyHash = passwordEncoder.encode(rawKey);

        ApiKey apiKey = ApiKey.builder()
                .userId(userId)
                .keyHash(keyHash)
                .keyPrefix(KEY_PREFIX)
                .name(name != null ? name : "Default Key")
                .status("ACTIVE")
                .build();
        apiKeyRepository.save(apiKey);

        return Map.of(
                "id", apiKey.getId(),
                "key", rawKey,
                "prefix", KEY_PREFIX,
                "name", apiKey.getName(),
                "message", "Save this key now — it won't be shown again"
        );
    }

    public List<Map<String, Object>> listKeys(Long userId) {
        return apiKeyRepository.findByUserId(userId).stream()
                .map(k -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", k.getId());
                    map.put("prefix", k.getKeyPrefix());
                    map.put("name", k.getName());
                    map.put("status", k.getStatus());
                    map.put("lastUsedAt", k.getLastUsedAt() != null ? k.getLastUsedAt().toString() : null);
                    map.put("createdAt", k.getCreatedAt().toString());
                    return map;
                })
                .toList();
    }

    @Transactional
    public void revokeKey(Long userId, Long keyId) {
        ApiKey key = apiKeyRepository.findById(keyId)
                .orElseThrow(() -> new BusinessException(404, "API key not found"));
        if (!key.getUserId().equals(userId)) {
            throw new BusinessException(403, "Not your key");
        }
        key.setStatus("REVOKED");
        apiKeyRepository.save(key);
    }

    private String generateRawKey() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return KEY_PREFIX + "-" + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
