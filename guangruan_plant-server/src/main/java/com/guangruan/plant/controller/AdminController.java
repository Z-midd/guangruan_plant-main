package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.Admin;
import com.guangruan.plant.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/admins")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public Result<Map<String, Object>> dashboard() {
        return Result.success(adminService.dashboardStats());
    }

    @GetMapping
    public Result<PageResult<Admin>> list(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<Admin> wrapper = new LambdaQueryWrapper<Admin>()
                .orderByDesc(Admin::getCreateTime);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Admin::getUsername, keyword).or().like(Admin::getName, keyword);
        }
        Page<Admin> result = adminService.page(new Page<>(page, pageSize), wrapper);
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<Admin> getById(@PathVariable Long id) {
        return Result.success(adminService.getById(id));
    }

    @PostMapping
    public Result<?> create(@RequestBody Admin admin) {
        admin.setId(null);
        if (admin.getPassword() != null && !admin.getPassword().isBlank()) {
            admin.setPassword(DigestUtils.md5DigestAsHex(admin.getPassword().getBytes(StandardCharsets.UTF_8)));
        }
        adminService.save(admin);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody Admin admin) {
        admin.setId(id);
        // 密码不为空时才更新密码
        if (admin.getPassword() != null && !admin.getPassword().isBlank()) {
            admin.setPassword(DigestUtils.md5DigestAsHex(admin.getPassword().getBytes(StandardCharsets.UTF_8)));
        } else {
            admin.setPassword(null);
        }
        adminService.updateById(admin);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        adminService.removeById(id);
        return Result.success();
    }

    @PutMapping("/{id}/status")
    public Result<?> toggleStatus(@PathVariable Long id) {
        Admin admin = adminService.getById(id);
        if (admin == null) {
            return Result.error(404, "管理员不存在");
        }
        admin.setStatus(admin.getStatus() == 1 ? 0 : 1);
        adminService.updateById(admin);
        return Result.success();
    }
}
