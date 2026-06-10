package com.guangruan.plant;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.service.PlantService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class PlantServiceTest {

    @Autowired
    private PlantService plantService;

    @Test
    public void testAddPlant() {
        Plant plant = new Plant();
        plant.setName("绿萝");
        plant.setScientificName("Epipremnum aureum");
        plant.setCategory("观叶植物");
        plant.setStock(50);
        plant.setStatus(1);
        plant.setAdoptionCondition("适合室内养殖");
        plant.setAdoptionCount(0);
        plant.setDescription("绿萝是常见的室内观叶植物");

        boolean result = plantService.save(plant);
        assertTrue(result);
        assertNotNull(plant.getId());
        System.out.println("添加植物成功，ID: " + plant.getId());
    }

    @Test
    public void testQueryPlant() {
        // 查询所有植物
        List<Plant> plants = plantService.list();
        assertNotNull(plants);
        System.out.println("植物总数: " + plants.size());

        // 根据ID查询
        if (!plants.isEmpty()) {
            Plant plant = plantService.getById(plants.get(0).getId());
            assertNotNull(plant);
            System.out.println("查询到植物: " + plant.getName());
        }

        // 条件查询
        LambdaQueryWrapper<Plant> wrapper = new LambdaQueryWrapper<Plant>()
                .like(Plant::getName, "绿");
        List<Plant> filteredPlants = plantService.list(wrapper);
        System.out.println("名称包含'绿'的植物数量: " + filteredPlants.size());
    }

    @Test
    public void testUpdatePlant() {
        // 先添加一个植物
        Plant plant = new Plant();
        plant.setName("测试植物");
        plant.setCategory("测试类别");
        plant.setStock(10);
        plant.setStatus(1);
        plant.setAdoptionCount(0);
        plantService.save(plant);

        // 修改植物信息
        plant.setName("修改后的植物");
        plant.setStock(20);
        boolean result = plantService.updateById(plant);
        assertTrue(result);

        // 验证修改
        Plant updated = plantService.getById(plant.getId());
        assertEquals("修改后的植物", updated.getName());
        assertEquals(20, updated.getStock());
        System.out.println("修改植物成功");
    }

    @Test
    public void testDeletePlant() {
        // 先添加一个植物
        Plant plant = new Plant();
        plant.setName("待删除植物");
        plant.setCategory("测试类别");
        plant.setStock(5);
        plant.setStatus(1);
        plant.setAdoptionCount(0);
        plantService.save(plant);

        Long id = plant.getId();
        boolean result = plantService.removeById(id);
        assertTrue(result);

        // 逻辑删除后查询不到
        Plant deleted = plantService.getById(id);
        assertNull(deleted);
        System.out.println("删除植物成功");
    }
}
