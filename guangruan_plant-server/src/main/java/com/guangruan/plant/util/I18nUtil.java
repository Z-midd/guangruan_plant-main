package com.guangruan.plant.util;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class I18nUtil {

    private static MessageSource messageSource;

    public I18nUtil(MessageSource messageSource) {
        I18nUtil.messageSource = messageSource;
    }

    /**
     * 获取国际化消息
     * @param key 消息key
     * @param args 参数
     * @return 翻译后的消息
     */
    public static String get(String key, Object... args) {
        Locale locale = LocaleContextHolder.getLocale();
        return messageSource.getMessage(key, args, locale);
    }

    /**
     * 翻译数据库中的状态字符串
     * @param status 数据库中的中文状态值
     * @return 翻译后的状态文本
     */
    public static String translateStatus(String status) {
        return switch (status) {
            case "待审核" -> get("adoption.status.pending");
            case "已通过" -> get("adoption.status.approved");
            case "已驳回" -> get("adoption.status.rejected");
            case "开放" -> get("activity.status.open");
            case "关闭" -> get("activity.status.closed");
            case "取消" -> get("activity.status.cancelled");
            case "待处理" -> get("order.status.pending");
            case "已完成" -> get("order.status.completed");
            case "已取消" -> get("order.status.cancelled");
            case "学生" -> get("role.student");
            case "志愿者" -> get("role.volunteer");
            case "上架" -> get("status.on_shelf");
            case "下架" -> get("status.off_shelf");
            case "发布中" -> get("status.published");
            case "草稿" -> get("status.draft");
            case "正常" -> get("status.active");
            case "禁用" -> get("status.disabled");
            case "启用" -> get("status.enabled");
            default -> status;
        };
    }
}
