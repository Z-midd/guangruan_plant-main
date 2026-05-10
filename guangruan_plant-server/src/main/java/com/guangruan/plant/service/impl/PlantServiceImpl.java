package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.mapper.PlantMapper;
import com.guangruan.plant.service.PlantService;
import org.springframework.stereotype.Service;

@Service
public class PlantServiceImpl extends ServiceImpl<PlantMapper, Plant> implements PlantService {
}
