package com.example.aigateway.user;

import com.example.aigateway.billing.BalanceLedgerRepository;
import com.example.aigateway.billing.ModelPricingRepository;
import com.example.aigateway.common.ApiResponse;
import com.example.aigateway.usage.UsageRecordRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@RestController
@RequestMapping("/user")
public class UserController {

    private final UserRepository userRepository;
    private final UsageRecordRepository usageRecordRepository;
    private final BalanceLedgerRepository balanceLedgerRepository;
    private final ModelPricingRepository modelPricingRepository;

    public UserController(UserRepository userRepository, UsageRecordRepository usageRecordRepository,
                          BalanceLedgerRepository balanceLedgerRepository, ModelPricingRepository modelPricingRepository) {
        this.userRepository = userRepository;
        this.usageRecordRepository = usageRecordRepository;
        this.balanceLedgerRepository = balanceLedgerRepository;
        this.modelPricingRepository = modelPricingRepository;
    }

    @GetMapping("/dashboard")
    public ApiResponse<Map<String, Object>> dashboard(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        User user = userRepository.findById(userId).orElseThrow();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();

        long todayRequests = usageRecordRepository.countByUserIdAndCreatedAtBetween(userId, todayStart, todayEnd);
        BigDecimal todayCost = usageRecordRepository.sumCostBetween(todayStart, todayEnd);
        BigDecimal monthCost = usageRecordRepository.sumCostBetween(monthStart, todayEnd);

        Map<String, Object> data = new HashMap<>();
        data.put("balance", user.getBalance());
        data.put("todayRequests", todayRequests);
        data.put("todayCost", todayCost != null ? todayCost : BigDecimal.ZERO);
        data.put("monthCost", monthCost != null ? monthCost : BigDecimal.ZERO);
        data.put("email", user.getEmail());
        return ApiResponse.success(data);
    }

    @GetMapping("/usage")
    public ApiResponse<Map<String, Object>> usage(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long userId = (Long) auth.getPrincipal();
        var usagePage = usageRecordRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));

        Map<String, Object> result = new HashMap<>();
        result.put("list", usagePage.getContent());
        result.put("page", page);
        result.put("pageSize", size);
        result.put("total", usagePage.getTotalElements());
        return ApiResponse.success(result);
    }

    @GetMapping("/billing")
    public ApiResponse<Map<String, Object>> billing(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        User user = userRepository.findById(userId).orElseThrow();

        var ledgerPage = balanceLedgerRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 50));

        Map<String, Object> data = new HashMap<>();
        data.put("balance", user.getBalance());
        data.put("ledger", ledgerPage.getContent());
        return ApiResponse.success(data);
    }

    @GetMapping("/models")
    public ApiResponse<List<Map<String, Object>>> models() {
        var models = modelPricingRepository.findAll().stream()
                .filter(m -> m.isActive())
                .map(m -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", m.getId());
                    map.put("modelName", m.getModelName());
                    map.put("pricePerInputToken", m.getPricePerInputToken());
                    map.put("pricePerOutputToken", m.getPricePerOutputToken());
                    return map;
                }).toList();
        return ApiResponse.success(models);
    }
}
