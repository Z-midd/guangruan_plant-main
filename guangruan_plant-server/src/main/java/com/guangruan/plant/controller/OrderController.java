package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.Order;
import com.guangruan.plant.entity.User;
import com.guangruan.plant.mapper.UserMapper;
import com.guangruan.plant.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserMapper userMapper;

    @GetMapping
    public Result<PageResult<Order>> list(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long userId) {
        LambdaQueryWrapper<Order> wrapper = new LambdaQueryWrapper<Order>()
                .orderByDesc(Order::getCreateTime);
        if (status != null && !status.isBlank()) {
            wrapper.eq(Order::getStatus, status);
        }
        if (userId != null) {
            wrapper.eq(Order::getUserId, userId);
        }
        Page<Order> result = orderService.page(new Page<>(page, pageSize), wrapper);
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<Order> getById(@PathVariable Long id) {
        return Result.success(orderService.getById(id));
    }

    @PutMapping("/{id}/process")
    public Result<?> process(@PathVariable Long id) {
        Order order = orderService.getById(id);
        if (order == null) {
            return Result.error(404, "订单不存在");
        }
        if (!"待处理".equals(order.getStatus())) {
            return Result.error(400, "只能处理待处理状态的订单");
        }
        order.setStatus("已完成");
        orderService.updateById(order);
        return Result.success();
    }

    @PutMapping("/{id}/cancel")
    public Result<?> cancel(@PathVariable Long id) {
        Order order = orderService.getById(id);
        if (order == null) {
            return Result.error(404, "订单不存在");
        }
        if (!"待处理".equals(order.getStatus())) {
            return Result.error(400, "只能取消待处理状态的订单");
        }
        order.setStatus("已取消");
        orderService.updateById(order);

        // 退还积分
        User user = userMapper.selectById(order.getUserId());
        if (user != null) {
            user.setPoints(user.getPoints() + order.getPoints());
            userMapper.updateById(user);
        }
        return Result.success();
    }
}
