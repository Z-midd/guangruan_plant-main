package com.guangruan.plant.aspect;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.guangruan.plant.annotation.OperationLog;
import com.guangruan.plant.entity.OperationLogEntity;
import com.guangruan.plant.service.LogService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;
import java.time.LocalDateTime;

/**
 * 操作日志切面
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class OperationLogAspect {

    private final LogService logService;
    private final ObjectMapper objectMapper;

    @Around("@annotation(com.guangruan.plant.annotation.OperationLog)")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        long startTime = System.currentTimeMillis();

        // 获取注解信息
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        OperationLog operationLog = method.getAnnotation(OperationLog.class);

        // 构建日志实体
        OperationLogEntity logEntity = new OperationLogEntity();
        logEntity.setOperation(operationLog.operation());
        logEntity.setMethod(signature.getDeclaringTypeName() + "." + method.getName());

        // 获取请求信息
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                logEntity.setUrl(request.getRequestURI());
                logEntity.setIp(getClientIp(request));
                logEntity.setMethod(request.getMethod());

                // 获取用户信息
                String username = (String) request.getAttribute("username");
                String role = (String) request.getAttribute("role");
                Long userId = (Long) request.getAttribute("userId");
                Long adminId = (Long) request.getAttribute("adminId");

                logEntity.setUsername(username);
                logEntity.setUserType(role);
                if ("admin".equals(role)) {
                    logEntity.setUserId(adminId);
                } else {
                    logEntity.setUserId(userId);
                }
            }
        } catch (Exception e) {
            log.warn("获取请求信息失败", e);
        }

        // 获取请求参数
        try {
            Object[] args = joinPoint.getArgs();
            String params = objectMapper.writeValueAsString(args);
            logEntity.setParams(params.length() > 500 ? params.substring(0, 500) + "..." : params);
        } catch (Exception e) {
            log.warn("序列化参数失败", e);
        }

        Object result = null;
        try {
            result = joinPoint.proceed();
            logEntity.setStatus(1);
            return result;
        } catch (Throwable e) {
            logEntity.setStatus(0);
            logEntity.setErrorMsg(e.getMessage());
            throw e;
        } finally {
            long endTime = System.currentTimeMillis();
            logEntity.setDuration((int) (endTime - startTime));
            logEntity.setCreateTime(LocalDateTime.now());
            logService.saveOperationLog(logEntity);
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // 多个代理时取第一个
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
