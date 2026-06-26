package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.Adoption;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.AdoptionMapper;
import com.guangruan.plant.mapper.PlantMapper;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.service.AdoptionService;
import com.guangruan.plant.util.I18nUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdoptionServiceImpl extends ServiceImpl<AdoptionMapper, Adoption> implements AdoptionService {

    private final PlantMapper plantMapper;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public void approve(Long id) {
        Adoption adoption = getById(id);
        if (adoption == null) {
            throw new IllegalArgumentException(I18nUtil.get("adoption.not_found"));
        }
        if (!"待审核".equals(adoption.getStatus())) {
            throw new IllegalArgumentException(I18nUtil.get("adoption.already_processed"));
        }
        adoption.setStatus("已通过");
        adoption.setReviewTime(LocalDateTime.now());
        updateById(adoption);

        // 通过后增加植物领养次数并扣减库存
        Plant plant = plantMapper.selectById(adoption.getPlantId());
        if (plant != null) {
            plant.setAdoptionCount(plant.getAdoptionCount() + 1);
            if (plant.getStock() != null && plant.getStock() > 0) {
                plant.setStock(plant.getStock() - 1);
            }
            plantMapper.updateById(plant);
        }

        // 领养通过奖励积分（志愿者双倍）
        User user = userMapper.selectById(adoption.getUserId());
        if (user != null) {
            int points = "志愿者".equals(user.getRole()) ? 20 : 10;
            user.setPoints(user.getPoints() + points);
            userMapper.updateById(user);
        }
    }

    @Override
    public void reject(Long id, String rejectReason) {
        Adoption adoption = getById(id);
        if (adoption == null) {
            throw new IllegalArgumentException(I18nUtil.get("adoption.not_found"));
        }
        if (!"待审核".equals(adoption.getStatus())) {
            throw new IllegalArgumentException(I18nUtil.get("adoption.already_processed"));
        }
        adoption.setStatus("已驳回");
        adoption.setRejectReason(rejectReason);
        adoption.setReviewTime(LocalDateTime.now());
        updateById(adoption);
    }
}
