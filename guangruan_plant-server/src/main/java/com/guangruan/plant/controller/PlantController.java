package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.service.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/plants")
@RequiredArgsConstructor
public class PlantController {

    private final PlantService plantService;

    @GetMapping
    public Result<PageResult<Plant>> list(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<Plant> wrapper = new LambdaQueryWrapper<Plant>()
                .orderByDesc(Plant::getCreateTime);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Plant::getName, keyword);
        }
        if (category != null && !category.isBlank()) {
            wrapper.eq(Plant::getCategory, category);
        }
        if (status != null) {
            wrapper.eq(Plant::getStatus, status);
        }
        Page<Plant> result = plantService.page(new Page<>(page, pageSize), wrapper);
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<Plant> getById(@PathVariable Long id) {
        return Result.success(plantService.getById(id));
    }

    @PostMapping
    public Result<?> create(@RequestBody Plant plant) {
        plant.setId(null);
        if (plant.getAdoptionCount() == null) plant.setAdoptionCount(0);
        if (plant.getStatus() == null) plant.setStatus(1);
        plantService.save(plant);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody Plant plant) {
        plant.setId(id);
        plantService.updateById(plant);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        plantService.removeById(id);
        return Result.success();
    }

    @PutMapping("/{id}/status")
    public Result<?> toggleStatus(@PathVariable Long id) {
        Plant plant = plantService.getById(id);
        if (plant == null) {
            return Result.error(404, "绿植不存在");
        }
        plant.setStatus(plant.getStatus() == 1 ? 0 : 1);
        plantService.updateById(plant);
        return Result.success();
    }
}
