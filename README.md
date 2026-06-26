# 🌿 广软绿植 - 绿植领养与养护管理系统

广州软件学院绿植领养与养护管理系统，支持学生/志愿者领养绿植、参与活动、积分兑换等功能。

## 📸 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 19 + TypeScript + Tailwind CSS + Framer Motion + Vite |
| **后端** | Spring Boot 3.3.5 + Java 21 + MyBatis-Plus 3.5.7 |
| **数据库** | MySQL 8.0 |
| **认证** | JWT (jjwt 0.12.6) |
| **国际化** | react-i18next (前端) + Spring MessageSource (后端) |
| **构建** | Maven + npm |

## 🚀 快速启动

### 环境要求

- Java 21+
- Node.js 16+
- MySQL 8.0
- Maven 3.6+

### 1. 数据库初始化

```bash
mysql -u root -p < guangruan_plant-server/src/main/resources/db/init.sql
```

数据库配置（默认）：`localhost:3306/guangruan_plant`，用户名 `root`，密码 `123456`

### 2. 启动后端

```bash
cd guangruan_plant-server
mvn spring-boot:run
```

后端运行在 `http://localhost:8080`

### 3. 启动前端

```bash
cd guangruan_plant-client
npm install
npm run dev
```

前端运行在 `http://localhost:3000`

## 👥 测试账号

### 客户端（学生）

| 账号 | 密码 | 角色 |
|------|------|------|
| 2021001 | 2021001 | 学生 |
| 2021003 | 2021003 | 学生 |

### 客户端（志愿者）

| 账号 | 密码 | 角色 |
|------|------|------|
| 2021002 | 2021002 | 志愿者 |

### 管理后台

| 账号 | 密码 |
|------|------|
| admin | admin123 |

## 🎯 功能模块

### 客户端

| 模块 | 功能 |
|------|------|
| 🏠 首页 | 搜索、通知、分类入口、热门绿植推荐、精彩活动、养护百科 |
| 🌱 领养广场 | 绿植列表、分类筛选、搜索、查看详情、申请领养 |
| 📅 校园活动 | 活动列表、查看详情、报名参与 |
| 📝 我的活动 | 已报名活动管理、查看报名状态 |
| 📖 养护百科 | 文章搜索、分类筛选、文章详情 |
| 🛒 积分商城 | 商品列表、积分兑换、兑换记录 |
| 👤 个人中心 | 资料编辑、头像上传、消息通知、领养记录、日记管理、积分兑换记录 |

### 管理后台

| 模块 | 功能 |
|------|------|
| 📊 数据看板 | 统计卡片、领养趋势图表、热门绿植排行 |
| 🌱 绿植管理 | CRUD、搜索、上下架、图片上传 |
| 📋 领养审核 | 审批通过/驳回、按状态筛选 |
| 📖 文章管理 | CRUD、搜索、发布/草稿、图片上传 |
| 📅 活动管理 | CRUD、状态管理、图片上传 |
| 👥 用户管理 | 用户列表、启用/禁用 |
| 🛒 兑换管理 | 订单处理/取消 |
| 🎁 商品管理 | CRUD、上下架、图片上传 |
| 📝 日记管理 | 查看/删除 |
| 🔒 安全日志 | 登录日志、操作日志查询 |

## 💡 积分系统

### 获取积分

| 途径 | 积分 | 志愿者双倍 |
|------|------|-----------|
| 领养植物通过 | +10 | +20 |
| 写生长日记 | +5 | +10 |
| 参与活动报名 | +10 | +20 |

### 消耗积分

| 途径 | 积分 |
|------|------|
| 积分商城兑换商品 | -N |
| 取消兑换订单 | +N（退还） |

## 🔐 角色权限

### 学生
- 申请领养（需审核）
- 参与活动
- 积分兑换
- 写日记

### 志愿者
- 直接领养（免审核）
- 双倍积分奖励
- 管理端访问权限
- 审核领养申请

### 管理员
- 完整管理权限
- 审核领养/订单
- 管理所有数据

## 📁 项目结构

```
guangruan_plant-main/
├── guangruan_plant-client/          # 前端 React 项目
│   ├── src/
│   │   ├── api/                     # API 接口封装
│   │   ├── client/pages/            # 客户端页面
│   │   ├── components/              # 公共组件
│   │   ├── i18n/                    # 国际化资源 (zh-CN / en-US)
│   │   └── store/                   # 状态管理
│   └── public/images/               # 静态图片资源
├── guangruan_plant-main/            # 管理后台 React 项目
│   └── src/
│       ├── api/                     # API 接口封装
│       ├── pages/                   # 管理页面
│       ├── components/              # 公共组件（含 LanguageSwitch）
│       ├── i18n/                    # 国际化资源
│       └── store/                   # 状态管理
├── guangruan_plant-server/          # 后端 Spring Boot 项目
│   └── src/main/java/.../
│       ├── controller/              # 控制器
│       ├── entity/                  # 实体类
│       ├── mapper/                  # MyBatis 接口
│       ├── service/                 # 业务逻辑
│       ├── annotation/              # 自定义注解（操作日志）
│       ├── aspect/                  # AOP 切面
│       ├── config/                  # 配置类（含 I18nConfig）
│       └── util/                    # 工具类（含 I18nUtil）
└── README.md
```

## 🔧 API 接口

### 公开接口
- `POST /api/auth/login` - 管理员登录
- `POST /api/auth/register` - 管理员注册
- `POST /api/client/auth/login` - 用户登录
- `POST /api/client/auth/register` - 用户注册

### 客户端接口（需 user token）
- `GET/PUT /api/client/profile` - 个人资料
- `GET /api/client/adoptions/my` - 我的领养
- `POST /api/client/adoptions` - 提交领养申请
- `POST /api/client/activities/{id}/enroll` - 活动报名
- `GET/POST /api/client/diaries/my` - 我的日记
- `GET /api/client/orders/my` - 我的订单
- `POST /api/client/orders` - 创建兑换订单
- `PUT /api/client/orders/{id}/cancel` - 取消订单

### 文件上传
- `POST /api/upload` - 上传图片（dir: plants/articles/activities/products/avatars）

### 日志接口（需 admin token）
- `GET /api/logs/login` - 登录日志列表
- `GET /api/logs/operation` - 操作日志列表

## 🌍 国际化

系统支持中英文切换，前端和后端均已适配：
- **前端**：基于 react-i18next，语言切换组件 `LanguageSwitch` 可一键切换
- **后端**：基于 Spring `MessageSource`，通过 `I18nUtil` 获取国际化消息

## 📝 更新日志

### v1.1 (2026-06-10)
- ✅ 完整积分系统（获取+消耗+退还）
- ✅ 志愿者特权（直接领养/双倍积分/管理权限）
- ✅ 活动报名功能（真实API+积分奖励）
- ✅ 通知系统（领养/兑换状态通知）
- ✅ 本地图片上传（绿植/文章/活动/商品/头像）
- ✅ 密码修改功能（客户端+管理端）
- ✅ 管理后台重新设计（渐变卡片/新侧边栏）
- ✅ 客户端页面优化（科普/商城/导航栏）
- ✅ 前后端Bug修复（权限/积分/字段匹配）

### v1.0 (2026-06-09)
- ✅ 基础框架搭建
- ✅ 客户端核心页面（首页/领养/科普/商城/个人中心）
- ✅ 管理后台基础功能
- ✅ JWT 认证系统
- ✅ 数据库设计与初始化

---

**广州软件学院 © 2024** | Designed with 💚
