package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.*;
import com.guangruan.plant.mapper.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
public class ClientController {

    private final UserMapper userMapper;
    private final AdoptionMapper adoptionMapper;
    private final OrderMapper orderMapper;
    private final DiaryMapper diaryMapper;
    private final PlantMapper plantMapper;
    private final ProductMapper productMapper;

    private Long getUserId(HttpServletRequest request) {
        return (Long) request.getAttribute("userId");
    }

    // ============== 个人资料 ==============
    @GetMapping("/profile")
    public Result<User> profile(HttpServletRequest request) {
        return Result.success(userMapper.selectById(getUserId(request)));
    }

    @PutMapping("/profile")
    public Result<?> updateProfile(HttpServletRequest request, @RequestBody User body) {
        Long userId = getUserId(request);
        User user = userMapper.selectById(userId);
        if (user == null) return Result.error(404, "用户不存在");
        if (body.getName() != null) user.setName(body.getName());
        if (body.getEmail() != null) user.setEmail(body.getEmail());
        if (body.getPhone() != null) user.setPhone(body.getPhone());
        userMapper.updateById(user);
        return Result.success(user);
    }

    // ============== 领养申请 ==============
    @GetMapping("/adoptions/my")
    public Result<PageResult<Adoption>> myAdoptions(
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        Long userId = getUserId(request);
        Page<Adoption> result = adoptionMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<Adoption>().eq(Adoption::getUserId, userId).orderByDesc(Adoption::getCreateTime));
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @PostMapping("/adoptions")
    public Result<?> applyAdoption(HttpServletRequest request, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(request);
        Long plantId = Long.valueOf(body.get("plantId").toString());
        String reason = body.getOrDefault("reason", "").toString();

        User user = userMapper.selectById(userId);
        Plant plant = plantMapper.selectById(plantId);
        if (plant == null) return Result.error(404, "绿植不存在");
        if (plant.getStock() == null || plant.getStock() <= 0) return Result.error(400, "库存不足");

        // 生成单号
        String orderNo = "AD" + System.currentTimeMillis();

        Adoption adoption = new Adoption();
        adoption.setOrderNo(orderNo);
        adoption.setPlantId(plantId);
        adoption.setPlantName(plant.getName());
        adoption.setUserId(userId);
        adoption.setUserName(user.getName());
        adoption.setReason(reason);
        adoption.setApplyDate(LocalDate.now());
        adoption.setStatus("待审核");
        adoptionMapper.insert(adoption);

        return Result.success(Map.of("orderNo", orderNo));
    }

    // ============== 兑换订单 ==============
    @GetMapping("/orders/my")
    public Result<PageResult<Order>> myOrders(
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        Long userId = getUserId(request);
        Page<Order> result = orderMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<Order>().eq(Order::getUserId, userId).orderByDesc(Order::getCreateTime));
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @PostMapping("/orders")
    public Result<?> createOrder(HttpServletRequest request, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(request);
        Long productId = Long.valueOf(body.get("productId").toString());

        User user = userMapper.selectById(userId);
        Product p = productMapper.selectById(productId);
        if (p == null) return Result.error(404, "商品不存在");
        if (p.getStock() <= 0) return Result.error(400, "库存不足");
        if (user.getPoints() < p.getPoints()) return Result.error(400, "积分不足");

        // 扣积分
        user.setPoints(user.getPoints() - p.getPoints());
        userMapper.updateById(user);

        // 扣库存
        p.setStock(p.getStock() - 1);
        productMapper.updateById(p);

        Order order = new Order();
        order.setUserId(userId);
        order.setUserName(user.getName());
        order.setProductId(productId);
        order.setProductName(p.getName());
        order.setPoints(p.getPoints());
        order.setStatus("待处理");
        order.setExchangeTime(LocalDateTime.now());
        orderMapper.insert(order);

        return Result.success();
    }

    // ============== 生长日记 ==============
    @GetMapping("/diaries/my")
    public Result<PageResult<Diary>> myDiaries(
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        Long userId = getUserId(request);
        Page<Diary> result = diaryMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<Diary>().eq(Diary::getUserId, userId).orderByDesc(Diary::getCreateTime));
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @PostMapping("/diaries")
    public Result<?> createDiary(HttpServletRequest request, @RequestBody Diary diary) {
        Long userId = getUserId(request);
        diary.setUserId(userId);
        User user = userMapper.selectById(userId);
        diary.setUserName(user.getName());
        if (diary.getDiaryDate() == null) diary.setDiaryDate(LocalDate.now());
        diaryMapper.insert(diary);
        return Result.success();
    }

    // ============== 统计数据 ==============
    @GetMapping("/stats")
    public Result<?> clientStats(HttpServletRequest request) {
        Long userId = getUserId(request);
        long adoptionCount = adoptionMapper.selectCount(new LambdaQueryWrapper<Adoption>().eq(Adoption::getUserId, userId));
        long diaryCount = diaryMapper.selectCount(new LambdaQueryWrapper<Diary>().eq(Diary::getUserId, userId));
        long orderCount = orderMapper.selectCount(new LambdaQueryWrapper<Order>().eq(Order::getUserId, userId));
        User user = userMapper.selectById(userId);
        return Result.success(Map.of(
                "adoptionCount", adoptionCount,
                "diaryCount", diaryCount,
                "orderCount", orderCount,
                "points", user.getPoints()
        ));
    }
}
