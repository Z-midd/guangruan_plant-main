-- ============================================
-- 广州软件学院绿植领养与养护管理系统 - 建表脚本
-- ============================================

SET sql_mode = 'ONLY_FULL_GROUP_BY,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

CREATE DATABASE IF NOT EXISTS guangruan_plant
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE guangruan_plant;

-- ============================================
-- 1. 管理员表
-- ============================================
DROP TABLE IF EXISTS `admin`;
CREATE TABLE `admin` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username` VARCHAR(50) NOT NULL COMMENT '用户名',
    `password` VARCHAR(255) NOT NULL COMMENT '密码（BCrypt加密）',
    `name` VARCHAR(50) DEFAULT NULL COMMENT '姓名',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 0禁用',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- ============================================
-- 2. 系统用户表（学生/志愿者）
-- ============================================
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(50) NOT NULL COMMENT '姓名',
    `password` VARCHAR(255) DEFAULT NULL COMMENT '密码（MD5加密）',
    `role` VARCHAR(20) NOT NULL DEFAULT '学生' COMMENT '角色：学生/志愿者',
    `points` INT NOT NULL DEFAULT 0 COMMENT '积分',
    `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    `student_no` VARCHAR(50) DEFAULT NULL COMMENT '学号',
    `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统用户表';

-- ============================================
-- 3. 绿植信息表
-- ============================================
DROP TABLE IF EXISTS `plant`;
CREATE TABLE `plant` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(100) NOT NULL COMMENT '绿植名称',
    `scientific_name` VARCHAR(100) DEFAULT NULL COMMENT '学名',
    `category` VARCHAR(50) NOT NULL COMMENT '所属分类：室内观叶/多肉植物/空气净化/花卉盆栽',
    `stock` INT NOT NULL DEFAULT 0 COMMENT '库存数量',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 0下架',
    `adoption_condition` VARCHAR(100) DEFAULT NULL COMMENT '领养条件（养护要求）',
    `adoption_count` INT NOT NULL DEFAULT 0 COMMENT '领养次数',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图',
    `description` TEXT COMMENT '详细介绍',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='绿植信息表';

-- ============================================
-- 4. 养护知识文章表
-- ============================================
DROP TABLE IF EXISTS `article`;
CREATE TABLE `article` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `title` VARCHAR(200) NOT NULL COMMENT '文章标题',
    `content` MEDIUMTEXT COMMENT '文章正文（富文本）',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图',
    `category` VARCHAR(50) NOT NULL COMMENT '所属分类：养护指南/常见病害/新手必看',
    `author` VARCHAR(50) DEFAULT NULL COMMENT '作者',
    `views` INT NOT NULL DEFAULT 0 COMMENT '浏览量',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1发布中 0草稿',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='养护知识文章表';

-- ============================================
-- 5. 绿植领养申请表
-- ============================================
DROP TABLE IF EXISTS `adoption`;
CREATE TABLE `adoption` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `order_no` VARCHAR(50) NOT NULL COMMENT '申请单号',
    `plant_id` BIGINT NOT NULL COMMENT '绿植ID',
    `plant_name` VARCHAR(100) NOT NULL COMMENT '绿植名称',
    `user_id` BIGINT NOT NULL COMMENT '申请人ID',
    `user_name` VARCHAR(50) NOT NULL COMMENT '申请人姓名',
    `reason` TEXT COMMENT '申请理由',
    `apply_date` DATE NOT NULL COMMENT '申请日期',
    `status` VARCHAR(20) NOT NULL DEFAULT '待审核' COMMENT '状态：待审核/已通过/已驳回',
    `review_time` DATETIME DEFAULT NULL COMMENT '审核时间',
    `reject_reason` VARCHAR(255) DEFAULT NULL COMMENT '驳回原因',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='绿植领养申请表';

-- ============================================
-- 6. 校园活动表
-- ============================================
DROP TABLE IF EXISTS `activity`;
CREATE TABLE `activity` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `title` VARCHAR(200) NOT NULL COMMENT '活动标题',
    `description` TEXT COMMENT '活动描述',
    `detail` MEDIUMTEXT COMMENT '活动详情（富文本）',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图',
    `start_time` DATETIME NOT NULL COMMENT '开始时间',
    `end_time` DATETIME NOT NULL COMMENT '结束时间',
    `location` VARCHAR(200) DEFAULT NULL COMMENT '活动地点',
    `organizer` VARCHAR(50) DEFAULT NULL COMMENT '组织者',
    `max_participants` INT DEFAULT NULL COMMENT '人数上限',
    `current_participants` INT NOT NULL DEFAULT 0 COMMENT '当前参与人数',
    `status` VARCHAR(20) NOT NULL DEFAULT '开放' COMMENT '状态：开放/关闭/取消',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='校园活动表';

-- ============================================
-- 7. 生长日记表
-- ============================================
DROP TABLE IF EXISTS `diary`;
CREATE TABLE `diary` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `user_name` VARCHAR(50) DEFAULT NULL COMMENT '用户姓名',
    `plant_id` BIGINT NOT NULL COMMENT '植物ID',
    `plant_name` VARCHAR(100) DEFAULT NULL COMMENT '植物名称',
    `adoption_id` BIGINT DEFAULT NULL COMMENT '领养记录ID',
    `content` TEXT COMMENT '日记内容',
    `images` VARCHAR(1000) DEFAULT NULL COMMENT '日记图片，多个以逗号分隔',
    `diary_date` DATE NOT NULL COMMENT '日记日期',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='生长日记表';

-- ============================================
-- 8. 积分商品表
-- ============================================
DROP TABLE IF EXISTS `product`;
CREATE TABLE `product` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(200) NOT NULL COMMENT '商品名称',
    `description` TEXT COMMENT '商品描述',
    `image` VARCHAR(255) DEFAULT NULL COMMENT '商品图片',
    `points` INT NOT NULL COMMENT '所需积分',
    `stock` INT NOT NULL DEFAULT 0 COMMENT '库存数量',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 0下架',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分商品表';

-- ============================================
-- 9. 积分兑换订单表
-- ============================================
DROP TABLE IF EXISTS `order_info`;
CREATE TABLE `order_info` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `user_name` VARCHAR(50) DEFAULT NULL COMMENT '用户姓名',
    `product_id` BIGINT NOT NULL COMMENT '商品ID',
    `product_name` VARCHAR(200) DEFAULT NULL COMMENT '商品名称',
    `points` INT NOT NULL COMMENT '消耗积分',
    `status` VARCHAR(20) NOT NULL DEFAULT '待处理' COMMENT '状态：待处理/已完成/已取消',
    `exchange_time` DATETIME DEFAULT NULL COMMENT '兑换时间',
    `deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除：0未删除 1已删除',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分兑换订单表';

-- ============================================
-- 初始数据
-- ============================================
-- 默认管理员账号：admin / admin123
INSERT INTO `admin` (`username`, `password`, `name`, `phone`, `status`) VALUES
('admin', '0192023a7bbd73250516f069df18b500', '系统管理员', '13800000000', 1);

-- 测试用户数据（密码与学号相同，MD5加密）
-- 2021001 的 MD5: 322c6cecbcb12f3357dfb372697532d9
-- 2021002 的 MD5: 445ac03ad48c8be95d0d2a926baf2041
-- 2021003 的 MD5: b36a3a1a626f9681621e01cccf417706
-- 2021004 的 MD5: f7025cf87bcdd7ed20da9effdb2fe27d
INSERT INTO `user` (`name`, `password`, `role`, `points`, `email`, `phone`, `student_no`, `status`) VALUES
('张三', '322c6cecbcb12f3357dfb372697532d9', '学生', 120, 'zhangsan@example.com', '13900000001', '2021001', 1),
('李四', '445ac03ad48c8be95d0d2a926baf2041', '志愿者', 350, 'lisi@example.com', '13900000002', '2021002', 1),
('王五', 'b36a3a1a626f9681621e01cccf417706', '学生', 80, 'wangwu@example.com', '13900000003', '2021003', 1),
('赵六', 'f7025cf87bcdd7ed20da9effdb2fe27d', '学生', 200, 'zhaoliu@example.com', '13900000004', '2021004', 0);

-- 测试绿植数据
INSERT INTO `plant` (`name`, `scientific_name`, `category`, `stock`, `status`, `adoption_condition`, `adoption_count`, `cover_image`, `description`) VALUES
('绿萝', 'Epipremnum aureum', '室内观叶', 50, 1, '勤浇水', 128, '/images/plants/pothos.jpg', '绿萝是常见的室内观叶植物，生命力顽强，适合新手养护。'),
('多肉-桃蛋', 'Graptopetalum amethystinum', '多肉植物', 30, 1, '见干见湿', 86, '/images/plants/succulent.jpg', '桃蛋是多肉植物中的热门品种，叶片饱满，颜色粉嫩。'),
('吊兰', 'Chlorophytum comosum', '空气净化', 40, 1, '普通养护', 95, '/images/plants/spider-plant.jpg', '吊兰是优秀的空气净化植物，能有效吸收甲醛等有害气体。'),
('虎皮兰', 'Sansevieria trifasciata', '室内观叶', 35, 1, '耐旱', 67, '/images/plants/snake-plant.jpg', '虎皮兰耐旱耐阴，是公认的懒人植物。'),
('发财树', 'Pachira aquatica', '室内观叶', 25, 0, '忌积水', 156, '/images/plants/money-tree.jpg', '发财树寓意吉祥，是常见的室内绿植。'),
('月季', 'Rosa chinensis', '花卉盆栽', 20, 1, '勤浇水', 42, '/images/plants/rose.jpg', '月季花色丰富，四季开花，深受师生喜爱。');

-- 测试文章数据
INSERT INTO `article` (`title`, `content`, `cover_image`, `category`, `author`, `views`, `status`) VALUES
('多肉植物夏季养护指南', '<h2>夏季养护要点</h2><p>夏季是多肉植物养护的关键时期，需要注意控水、通风、遮阳等要点...</p>', '/images/articles/succulent-care.jpg', '养护指南', '管理员', 256, 1),
('常见绿植病害识别与防治', '<h2>常见病害</h2><p>绿植常见病害包括叶斑病、根腐病、白粉病等，本文详细介绍识别和防治方法...</p>', '/images/articles/plant-disease.jpg', '常见病害', '管理员', 189, 1),
('新手养花入门必读', '<h2>新手养花基础</h2><p>对于养花新手来说，选择适合的植物、了解基本养护知识非常重要...</p>', '/images/articles/beginner-guide.jpg', '新手必看', '管理员', 512, 1),
('绿萝黄叶原因及解决方法', '<h2>绿萝黄叶</h2><p>绿萝黄叶是常见问题，可能由浇水过多、光照不足、施肥不当等原因引起...</p>', '/images/articles/pothos-yellow.jpg', '养护指南', '管理员', 178, 0);

-- 测试领养申请数据
INSERT INTO `adoption` (`order_no`, `plant_id`, `plant_name`, `user_id`, `user_name`, `reason`, `apply_date`, `status`) VALUES
('AD2024050001', 1, '绿萝', 1, '张三', '希望领养一盆绿萝放在宿舍，改善居住环境。', '2024-05-10', '待审核'),
('AD2024050002', 2, '多肉-桃蛋', 3, '王五', '很喜欢多肉植物，希望能领养一盆。', '2024-05-11', '待审核'),
('AD2024050003', 4, '虎皮兰', 1, '张三', '虎皮兰好养护，适合放在宿舍。', '2024-05-12', '已通过'),
('AD2024050004', 5, '发财树', 3, '王五', '想为宿舍增添绿色。', '2024-05-09', '已驳回');

-- 测试活动数据
INSERT INTO `activity` (`title`, `description`, `detail`, `cover_image`, `start_time`, `end_time`, `location`, `organizer`, `max_participants`, `current_participants`, `status`) VALUES
('春季绿植领养活动', '春季是领养绿植的最佳时机，欢迎同学们踊跃参与。', '<h2>活动详情</h2><p>本次活动将提供多种绿植供同学们领养...</p>', '/images/activities/spring-event.jpg', '2024-05-15 09:00:00', '2024-05-15 17:00:00', '学生活动中心广场', '校团委', 200, 156, '开放'),
('绿植养护知识讲座', '特邀园艺专家讲解绿植养护技巧。', '<h2>讲座内容</h2><p>包括浇水技巧、施肥方法、病虫害防治等...</p>', '/images/activities/lecture.jpg', '2024-05-20 14:00:00', '2024-05-20 16:00:00', '教学楼A101', '园艺协会', 100, 45, '开放'),
('校园绿植摄影大赛', '记录校园绿色，分享美好瞬间。', '<h2>比赛规则</h2><p>拍摄校园内的绿植照片，提交参赛...</p>', '/images/activities/photo-contest.jpg', '2024-04-01 00:00:00', '2024-04-30 23:59:59', '线上', '宣传部', NULL, 89, '关闭');

-- 测试日记数据
INSERT INTO `diary` (`user_id`, `user_name`, `plant_id`, `plant_name`, `adoption_id`, `content`, `diary_date`) VALUES
(1, '张三', 4, '虎皮兰', 3, '今天虎皮兰长出了新叶子，非常开心！浇了少量水，放在窗台晒太阳。', '2024-05-14'),
(1, '张三', 4, '虎皮兰', 3, '虎皮兰状态良好，叶子更加挺拔了。本周只浇了一次水。', '2024-05-21');

-- 测试积分商品数据
INSERT INTO `product` (`name`, `description`, `image`, `points`, `stock`, `status`) VALUES
('自动浇水球', '外出时自动为植物补水，适合短期出行使用。', '/images/products/watering-ball.jpg', 50, 100, 1),
('多肉专用营养土（2kg）', '专为多肉植物配制的营养土，透气性好。', '/images/products/soil.jpg', 80, 50, 1),
('精美手绘花盆', '手绘陶瓷花盆，美观实用。', '/images/products/pot.jpg', 120, 30, 1),
('园艺工具三件套', '包含小铲子、小耙子、喷水壶。', '/images/products/tools.jpg', 60, 80, 0);

-- 测试兑换订单数据
INSERT INTO `order_info` (`user_id`, `user_name`, `product_id`, `product_name`, `points`, `status`, `exchange_time`) VALUES
(1, '张三', 1, '自动浇水球', 50, '待处理', '2024-05-14 10:30:00'),
(2, '李四', 2, '多肉专用营养土（2kg）', 80, '已完成', '2024-05-13 15:20:00'),
(3, '王五', 3, '精美手绘花盆', 120, '待处理', '2024-05-14 09:00:00');

-- ============================================
-- 10. 登录日志表
-- ============================================
DROP TABLE IF EXISTS `login_log`;
CREATE TABLE `login_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username` VARCHAR(50) NOT NULL COMMENT '用户名',
    `ip` VARCHAR(50) DEFAULT NULL COMMENT '登录IP',
    `login_type` VARCHAR(20) NOT NULL COMMENT '登录类型：admin/user',
    `status` TINYINT NOT NULL COMMENT '状态：1成功 0失败',
    `message` VARCHAR(200) DEFAULT NULL COMMENT '提示消息',
    `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '浏览器信息',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_username` (`username`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='登录日志表';

-- ============================================
-- 11. 操作日志表
-- ============================================
DROP TABLE IF EXISTS `operation_log`;
CREATE TABLE `operation_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id` BIGINT DEFAULT NULL COMMENT '操作人ID',
    `username` VARCHAR(50) DEFAULT NULL COMMENT '操作人用户名',
    `user_type` VARCHAR(20) DEFAULT NULL COMMENT '用户类型：admin/user',
    `operation` VARCHAR(100) NOT NULL COMMENT '操作类型',
    `method` VARCHAR(10) DEFAULT NULL COMMENT '请求方法',
    `url` VARCHAR(500) DEFAULT NULL COMMENT '请求URL',
    `params` TEXT COMMENT '请求参数',
    `ip` VARCHAR(50) DEFAULT NULL COMMENT '操作IP',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1成功 0失败',
    `error_msg` TEXT COMMENT '错误消息',
    `duration` INT DEFAULT NULL COMMENT '耗时(ms)',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';
