package com.guangruan.plant.controller;

import com.guangruan.plant.common.Result;
import com.guangruan.plant.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AdminService adminService;

    @PostMapping("/login")
    public Result<Map<String, String>> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        if (username == null || username.isBlank()) {
            return Result.error(400, "账号不能为空");
        }
        if (password == null || password.isBlank()) {
            return Result.error(400, "密码不能为空");
        }
        String token = adminService.login(username, password);
        return Result.success(Map.of("token", token, "message", "登录成功"));
    }

    @PostMapping("/register")
    public Result<?> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        String name = body.get("name");
        String phone = body.get("phone");
        adminService.register(username, password, name, phone);
        return Result.success(Map.of("message", "注册成功"));
    }

    @GetMapping("/info")
    public Result<?> getInfo(HttpServletRequest request) {
        Long adminId = (Long) request.getAttribute("adminId");
        return Result.success(adminService.getById(adminId));
    }
}
