package com.example.aigateway.admin;

import com.example.aigateway.usage.UsageRecordRepository;
import com.example.aigateway.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final UsageRecordRepository usageRecordRepository;

    public AdminService(UserRepository userRepository, UsageRecordRepository usageRecordRepository) {
        this.userRepository = userRepository;
        this.usageRecordRepository = usageRecordRepository;
    }

    public Map<String, Object> listUsers(int page, int size) {
        var userPage = userRepository.findAll(PageRequest.of(page, size));
        List<Map<String, Object>> users = userPage.getContent().stream()
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("email", u.getEmail());
                    m.put("nickname", u.getNickname());
                    m.put("balance", u.getBalance());
                    m.put("status", u.getStatus());
                    m.put("createdAt", u.getCreatedAt());
                    return m;
                }).toList();

        Map<String, Object> result = new HashMap<>();
        result.put("list", users);
        result.put("page", page);
        result.put("pageSize", size);
        result.put("total", userPage.getTotalElements());
        return result;
    }

    public Map<String, Object> listUsages(int page, int size) {
        var usagePage = usageRecordRepository.findAll(PageRequest.of(page, size));
        Map<String, Object> result = new HashMap<>();
        result.put("list", usagePage.getContent());
        result.put("page", page);
        result.put("pageSize", size);
        result.put("total", usagePage.getTotalElements());
        return result;
    }

    public Map<String, Object> profit() {
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        BigDecimal todayProfit = usageRecordRepository.sumCostBetween(todayStart, todayEnd);

        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        BigDecimal monthProfit = usageRecordRepository.sumCostBetween(monthStart, todayEnd);

        Map<String, Object> result = new HashMap<>();
        result.put("today", todayProfit);
        result.put("thisMonth", monthProfit);
        return result;
    }
}
