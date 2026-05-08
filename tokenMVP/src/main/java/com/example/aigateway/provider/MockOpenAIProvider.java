package com.example.aigateway.provider;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
public class MockOpenAIProvider {

    public Map<String, Object> chatCompletion(String model, java.util.List<Map<String, Object>> messages) {
        String content = "Hello! This is a mock response from model " + model
                + ". Your message was received. In production, this would call the real OpenAI API.";
        int promptTokens = estimatePromptTokens(messages);
        int completionTokens = estimateTokens(content);

        return Map.of(
                "id", "chatcmpl-" + UUID.randomUUID().toString().substring(0, 8),
                "object", "chat.completion",
                "created", System.currentTimeMillis() / 1000,
                "model", model,
                "choices", new Object[]{
                        Map.of(
                                "index", 0,
                                "message", Map.of("role", "assistant", "content", content),
                                "finish_reason", "stop"
                        )
                },
                "usage", Map.of(
                        "prompt_tokens", promptTokens,
                        "completion_tokens", completionTokens,
                        "total_tokens", promptTokens + completionTokens
                )
        );
    }

    private int estimatePromptTokens(java.util.List<Map<String, Object>> messages) {
        int total = 0;
        for (Map<String, Object> msg : messages) {
            Object content = msg.get("content");
            if (content instanceof String s) {
                total += s.length() / 4; // rough estimate: ~4 chars per token
            }
        }
        return Math.max(total, 1);
    }

    private int estimateTokens(String text) {
        return Math.max(text.length() / 4, 1);
    }
}
