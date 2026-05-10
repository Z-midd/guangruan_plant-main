package com.guangruan.plant.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.guangruan.plant.entity.Adoption;

public interface AdoptionService extends IService<Adoption> {

    void approve(Long id);

    void reject(Long id, String rejectReason);
}
