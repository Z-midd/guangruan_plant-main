package com.guangruan.plant.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.guangruan.plant.common.PageResult;
import com.guangruan.plant.common.Result;
import com.guangruan.plant.entity.*;
import com.guangruan.plant.mapper.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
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
    private final ActivityMapper activityMapper;
    private final ActivityEnrollmentMapper activityEnrollmentMapper;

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
        if (body.getAvatar() != null) user.setAvatar(body.getAvatar());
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

    @Transactional
    @PostMapping("/adoptions")
    public Result<?> applyAdoption(HttpServletRequest request, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(request);
        Long plantId = Long.valueOf(body.get("plantId").toString());
        String reason = body.getOrDefault("reason", "").toString();

        User user = userMapper.selectById(userId);
        Plant plant = plantMapper.selectById(plantId);
        if (plant == null) return Result.error(404, "绿植不存在");
        if (plant.getStock() == null || plant.getStock() <= 0) return Result.error(400, "库存不足");

        // 校验是否已有相同植物的待审核申请
        long duplicateCount = adoptionMapper.selectCount(new LambdaQueryWrapper<Adoption>()
                .eq(Adoption::getUserId, userId)
                .eq(Adoption::getPlantId, plantId)
                .in(Adoption::getStatus, "待审核", "已通过"));
        if (duplicateCount > 0) return Result.error(400, "您已申请过该绿植，请勿重复申请");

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

        // 志愿者直接通过，学生需要审核
        if ("志愿者".equals(user.getRole())) {
            adoption.setStatus("已通过");
            adoption.setReviewTime(LocalDateTime.now());
            // 志愿者直接扣库存、增加领养次数
            if (plant.getStock() > 0) {
                plant.setStock(plant.getStock() - 1);
            }
            plant.setAdoptionCount(plant.getAdoptionCount() + 1);
            plantMapper.updateById(plant);
        } else {
            adoption.setStatus("待审核");
        }

        adoptionMapper.insert(adoption);
        return Result.success(Map.of("orderNo", orderNo, "status", adoption.getStatus()));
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

    @Transactional
    @PutMapping("/orders/{id}/cancel")
    public Result<?> cancelOrder(HttpServletRequest request, @PathVariable Long id) {
        Long userId = getUserId(request);
        Order order = orderMapper.selectById(id);
        if (order == null) return Result.error(404, "订单不存在");
        if (!order.getUserId().equals(userId)) return Result.error(403, "无权操作");
        if (!"待处理".equals(order.getStatus())) return Result.error(400, "只能取消待处理状态的订单");

        order.setStatus("已取消");
        orderMapper.updateById(order);

        // 退还积分
        User user = userMapper.selectById(userId);
        if (user != null) {
            user.setPoints(user.getPoints() + order.getPoints());
            userMapper.updateById(user);
        }
        return Result.success();
    }

    @Transactional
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

        // 写日记奖励积分（志愿者双倍）
        int points = "志愿者".equals(user.getRole()) ? 10 : 5;
        user.setPoints(user.getPoints() + points);
        userMapper.updateById(user);

        return Result.success(Map.of("points", points));
    }

    // ============== 活动报名 ==============
    @Transactional
    @PostMapping("/activities/{id}/enroll")
    public Result<?> enrollActivity(HttpServletRequest request, @PathVariable Long id) {
        Long userId = getUserId(request);
        User user = userMapper.selectById(userId);

        Activity activity = activityMapper.selectById(id);
        if (activity == null) return Result.error(404, "活动不存在");
        if ("关闭".equals(activity.getStatus()) || "取消".equals(activity.getStatus())) {
            return Result.error(400, "活动已结束或已取消");
        }

        // 查重：已报名则不允许重复报名
        long exists = activityEnrollmentMapper.selectCount(
                new LambdaQueryWrapper<ActivityEnrollment>()
                        .eq(ActivityEnrollment::getUserId, userId)
                        .eq(ActivityEnrollment::getActivityId, id));
        if (exists > 0) return Result.error(400, "您已报名该活动，请勿重复报名");

        if (activity.getMaxParticipants() != null &&
            activity.getCurrentParticipants() >= activity.getMaxParticipants()) {
            return Result.error(400, "活动人数已满");
        }

        // 创建报名记录
        ActivityEnrollment enrollment = new ActivityEnrollment();
        enrollment.setActivityId(id);
        enrollment.setActivityTitle(activity.getTitle());
        enrollment.setUserId(userId);
        enrollment.setUserName(user.getName());
        enrollment.setEnrollTime(LocalDateTime.now());
        activityEnrollmentMapper.insert(enrollment);

        // 更新参与人数
        activity.setCurrentParticipants(activity.getCurrentParticipants() + 1);
        activityMapper.updateById(activity);

        // 报名奖励积分（志愿者双倍）
        int points = "志愿者".equals(user.getRole()) ? 20 : 10;
        user.setPoints(user.getPoints() + points);
        userMapper.updateById(user);

        return Result.success(Map.of("points", points));
    }

    @GetMapping("/activities/my")
    public Result<PageResult<ActivityEnrollment>> myActivities(
            HttpServletRequest request,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        Long userId = getUserId(request);
        Page<ActivityEnrollment> result = activityEnrollmentMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<ActivityEnrollment>()
                        .eq(ActivityEnrollment::getUserId, userId)
                        .orderByDesc(ActivityEnrollment::getCreateTime));
        return Result.success(PageResult.of(result.getTotal(), result.getRecords()));
    }

    @GetMapping("/activities/{id}/enrolled")
    public Result<?> checkEnrolled(HttpServletRequest request, @PathVariable Long id) {
        Long userId = getUserId(request);
        long exists = activityEnrollmentMapper.selectCount(
                new LambdaQueryWrapper<ActivityEnrollment>()
                        .eq(ActivityEnrollment::getUserId, userId)
                        .eq(ActivityEnrollment::getActivityId, id));
        return Result.success(Map.of("enrolled", exists > 0));
    }

    @Transactional
    @DeleteMapping("/activities/{id}/cancel")
    public Result<?> cancelEnrollment(HttpServletRequest request, @PathVariable Long id) {
        Long userId = getUserId(request);
        User user = userMapper.selectById(userId);

        ActivityEnrollment enrollment = activityEnrollmentMapper.selectOne(
                new LambdaQueryWrapper<ActivityEnrollment>()
                        .eq(ActivityEnrollment::getUserId, userId)
                        .eq(ActivityEnrollment::getActivityId, id));
        if (enrollment == null) return Result.error(400, "您未报名该活动");

        // 删除报名记录
        activityEnrollmentMapper.deleteById(enrollment.getId());

        // 减少参与人数
        Activity activity = activityMapper.selectById(id);
        if (activity != null && activity.getCurrentParticipants() > 0) {
            activity.setCurrentParticipants(activity.getCurrentParticipants() - 1);
            activityMapper.updateById(activity);
        }

        // 扣除报名奖励积分（志愿者双倍）
        int points = "志愿者".equals(user.getRole()) ? 20 : 10;
        user.setPoints(Math.max(0, user.getPoints() - points));
        userMapper.updateById(user);

        return Result.success(Map.of("points", points));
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
