# 高校科研成果展示与管理平台

- **学号**：24001010629
- **姓名**：王秀宁
- **项目类别**：模仿

---

## 项目简介

高校科研成果展示与管理平台，提供科研成果的分类浏览、数据可视化分析、个人成果管理等功能。

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript |
| 后端 | Node.js + Express |
| 数据库 | MySQL |

## 目录结构

```
24001010629-王秀宁/
├── backend/               # 后端
│   ├── server.js          # Express 入口
│   ├── .env               # 数据库凭据（已加入 .gitignore）
│   └── package.json
├── frontend/              # 前端（由 express.static 托管）
│   ├── index.html         # 首页导航
│   ├── css/
│   ├── js/
│   ├── fonts/
│   └── images/
├── .gitignore
├── AGENTS.md              # 开发规则
└── README.md
```

## 快速开始

```bash
# 1. 进入后端目录安装依赖（首次）
cd backend
cnpm i

# 2. 启动后端服务（同时托管前端静态文件）
node server.js

# 3. 浏览器访问
http://localhost:629
```

## API 接口（前缀 /api/）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务健康检查 |
| GET | `/api/db-test` | MySQL 连接测试 |

## 数据库配置

编辑 `backend/.env`：

```
DB_USER=root
DB_PASSWORD=
DB_HOST=localhost
DB_NAME=wangxiuning_db
```

## 命名规范

所有 CSS 类名、JS 变量 / 函数名、数据库表名与字段一律以 `wang_` 开头。
