package com.guangruan.plant;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@MapperScan("com.guangruan.plant.mapper")
@EnableAsync
public class GuangruanPlantApplication {

    public static void main(String[] args) {
        SpringApplication.run(GuangruanPlantApplication.class, args);
    }
}
