package com.guangruan.plant.controller;

import com.guangruan.plant.common.Result;
import com.guangruan.plant.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;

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

    @PutMapping("/profile")
    public Result<?> updateProfile(HttpServletRequest request, @RequestBody Map<String, String> body) {
        Long adminId = (Long) request.getAttribute("adminId");
        var admin = adminService.getById(adminId);
        if (admin == null) return Result.error(404, "管理员不存在");
        if (body.containsKey("name") && body.get("name") != null) admin.setName(body.get("name"));
        if (body.containsKey("phone") && body.get("phone") != null) admin.setPhone(body.get("phone"));
        if (body.containsKey("avatar") && body.get("avatar") != null) admin.setAvatar(body.get("avatar"));
        adminService.updateById(admin);
        return Result.success(admin);
    }

    @PutMapping("/change-password")
    public Result<?> changePassword(HttpServletRequest request, @RequestBody Map<String, String> body) {
        Long adminId = (Long) request.getAttribute("adminId");
        var admin = adminService.getById(adminId);
        if (admin == null) return Result.error(404, "管理员不存在");

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        if (oldPassword == null || oldPassword.isBlank()) return Result.error(400, "旧密码不能为空");
        if (newPassword == null || newPassword.isBlank()) return Result.error(400, "新密码不能为空");
        if (newPassword.length() < 6) return Result.error(400, "新密码至少6位");

        // 验证旧密码
        String md5Old = DigestUtils.md5DigestAsHex(oldPassword.getBytes(StandardCharsets.UTF_8));
        if (!admin.getPassword().equals(md5Old)) {
            return Result.error(400, "旧密码错误");
        }

        // 设置新密码
        String md5New = DigestUtils.md5DigestAsHex(newPassword.getBytes(StandardCharsets.UTF_8));
        admin.setPassword(md5New);
        adminService.updateById(admin);
        return Result.success();
    }
}
