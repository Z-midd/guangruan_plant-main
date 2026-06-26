package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.LoginLog;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.service.LogService;
import com.guangruan.plant.util.I18nUtil;
import com.guangruan.plant.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/client/auth")
@RequiredArgsConstructor
public class ClientAuthController {

    private final UserMapper userMapper;
    private final LogService logService;

    @PostMapping("/login")
    public Result<?> login(@RequestBody Map<String, String> body, HttpServletRequest request) {
        String username = body.get("username");
        String password = body.get("password");
        if (username == null || username.isBlank()) {
            return Result.error(400, I18nUtil.get("auth.username_required"));
        }
        if (password == null || password.isBlank()) {
            return Result.error(400, I18nUtil.get("auth.password_required"));
        }

        // 支持学号或邮箱登录
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getStudentNo, username)
                .or()
                .eq(User::getEmail, username));
        if (user == null || user.getStatus() != 1) {
            saveLoginLog(username, "user", 0, I18nUtil.get("auth.invalid_credentials"), request);
            return Result.error(400, I18nUtil.get("auth.invalid_credentials"));
        }

        String md5Password = DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8));

        // 优先使用数据库中存储的密码进行校验
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            if (!md5Password.equals(user.getPassword())) {
                saveLoginLog(username, "user", 0, I18nUtil.get("auth.invalid_credentials"), request);
                return Result.error(400, I18nUtil.get("auth.invalid_credentials"));
            }
        } else {
            if (!password.equals(user.getStudentNo())) {
                saveLoginLog(username, "user", 0, I18nUtil.get("auth.invalid_credentials"), request);
                return Result.error(400, I18nUtil.get("auth.invalid_credentials"));
            }
        }

        String token = JwtUtil.generateUserToken(user.getId(), user.getName());
        saveLoginLog(username, "user", 1, I18nUtil.get("auth.login_success"), request);
        return Result.success(Map.of("token", token, "user", user));
    }

    @PostMapping("/register")
    public Result<?> register(@RequestBody Map<String, String> body) {
        String studentNo = body.get("studentNo");
        String name = body.get("name");
        String password = body.get("password");
        String email = body.get("email");
        String phone = body.get("phone");
        String role = body.get("role");
        if (role == null || role.isBlank()) {
            role = "学生";
        }

        if (studentNo == null || studentNo.isBlank()) return Result.error(400, I18nUtil.get("auth.student_no_required"));
        if (name == null || name.isBlank()) return Result.error(400, I18nUtil.get("auth.name_required"));
        if (password == null || password.isBlank()) return Result.error(400, I18nUtil.get("auth.password_required"));

        long count = userMapper.selectCount(new LambdaQueryWrapper<User>()
                .eq(User::getStudentNo, studentNo));
        if (count > 0) return Result.error(400, I18nUtil.get("auth.student_no_exists"));

        User user = new User();
        user.setStudentNo(studentNo);
        user.setName(name);
        user.setPassword(DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8)));
        user.setRole(role);
        user.setEmail(email);
        user.setPhone(phone);
        user.setPoints(0);
        user.setStatus(1);
        userMapper.insert(user);

        String token = JwtUtil.generateUserToken(user.getId(), user.getName());
        return Result.success(Map.of("token", token, "user", user));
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
