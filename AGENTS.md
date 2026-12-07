<!--
姓名：王秀宁 | 学号：24001010629 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 项目开发规则

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase 和 eecharts 可以用）
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 629（学号后 3 位），
  并以 `express.static` 托管 `frontend/` 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`
- 数据库：MySQL（用户名 root、密码：），二选一，另外一个删除
- 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、
  `DB_HOST`、`DB_NAME`），不得出现在代码或 AGENTS.md 中；
  `.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `wang_` 开头
- 每个文件头部包含注释块：
  姓名：王秀宁 | 学号：24001010629 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `wangxiuning_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `backend/wang_interface.md`：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- `backend/wang_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，
  `code=0` 表示成功，非 0 表示失败

## 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` /
  `console.error`）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；
  文件名包含 `detail` 的页面除外
- 图标从 `iconfont/` 目录中选择并下载到 `frontend/fonts/` 目录
- 根据页面需要寻找合适的图片并下载到 `frontend/images/` 目录；
  图片文件名不得包含汉字，命名需有意义（如 `doctor-avatar.png`）

## 大连旅游移动端项目补充约定

- 项目名称：**大连旅游景点介绍网页**（移动端）。
- 移动端适配：每个页面必须声明 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`，
  页面内容最大宽度 `480px` 并水平居中，在 375px–480px 视口下不得出现横向滚动。
- 前台 8 个页面（`frontend/`）：
  1. `index.html` 首页（轮播、分类、猜你喜欢）
  2. `list.html` 景点列表
  3. `detail.html` 景点详情（URL 传参 `id`）
  4. `search.html` 搜索
  5. `login.html` 登录
  6. `register.html` 注册
  7. `profile.html` 我的（含管理端首页入口 `http://localhost:629/admin/index.html`）
  8. `about.html` 关于大连
- 后台管理页面（`frontend/admin/`）：
  1. `index.html` 仪表盘
  2. `attractions.html` 景点管理
  3. `users.html` 用户管理
  4. `trips.html` 行程管理
- 所有图片、图标、字体、脚本、样式必须本地化，**禁止引用任何 CDN 外链**（ECharts 使用本地文件）。
- 照片统一放在 `frontend/images/`，图标统一放在 `frontend/fonts/`。
- 所有接口以 `/api/` 为前缀，端口固定 `629`，后端用 `express.static` 托管 `frontend/`。
- 数据库：MySQL `wangxiuning_db`，字符集 `utf8mb4`，凭据仅存 `backend/.env`。
