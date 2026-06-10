package com.guangruan.plant.config;

import com.guangruan.plant.util.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(401);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":401,\"message\":\"未授权，请先登录\",\"data\":null}");
            return false;
        }

        try {
            String token = authHeader.substring(7);
            Claims claims = JwtUtil.parseToken(token);
            String role = claims.get("role", String.class);
            Long subjectId = Long.parseLong(claims.getSubject());
            String username = claims.get("username", String.class);

            // 设置用户信息到 request
            if ("admin".equals(role)) {
                request.setAttribute("adminId", subjectId);
            } else {
                request.setAttribute("userId", subjectId);
            }
            request.setAttribute("username", username);
            request.setAttribute("role", role);

            // 路径级角色权限校验
            String uri = request.getRequestURI();
            String method = request.getMethod();

            // 上传接口：允许所有已认证用户
            if (uri.startsWith("/api/upload")) {
                return true;
            }

            // 客户端专属接口：允许 user 和 volunteer 角色（志愿者也有管理权限）
            if (uri.startsWith("/api/client") && !"user".equals(role) && !"volunteer".equals(role)) {
                response.setStatus(403);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":403,\"message\":\"权限不足，需要普通用户权限\",\"data\":null}");
                return false;
            }

            // 管理端专属接口（用户管理、订单管理、管理员管理）：需要 admin 或 volunteer
            boolean isManagedResource = uri.startsWith("/api/users") || uri.startsWith("/api/orders")
                    || uri.startsWith("/api/admins") || uri.startsWith("/api/adoptions")
                    || uri.startsWith("/api/diaries");
            if (isManagedResource && !"admin".equals(role) && !"volunteer".equals(role)) {
                response.setStatus(403);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":403,\"message\":\"权限不足，需要管理员或志愿者权限\",\"data\":null}");
                return false;
            }

            return true;
        } catch (Exception e) {
            response.setStatus(401);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":401,\"message\":\"token无效或已过期\",\"data\":null}");
            return false;
        }
    }
}
