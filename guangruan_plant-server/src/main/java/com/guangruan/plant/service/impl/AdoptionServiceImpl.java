package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.Adoption;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.mapper.AdoptionMapper;
import com.guangruan.plant.mapper.PlantMapper;
import com.guangruan.plant.service.AdoptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdoptionServiceImpl extends ServiceImpl<AdoptionMapper, Adoption> implements AdoptionService {

    private final PlantMapper plantMapper;

    @Override
    @Transactional
    public void approve(Long id) {
        Adoption adoption = getById(id);
        if (adoption == null) {
            throw new IllegalArgumentException("申请不存在");
        }
        if (!"待审核".equals(adoption.getStatus())) {
            throw new IllegalArgumentException("该申请已处理，无法重复审核");
        }
        adoption.setStatus("已通过");
        adoption.setReviewTime(LocalDateTime.now());
        updateById(adoption);

        // 通过后增加植物领养次数
        Plant plant = plantMapper.selectById(adoption.getPlantId());
        if (plant != null) {
            plant.setAdoptionCount(plant.getAdoptionCount() + 1);
            plantMapper.updateById(plant);
        }
    }

    @Override
    public void reject(Long id, String rejectReason) {
        Adoption adoption = getById(id);
        if (adoption == null) {
            throw new IllegalArgumentException("申请不存在");
        }
        if (!"待审核".equals(adoption.getStatus())) {
            throw new IllegalArgumentException("该申请已处理，无法重复审核");
        }
        adoption.setStatus("已驳回");
        adoption.setRejectReason(rejectReason);
        adoption.setReviewTime(LocalDateTime.now());
        updateById(adoption);
    }
}
