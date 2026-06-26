package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.ActivityEnrollment;
import com.guangruan.plant.mapper.ActivityEnrollmentMapper;
import com.guangruan.plant.service.ActivityEnrollmentService;
import org.springframework.stereotype.Service;

@Service
public class ActivityEnrollmentServiceImpl extends ServiceImpl<ActivityEnrollmentMapper, ActivityEnrollment> implements ActivityEnrollmentService {
}
