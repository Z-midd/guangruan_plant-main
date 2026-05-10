package com.guangruan.plant.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plant")
public class Plant {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    private String scientificName;

    private String category;

    private Integer stock;

    private Integer status;

    private String adoptionCondition;

    private Integer adoptionCount;

    private String coverImage;

    private String description;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
