package com.guangruan.plant.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("activity_enrollment")
public class ActivityEnrollment {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long activityId;

    private String activityTitle;

    private Long userId;

    private String userName;

    private LocalDateTime enrollTime;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
