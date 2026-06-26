package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.service.UserService;
import com.guangruan.plant.util.I18nUtil;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Override
    public void adjustPoints(Long id, Integer points) {
        User user = getById(id);
        if (user == null) {
            throw new IllegalArgumentException(I18nUtil.get("user.not_found"));
        }
        // 志愿者获得双倍积分
        int actualPoints = points;
        if (points > 0 && "志愿者".equals(user.getRole())) {
            actualPoints = points * 2;
        }
        int newPoints = user.getPoints() + actualPoints;
        if (newPoints < 0) {
            throw new IllegalArgumentException(I18nUtil.get("user.points_insufficient"));
        }
        user.setPoints(newPoints);
        updateById(user);
    }
}
