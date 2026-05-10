package com.guangruan.plant.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.guangruan.plant.entity.Admin;

import java.util.Map;

public interface AdminService extends IService<Admin> {

    String login(String username, String password);

    void register(String username, String password, String name, String phone);

    Map<String, Object> dashboardStats();
}
