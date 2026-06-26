package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.Adoption;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.AdminMapper;
import com.guangruan.plant.mapper.AdoptionMapper;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.entity.Activity;
import com.guangruan.plant.mapper.ActivityMapper;
import com.guangruan.plant.entity.Admin;
import com.guangruan.plant.service.AdminService;
import com.guangruan.plant.util.I18nUtil;
import com.guangruan.plant.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl extends ServiceImpl<AdminMapper, Admin> implements AdminService {

    private final UserMapper userMapper;
    private final AdoptionMapper adoptionMapper;
    private final ActivityMapper activityMapper;

    @Override
    public String login(String username, String password) {
        Admin admin = getOne(new LambdaQueryWrapper<Admin>()
                .eq(Admin::getUsername, username));
        if (admin == null || admin.getStatus() != 1) {
            throw new IllegalArgumentException(I18nUtil.get("auth.invalid_credentials"));
        }
        String md5Password = DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8));
        if (!admin.getPassword().equals(md5Password)) {
            throw new IllegalArgumentException(I18nUtil.get("auth.invalid_credentials"));
        }
        return JwtUtil.generateToken(admin.getId(), admin.getUsername());
    }

    public void register(String username, String password, String name, String phone) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException(I18nUtil.get("auth.username_required"));
        }
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException(I18nUtil.get("auth.password_required"));
        }
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(I18nUtil.get("auth.name_required"));
        }
        long count = count(new LambdaQueryWrapper<Admin>().eq(Admin::getUsername, username));
        if (count > 0) {
            throw new IllegalArgumentException(I18nUtil.get("auth.username_exists"));
        }
        Admin admin = new Admin();
        admin.setUsername(username);
        admin.setPassword(DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8)));
        admin.setName(name);
        admin.setPhone(phone);
        admin.setStatus(1);
        save(admin);
    }

    @Override
    public Map<String, Object> dashboardStats() {
        long adoptionCount = adoptionMapper.selectCount(null);
        long userCount = userMapper.selectCount(new LambdaQueryWrapper<User>().eq(User::getStatus, 1));
        long pendingCount = adoptionMapper.selectCount(
                new LambdaQueryWrapper<Adoption>().eq(Adoption::getStatus, "待审核"));
        long activityCount = activityMapper.selectCount(null);

        Map<String, Object> stats = new HashMap<>();
        stats.put("adoptionCount", adoptionCount);
        stats.put("userCount", userCount);
        stats.put("pendingCount", pendingCount);
        stats.put("activityCount", activityCount);
        return stats;
    }
}
