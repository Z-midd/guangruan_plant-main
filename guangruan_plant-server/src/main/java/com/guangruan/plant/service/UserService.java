package com.guangruan.plant.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.guangruan.plant.entity.User;

public interface UserService extends IService<User> {

    void adjustPoints(Long id, Integer points);
}
