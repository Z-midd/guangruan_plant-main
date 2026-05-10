package com.guangruan.plant;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.guangruan.plant.mapper")
public class GuangruanPlantApplication {

    public static void main(String[] args) {
        SpringApplication.run(GuangruanPlantApplication.class, args);
    }
}
