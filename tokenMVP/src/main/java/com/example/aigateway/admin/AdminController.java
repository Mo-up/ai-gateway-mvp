package com.example.aigateway.admin;

import com.example.aigateway.common.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ApiResponse<Map<String, Object>> users(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(adminService.listUsers(page, size));
    }

    @GetMapping("/usages")
    public ApiResponse<Map<String, Object>> usages(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(adminService.listUsages(page, size));
    }

    @GetMapping("/profit")
    public ApiResponse<Map<String, Object>> profit() {
        return ApiResponse.success(adminService.profit());
    }
}
