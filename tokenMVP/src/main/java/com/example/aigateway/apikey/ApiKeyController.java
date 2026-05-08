package com.example.aigateway.apikey;

import com.example.aigateway.common.ApiResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api-keys")
public class ApiKeyController {

    private final ApiKeyService apiKeyService;

    public ApiKeyController(ApiKeyService apiKeyService) {
        this.apiKeyService = apiKeyService;
    }

    @PostMapping
    public ApiResponse<Map<String, Object>> createKey(Authentication auth, @RequestBody Map<String, String> body) {
        Long userId = (Long) auth.getPrincipal();
        return ApiResponse.success(apiKeyService.createKey(userId, body.get("name")));
    }

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> listKeys(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ApiResponse.success(apiKeyService.listKeys(userId));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> revokeKey(Authentication auth, @PathVariable Long id) {
        Long userId = (Long) auth.getPrincipal();
        apiKeyService.revokeKey(userId, id);
        return ApiResponse.success();
    }
}
