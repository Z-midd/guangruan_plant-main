package com.guangruan.plant.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("operation_log")
public class OperationLogEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String username;

    private String userType;

    private String operation;

    private String method;

    private String url;

    private String params;

    private String ip;

    private Integer status;

    private String errorMsg;

    private Integer duration;

    private LocalDateTime createTime;
}
