package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.Adoption;
import com.guangruan.plant.service.AdoptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/adoptions")
@RequiredArgsConstructor
public class AdoptionController {

    private final AdoptionService adoptionService;

    @GetMapping
    public Result<PageResult<Adoption>> list(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String status) {
        LambdaQueryWrapper<Adoption> wrapper = new LambdaQueryWrapper<Adoption>()
                .orderByDesc(Adoption::getCreateTime);
        if (status != null && !status.isBlank() && !"全部".equals(status)) {
            wrapper.eq(Adoption::getStatus, status);
        }
        Page<Adoption> result = adoptionService.page(new Page<>(page, pageSize), wrapper);
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<Adoption> getById(@PathVariable Long id) {
        return Result.success(adoptionService.getById(id));
    }

    @PutMapping("/{id}/approve")
    public Result<?> approve(@PathVariable Long id) {
        adoptionService.approve(id);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        Adoption adoption = adoptionService.getById(id);
        if (adoption != null) {
            adoption.setStatus("已驳回");
            adoptionService.updateById(adoption);
        }
        adoptionService.removeById(id);
        return Result.success();
    }

    @PutMapping("/{id}/reject")
    public Result<?> reject(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String rejectReason = body.get("rejectReason");
        if (rejectReason == null || rejectReason.isBlank()) {
            return Result.error(400, "驳回原因不能为空");
        }
        adoptionService.reject(id, rejectReason);
        return Result.success();
    }
}
