package com.guangruan.plant.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("adoption")
public class Adoption {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String orderNo;

    private Long plantId;

    private String plantName;

    private Long userId;

    private String userName;

    private String reason;

    private LocalDate applyDate;

    private String status;

    private LocalDateTime reviewTime;

    private String rejectReason;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
