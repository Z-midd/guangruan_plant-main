package com.guangruan.plant;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.guangruan.plant.entity.Adoption;
import com.guangruan.plant.entity.Plant;
import com.guangruan.plant.service.AdoptionService;
import com.guangruan.plant.service.PlantService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class AdoptionServiceTest {

    @Autowired
    private AdoptionService adoptionService;

    @Autowired
    private PlantService plantService;

    @Test
    public void testAddAdoption() {
        // 先创建一个植物
        Plant plant = new Plant();
        plant.setName("多肉植物");
        plant.setScientificName("Succulent");
        plant.setCategory("多肉植物");
        plant.setStock(30);
        plant.setStatus(1);
        plant.setAdoptionCondition("适合新手养殖");
        plant.setAdoptionCount(0);
        plant.setDescription("多肉植物易于养护");
        plantService.save(plant);

        // 创建领养申请
        Adoption adoption = new Adoption();
        adoption.setOrderNo("ADO-2026-001");
        adoption.setPlantId(plant.getId());
        adoption.setPlantName(plant.getName());
        adoption.setUserId(1L);
        adoption.setUserName("张三");
        adoption.setReason("喜欢多肉植物，想领养一盆");
        adoption.setApplyDate(LocalDate.now());
        adoption.setStatus("待审核");

        boolean result = adoptionService.save(adoption);
        assertTrue(result);
        assertNotNull(adoption.getId());
        System.out.println("添加领养申请成功，ID: " + adoption.getId());
    }

    @Test
    public void testQueryAdoption() {
        // 查询所有领养申请
        List<Adoption> adoptions = adoptionService.list();
        assertNotNull(adoptions);
        System.out.println("领养申请总数: " + adoptions.size());

        // 条件查询
        LambdaQueryWrapper<Adoption> wrapper = new LambdaQueryWrapper<Adoption>()
                .eq(Adoption::getStatus, "待审核");
        List<Adoption> pendingAdoptions = adoptionService.list(wrapper);
        System.out.println("待审核的领养申请数量: " + pendingAdoptions.size());
    }

    @Test
    public void testApproveAdoption() {
        // 创建植物
        Plant plant = new Plant();
        plant.setName("仙人掌");
        plant.setScientificName("Cactaceae");
        plant.setCategory("多肉植物");
        plant.setStock(20);
        plant.setStatus(1);
        plant.setAdoptionCondition("耐旱易养");
        plant.setAdoptionCount(0);
        plant.setDescription("仙人掌是常见的室内植物");
        plantService.save(plant);

        // 创建领养申请
        Adoption adoption = new Adoption();
        adoption.setOrderNo("ADO-2026-002");
        adoption.setPlantId(plant.getId());
        adoption.setPlantName(plant.getName());
        adoption.setUserId(2L);
        adoption.setUserName("李四");
        adoption.setReason("想在办公室养一盆仙人掌");
        adoption.setApplyDate(LocalDate.now());
        adoption.setStatus("待审核");
        adoptionService.save(adoption);

        // 记录初始领养次数
        Plant beforePlant = plantService.getById(plant.getId());
        int beforeCount = beforePlant.getAdoptionCount();

        // 审批通过
        adoptionService.approve(adoption.getId());

        // 验证领养申请状态已更新
        Adoption approved = adoptionService.getById(adoption.getId());
        assertEquals("已通过", approved.getStatus());
        assertNotNull(approved.getReviewTime());

        // 验证植物领养次数已增加（多表关联操作）
        Plant afterPlant = plantService.getById(plant.getId());
        assertEquals(beforeCount + 1, afterPlant.getAdoptionCount());
        System.out.println("审批通过成功，植物领养次数已更新");
    }

    @Test
    public void testRejectAdoption() {
        // 创建植物
        Plant plant = new Plant();
        plant.setName("兰花");
        plant.setScientificName("Orchidaceae");
        plant.setCategory("观赏花卉");
        plant.setStock(10);
        plant.setStatus(1);
        plant.setAdoptionCondition("需要定期浇水");
        plant.setAdoptionCount(0);
        plant.setDescription("兰花是高雅的观赏植物");
        plantService.save(plant);

        // 创建领养申请
        Adoption adoption = new Adoption();
        adoption.setOrderNo("ADO-2026-003");
        adoption.setPlantId(plant.getId());
        adoption.setPlantName(plant.getName());
        adoption.setUserId(3L);
        adoption.setUserName("王五");
        adoption.setApplyDate(LocalDate.now());
        adoption.setStatus("待审核");
        adoptionService.save(adoption);

        // 驳回申请
        adoptionService.reject(adoption.getId(), "养殖条件不符合要求");

        // 验证状态已更新
        Adoption rejected = adoptionService.getById(adoption.getId());
        assertEquals("已驳回", rejected.getStatus());
        assertEquals("养殖条件不符合要求", rejected.getRejectReason());
        assertNotNull(rejected.getReviewTime());
        System.out.println("驳回申请成功");
    }

    @Test
    public void testDeleteAdoption() {
        // 创建植物
        Plant plant = new Plant();
        plant.setName("吊兰");
        plant.setScientificName("Chlorophytum comosum");
        plant.setCategory("观叶植物");
        plant.setStock(25);
        plant.setStatus(1);
        plant.setAdoptionCondition("适合室内养殖");
        plant.setAdoptionCount(0);
        plant.setDescription("吊兰是常见的室内植物");
        plantService.save(plant);

        // 创建领养申请
        Adoption adoption = new Adoption();
        adoption.setOrderNo("ADO-2026-004");
        adoption.setPlantId(plant.getId());
        adoption.setPlantName(plant.getName());
        adoption.setUserId(4L);
        adoption.setUserName("赵六");
        adoption.setApplyDate(LocalDate.now());
        adoption.setStatus("待审核");
        adoptionService.save(adoption);

        Long id = adoption.getId();

        // 删除申请
        boolean result = adoptionService.removeById(id);
        assertTrue(result);

        // 逻辑删除后查询不到
        Adoption deleted = adoptionService.getById(id);
        assertNull(deleted);
        System.out.println("删除领养申请成功");
    }

    @Test
    public void testMultiTableQuery() {
        // 多表关联查询：查询所有植物及其领养申请数量
        List<Plant> plants = plantService.list();
        for (Plant plant : plants) {
            LambdaQueryWrapper<Adoption> wrapper = new LambdaQueryWrapper<Adoption>()
                    .eq(Adoption::getPlantId, plant.getId());
            long count = adoptionService.count(wrapper);
            System.out.println("植物: " + plant.getName() + ", 领养申请数量: " + count);
        }
    }
}
