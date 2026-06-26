package com.guangruan.plant.controller;

import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.LoginLog;
import com.guangruan.plant.service.AdminService;
import com.guangruan.plant.service.LogService;
import com.guangruan.plant.util.I18nUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AdminService adminService;
    private final LogService logService;

    @PostMapping("/login")
    public Result<Map<String, String>> login(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String username = body.get("username");
        String password = body.get("password");
        if (username == null || username.isBlank()) {
            return Result.error(400, I18nUtil.get("auth.username_required"));
        }
        if (password == null || password.isBlank()) {
            return Result.error(400, I18nUtil.get("auth.password_required"));
        }

        try {
            String token = adminService.login(username, password);
            // 记录登录成功日志
            saveLoginLog(username, "admin", 1, I18nUtil.get("auth.login_success"), request);
            return Result.success(Map.of("token", token, "message", I18nUtil.get("auth.login_success")));
        } catch (Exception e) {
            // 记录登录失败日志
            saveLoginLog(username, "admin", 0, e.getMessage(), request);
            throw e;
        }
    }

    @PostMapping("/register")
    public Result<?> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        String name = body.get("name");
        String phone = body.get("phone");
        adminService.register(username, password, name, phone);
        return Result.success(Map.of("message", I18nUtil.get("auth.register_success")));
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
        if (admin == null) return Result.error(404, I18nUtil.get("auth.admin_not_found"));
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
        if (admin == null) return Result.error(404, I18nUtil.get("auth.admin_not_found"));

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        if (oldPassword == null || oldPassword.isBlank()) return Result.error(400, I18nUtil.get("auth.old_password_required"));
        if (newPassword == null || newPassword.isBlank()) return Result.error(400, I18nUtil.get("auth.new_password_required"));
        if (newPassword.length() < 6) return Result.error(400, I18nUtil.get("auth.new_password_min_length"));

        // 验证旧密码
        String md5Old = DigestUtils.md5DigestAsHex(oldPassword.getBytes(StandardCharsets.UTF_8));
        if (!admin.getPassword().equals(md5Old)) {
            return Result.error(400, I18nUtil.get("auth.old_password_wrong"));
        }

        // 设置新密码
        String md5New = DigestUtils.md5DigestAsHex(newPassword.getBytes(StandardCharsets.UTF_8));
        admin.setPassword(md5New);
        adminService.updateById(admin);
        return Result.success();
    }

    private void saveLoginLog(String username, String loginType, int status, String message, HttpServletRequest request) {
        LoginLog loginLog = new LoginLog();
        loginLog.setUsername(username);
        loginLog.setLoginType(loginType);
        loginLog.setStatus(status);
        loginLog.setMessage(message);
        loginLog.setIp(getClientIp(request));
        loginLog.setUserAgent(request.getHeader("User-Agent"));
        loginLog.setCreateTime(LocalDateTime.now());
        logService.saveLoginLog(loginLog);
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isEmpty() && !"unknown".equalsIgnoreCase(ip)) {
            return ip.split(",")[0].trim();
        }
        ip = request.getHeader("X-Real-IP");
        if (ip != null && !ip.isEmpty() && !"unknown".equalsIgnoreCase(ip)) {
            return ip;
        }
        ip = request.getRemoteAddr();
        if ("0:0:0:0:0:0:0:1".equals(ip)) {
            return "127.0.0.1";
        }
        return ip;
    }
}
