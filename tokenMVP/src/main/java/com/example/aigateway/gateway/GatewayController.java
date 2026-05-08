package com.example.aigateway.gateway;

import com.example.aigateway.common.ApiResponse;
import com.example.aigateway.common.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1")
public class GatewayController {

    private final GatewayService gatewayService;

    public GatewayController(GatewayService gatewayService) {
        this.gatewayService = gatewayService;
    }

    @PostMapping("/chat/completions")
    public Map<String, Object> chatCompletions(
            Authentication auth,
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {

        if (auth == null || auth.getPrincipal() == null) {
            throw new BusinessException(401, "Authentication required");
        }

        Long userId = (Long) auth.getPrincipal();
        Long apiKeyId = auth.getCredentials() instanceof Long ? (Long) auth.getCredentials() : null;

        String model = body.getOrDefault("model", "gpt-3.5-turbo").toString();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> messages = (List<Map<String, Object>>) body.get("messages");

        if (messages == null || messages.isEmpty()) {
            throw new BusinessException(400, "messages is required");
        }

        String ip = getClientIp(request);
        return gatewayService.chatCompletion(userId, apiKeyId, model, messages, ip);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isBlank()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
