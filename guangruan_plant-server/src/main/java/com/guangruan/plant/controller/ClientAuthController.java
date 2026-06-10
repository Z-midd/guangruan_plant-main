package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/client/auth")
@RequiredArgsConstructor
public class ClientAuthController {

    private final UserMapper userMapper;

    @PostMapping("/login")
    public Result<?> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        if (username == null || username.isBlank()) {
            return Result.error(400, "账号不能为空");
        }
        if (password == null || password.isBlank()) {
            return Result.error(400, "密码不能为空");
        }

        // 支持学号或邮箱登录
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getStudentNo, username)
                .or()
                .eq(User::getEmail, username));
        if (user == null || user.getStatus() != 1) {
            return Result.error(400, "账号或密码错误");
        }

        String md5Password = DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8));

        // 优先使用数据库中存储的密码进行校验
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            // 数据库有密码，用数据库密码校验
            if (!md5Password.equals(user.getPassword())) {
                return Result.error(400, "账号或密码错误");
            }
        } else {
            // 数据库没有密码（老用户），使用学号作为默认密码
            if (!password.equals(user.getStudentNo())) {
                return Result.error(400, "账号或密码错误");
            }
        }

        String token = JwtUtil.generateUserToken(user.getId(), user.getName());
        return Result.success(Map.of("token", token, "user", user));
    }

    @PostMapping("/register")
    public Result<?> register(@RequestBody Map<String, String> body) {
        String studentNo = body.get("studentNo");
        String name = body.get("name");
        String password = body.get("password");
        String email = body.get("email");
        String phone = body.get("phone");
        String role = "学生"; // 注册默认为学生，不允许客户端指定角色

        if (studentNo == null || studentNo.isBlank()) return Result.error(400, "学号不能为空");
        if (name == null || name.isBlank()) return Result.error(400, "姓名不能为空");
        if (password == null || password.isBlank()) return Result.error(400, "密码不能为空");

        long count = userMapper.selectCount(new LambdaQueryWrapper<User>()
                .eq(User::getStudentNo, studentNo));
        if (count > 0) return Result.error(400, "该学号已被注册");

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
}
