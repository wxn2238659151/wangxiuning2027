<!--
姓名：王秀宁 | 学号：24001010629 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 大连旅游景点介绍网页（移动端）

- **学号**：24001010629
- **姓名**：王秀宁
- **项目类别**：自选
- **项目名称**：大连旅游景点介绍网页

---

## 项目概况

面向手机浏览器的「大连旅游景点介绍网页」，以移动端优先的方式展示大连热门景点、分类浏览、关键词搜索、景点详情，并提供用户注册登录、偏好设置、AI 行程规划与后台管理功能。前台最大宽度 480px 居中显示，所有图片、图标、字体均本地化，不依赖任何 CDN。

## 技术架构

| 层级 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（移动端，viewport + 最大宽度 480px 居中） |
| 后端 | Node.js + Express（RESTful + MVC，端口 9629，`express.static` 托管前端） |
| 数据库 | MySQL `wangxiuning_db`，字符集 utf8mb4 |
| 大模型 | 硅基流动 DeepSeek-V4-Flash（后端代理，密钥仅存 `backend/.env`） |

## 目录结构

```
24001010629-王秀宁/
├── backend/                     # 后端（Node.js + Express）
│   ├── server.js                # Express 入口，端口 9629
│   ├── config/                  # 数据库连接等配置
│   ├── controllers/             # MVC 控制器
│   ├── models/                  # 数据访问层
│   ├── routes/                  # 接口路由（前缀 /api/）
│   ├── .env                     # 数据库等凭据（已加入 .gitignore）
│   ├── wang_database.md         # 数据库建表与测试数据（可重建）
│   └── wang_interface.md        # 接口文档
├── frontend/                    # 前端静态资源（由 express.static 托管）
│   ├── index.html               # 首页
│   ├── list.html                # 景点列表
│   ├── detail.html              # 景点详情
│   ├── search.html              # 搜索
│   ├── login.html               # 登录
│   ├── register.html            # 注册
│   ├── profile.html             # 我的（含管理端入口）
│   ├── about.html               # 关于大连
│   ├── admin/                   # 后台管理端
│   │   ├── index.html           # 仪表盘
│   │   ├── attractions.html     # 景点管理
│   │   ├── users.html           # 用户管理
│   │   └── trips.html           # 行程管理
│   ├── css/                     # 样式
│   ├── js/                      # 脚本
│   ├── images/                  # 本地景点照片
│   └── fonts/                   # 本地图标
├── AGENTS.md                    # 开发规则
├── wangxiuning_prompt.md        # 提示词记录（追加）
└── README.md
```

## 页面清单

| 端 | 页面 | 说明 |
| --- | --- | --- |
| 前台 | `index.html` | 首页：轮播图、分类 tab、「猜你喜欢」推荐 |
| 前台 | `list.html` | 景点列表：分类筛选 + 分页 |
| 前台 | `detail.html` | 景点详情：URL 传参 `id`、图集、相似景点 |
| 前台 | `search.html` | 搜索：关键词匹配名称/摘要/标签 |
| 前台 | `login.html` | 登录 |
| 前台 | `register.html` | 注册 |
| 前台 | `profile.html` | 我的：用户信息、偏好标签、行程篮、AI 行程、管理端入口 |
| 前台 | `about.html` | 关于大连 |
| 后台 | `admin/index.html` | 仪表盘（ECharts 统计图表） |
| 后台 | `admin/attractions.html` | 景点增删改查（搜索 + 分页） |
| 后台 | `admin/users.html` | 用户管理 |
| 后台 | `admin/trips.html` | 行程管理 |

## 本地运行

```bash
# 1. 安装后端依赖（首次）
cd backend
npm install

# 2. 启动后端服务（同时托管 frontend 静态文件）
npm start

# 3. 浏览器访问（建议切换为手机视口）
http://localhost:9629
```

- 前台入口：`http://localhost:9629/index.html`
- 后台入口：`http://localhost:9629/admin/index.html`（「我的」页面中也可点击进入）

## 接口说明

- 所有接口统一前缀 `/api/`，端口固定 `9629`。
- 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败。
- 示例：`GET /api/attractions/list?page=1&size=10&category=海滨`、`GET /api/attractions/detail?id=1`、`GET /api/attractions/search?kw=海`。

## 数据库配置

数据库凭据仅存放在 `backend/.env`（已被 `.gitignore` 忽略），示例变量名：

```
DB_USER=...
DB_PASSWORD=...
DB_HOST=localhost
DB_NAME=wangxiuning_db
```

建表与测试数据见 `backend/wang_database.md`，可独立重建数据库。

## 命名规范

所有 CSS 类名、JS 变量 / 函数名、数据库表名与字段一律以 `wang_` 开头。
