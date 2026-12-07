# 大连旅游景点介绍网页（移动端）Spec

## Why
当前项目只有通用演示页（articles / news / database），与《高级网页设计I》三级项目题目不符。需要按实验指导书要求，把项目规划为移动端「大连旅游景点介绍网页」，形成完整的前台 8 页、后台管理、真实数据库、接口、LLM 能力与推荐算法闭环。

## What Changes
- 前端整体改造为移动端旅游站点（`frontend/`，视口 `viewport`，最大宽度 480px 居中）。
- 新增 8 个前台页面：首页、景点列表、景点详情、搜索、登录、注册、我的、关于大连。
- 在「我的」页面中增加**管理端首页入口**：显示并可点击 `http://localhost:629/admin/index.html`。
- 新增后台管理端（`frontend/admin/`）：仪表盘 + 景点 / 用户 / 行程 3 个实体管理（列表、搜索、分页、增删改）。
- 后端新增旅游业务模块（MVC）：景点、用户、行程、AI 行程、后台统计与 CRUD 接口，统一 `{ code, msg, data }` 响应。
- 新增 3 张 MySQL 表：`wang_users`、`wang_attractions`、`wang_trips`，每表写入 ≥8 条真实业务测试数据。
- 接入 LLM：后端代理硅基流动 `deepseek-ai/DeepSeek-V4-Flash` 生成结构化行程，API Key 仅存 `backend/.env`，不暴露前端。
- 前端实现加权 Jaccard 标签推荐算法（「猜你喜欢」、相似景点）。
- **不删除**原有演示页与演示接口（articles / news / database），仅将新首页替换为旅游主题，避免破坏已有内容。

## Impact
- Affected specs: 移动端页面结构与交互、数据接口、后台管理、鉴权、LLM 调用、推荐算法、资源本地化。
- Affected code:
  - `frontend/index.html`（改为旅游首页）、`frontend/css/`、`frontend/js/`、`frontend/images/`、`frontend/fonts/`
  - 新增 `frontend/list.html`、`detail.html`、`search.html`、`login.html`、`register.html`、`profile.html`、`about.html`
  - 新增 `frontend/admin/index.html`、`attractions.html`、`users.html`、`trips.html`
  - `backend/server.js`、新增 `backend/routes|controllers|models` 下的 `wang_attraction*`、`wang_user*`、`wang_trip*`、`wang_admin*`、`wang_ai*`
  - `backend/.env`（新增 `SILICONFLOW_API_KEY`、`TOKEN_SECRET`）
  - `backend/wang_database.md`、`backend/wang_interface.md`、`wangxiuning_prompt.md`（追加）
  - `AGENTS.md`、`README.md`（更新为旅游项目说明）

## ADDED Requirements

### Requirement: 移动端前台页面
系统 SHALL 提供不少于 8 个结构完整（页头、主体、页脚）的移动端前台页面，均设置 `viewport`，统一引用 `frontend/css/wang_main.css` 与姓名拼音命名的样式。

#### Scenario: 页面完整可访问
- **WHEN** 访问 `/index.html`、`/list.html`、`/detail.html`、`/search.html`、`/login.html`、`/register.html`、`/profile.html`、`/about.html`
- **THEN** 每页均返回 200，包含页头、主体、页脚，且在 375px–480px 视口下无横向滚动

#### Scenario: 首页内容
- **WHEN** 打开首页
- **THEN** 展示轮播图、景点分类 tab、「猜你喜欢」推荐卡片、页脚导航

### Requirement: 景点数据与接口
系统 SHALL 提供基于 MySQL 的景点数据，并通过 RESTful 接口返回统一 JSON。

#### Scenario: 列表分页
- **WHEN** 请求 `GET /api/attractions/list?page=1&size=10&category=海滨`
- **THEN** 返回 `{ code: 0, msg, data: { total, list } }`，list 含封面、名称、分类、标签、评分、浏览量

#### Scenario: 详情 URL 传参
- **WHEN** 访问 `detail.html?id=3` 并请求 `GET /api/attractions/detail?id=3`
- **THEN** 页面用 `URLSearchParams` 解析 id 并渲染详情，详情内容多于列表项

#### Scenario: 搜索
- **WHEN** 请求 `GET /api/attractions/search?kw=海&page=1`
- **THEN** 返回名称/摘要/标签匹配的景点分页结果

### Requirement: 登录注册与鉴权
系统 SHALL 实现注册、登录、登录态保持与接口鉴权，密码使用加盐哈希存储。

#### Scenario: 注册与登录
- **WHEN** 用户在注册页提交合法用户名与密码，随后登录
- **THEN** 返回 token，前端存入 localStorage，刷新后仍保持登录态

#### Scenario: 未登录拦截
- **WHEN** 未携带或携带无效 token 请求 `/api/admin/*` 管理接口
- **THEN** 返回 `code: 401`，后台页面跳转登录页

### Requirement: 后台管理
系统 SHALL 提供后台管理端，覆盖景点、用户、行程 3 个实体的列表、搜索、分页、新增、编辑、删除，并提供真实数据驱动的仪表盘图表。

#### Scenario: 实体增删改查
- **WHEN** 管理员在后台新增/编辑/删除一条景点
- **THEN** 列表即时刷新，前台景点列表与详情同步变化

#### Scenario: 仪表盘
- **WHEN** 打开 `/admin/index.html`
- **THEN** ECharts 图表展示各分类景点数量与行程保存数，数据来自 `GET /api/admin/stat/overview`

### Requirement: 我的页面管理端入口
系统 SHALL 在「我的」页面（`profile.html`）中提供可点击的管理端首页地址入口。

#### Scenario: 入口可见可跳转
- **WHEN** 登录后打开「我的」页面
- **THEN** 页面显示管理端首页地址 `http://localhost:629/admin/index.html`，点击可跳转

### Requirement: LLM 行程生成
系统 SHALL 通过后端代理调用大模型，把用户已选景点与偏好生成结构化行程。

#### Scenario: 生成行程
- **WHEN** 已登录用户在「我的」中选好景点并点击「AI 帮我规划」
- **THEN** 后端调用 `deepseek-ai/DeepSeek-V4-Flash` 返回 JSON 行程，前端渲染为时间轴卡片，可保存到 `wang_trips`

#### Scenario: 密钥不暴露
- **WHEN** 查看前端源码与网络请求
- **THEN** 不出现 API Key，所有 LLM 请求均经 `/api/ai/trip` 转发

### Requirement: 推荐算法与交互动效
系统 SHALL 在前端实现标签加权 Jaccard 推荐算法，并实现 ≥6 个 JS 效果与 ≥3 处动画。

#### Scenario: 猜你喜欢
- **WHEN** 用户有偏好标签或收藏行为
- **THEN** 首页「猜你喜欢」按相似度排序展示推荐景点；无偏好时降级为热门景点

#### Scenario: 动效
- **WHEN** 浏览页面
- **THEN** 至少包含 CSS transition、CSS animation、Canvas 动画各 1 处，并有轮播、tab、搜索、滚动监听、本地存储、表单校验等 JS 效果

### Requirement: 资源本地化与记录
系统 SHALL 使用本地图片、图标、字体，不引用任何 CDN，并持续追加维护接口、数据库与提示词记录。

#### Scenario: 无 CDN
- **WHEN** 全局搜索 `http://` / `https://`（除本地接口外）
- **THEN** 页面资源无外链 CDN

#### Scenario: 文档可重建
- **WHEN** 依据 `backend/wang_database.md` 在新环境执行 SQL
- **THEN** 可完整重建 3 张表及测试数据
