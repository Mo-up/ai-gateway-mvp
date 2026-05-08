package com.example.aigateway.billing;

import com.example.aigateway.common.ApiResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/user")
public class RechargeController {

    private final RechargeService rechargeService;

    public RechargeController(RechargeService rechargeService) {
        this.rechargeService = rechargeService;
    }

    @PostMapping("/recharge")
    public ApiResponse<Map<String, Object>> createRecharge(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String paymentMethod = body.getOrDefault("paymentMethod", "MOCK").toString();

        RechargeOrder order = rechargeService.createOrder(userId, amount, paymentMethod);

        return ApiResponse.success(Map.of(
                "orderId", order.getId(),
                "amount", order.getAmount(),
                "status", order.getStatus()
        ));
    }

    @PostMapping("/recharge/{orderId}/pay")
    public ApiResponse<Map<String, Object>> payRecharge(
            @PathVariable Long orderId,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        rechargeService.payOrder(orderId, userId);

        return ApiResponse.success(Map.of("message", "Payment successful"));
    }
}
