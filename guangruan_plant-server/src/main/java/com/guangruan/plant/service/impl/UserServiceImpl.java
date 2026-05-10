package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.service.UserService;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Override
    public void adjustPoints(Long id, Integer points) {
        User user = getById(id);
        if (user == null) {
            throw new IllegalArgumentException("用户不存在");
        }
        int newPoints = user.getPoints() + points;
        if (newPoints < 0) {
            throw new IllegalArgumentException("积分不足，无法扣减");
        }
        user.setPoints(newPoints);
        updateById(user);
    }
}
