package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.Diary;
import com.guangruan.plant.service.DiaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/diaries")
@RequiredArgsConstructor
public class DiaryController {

    private final DiaryService diaryService;

    @GetMapping
    public Result<PageResult<Diary>> list(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long plantId,
            @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<Diary> wrapper = new LambdaQueryWrapper<Diary>()
                .orderByDesc(Diary::getCreateTime);
        if (userId != null) {
            wrapper.eq(Diary::getUserId, userId);
        }
        if (plantId != null) {
            wrapper.eq(Diary::getPlantId, plantId);
        }
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Diary::getContent, keyword);
        }
        Page<Diary> result = diaryService.page(new Page<>(page, pageSize), wrapper);
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<Diary> getById(@PathVariable Long id) {
        return Result.success(diaryService.getById(id));
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        diaryService.removeById(id);
        return Result.success();
    }
}
