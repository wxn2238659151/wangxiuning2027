# Tasks

- [x] Task 1: 项目基础与规则更新
  - [x] SubTask 1.1: 更新 `AGENTS.md`，补充移动端旅游项目目录约定、`wang_` 命名、资源本地化、无 CDN 约束
  - [x] SubTask 1.2: 更新 `README.md`：项目概况、技术架构（Express + MySQL + 原生前端）、本地运行步骤、页面清单
  - [x] SubTask 1.3: 追加 `wangxiuning_prompt.md` 记录本次规划提示词

- [x] Task 2: 数据库设计与建表
  - [x] SubTask 2.1: 设计 `wang_users`（用户名、加盐密码、昵称、角色、偏好标签 JSON）、`wang_attractions`（名称、分类、摘要、详情、封面、图集、标签、地址、票价、开放时间、评分、浏览量）、`wang_trips`（用户、标题、天数、行程 JSON、来源）
  - [x] SubTask 2.2: 在 `wangxiuning_db` 建 3 张表，每表插入 ≥8 条真实大连景点/用户/行程测试数据
  - [x] SubTask 2.3: 将全部 SQL 与测试数据追加到 `backend/wang_database.md`

- [x] Task 3: 后端基础设施与用户模块
  - [x] SubTask 3.1: 在 `backend/.env` 增加 `TOKEN_SECRET`、`SILICONFLOW_API_KEY`，更新 `.gitignore`
  - [x] SubTask 3.2: 实现统一响应、token 生成/校验中间件、管理员鉴权中间件
  - [x] SubTask 3.3: 实现注册、登录、用户信息、偏好更新接口（密码 scrypt 加盐哈希）

- [x] Task 4: 景点与搜索模块
  - [x] SubTask 4.1: 实现 `GET /api/attractions/list`（分页 + 分类筛选）、`GET /api/attractions/categories`
  - [x] SubTask 4.2: 实现 `GET /api/attractions/detail`、`GET /api/attractions/search`
  - [x] SubTask 4.3: 追加接口文档到 `backend/wang_interface.md`

- [x] Task 5: 行程与 AI 模块
  - [x] SubTask 5.1: 实现 `GET /api/trip/list`、`POST /api/trip/save`、`DELETE /api/trip/:id`（需 token）
  - [x] SubTask 5.2: 实现 `POST /api/ai/trip`：后端组装 prompt，代理硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，返回结构化 JSON
  - [x] SubTask 5.3: 追加接口文档到 `backend/wang_interface.md`

- [x] Task 6: 后台管理接口
  - [x] SubTask 6.1: 景点管理：列表（搜索 + 分页）、新增、修改、删除
  - [x] SubTask 6.2: 用户管理：列表（搜索 + 分页）、修改、删除
  - [x] SubTask 6.3: 行程管理：列表（搜索 + 分页）、删除
  - [x] SubTask 6.4: `GET /api/admin/stat/overview` 返回分类数量、行程数、用户数等图表数据
  - [x] SubTask 6.5: 全部管理接口接入鉴权，追加接口文档

- [x] Task 7: 移动端公共框架与本地素材
  - [x] SubTask 7.1: 新建 `frontend/css/wang_main.css`（移动端变量、页头、页脚、卡片、按钮、骨架屏）
  - [x] SubTask 7.2: 新建 `frontend/js/wang_common.js`（请求封装、token 读写、登录态、Toast、返回顶部）
  - [x] SubTask 7.3: 生成/整理本地景点图片到 `frontend/images/`，本地 SVG 图标到 `frontend/fonts/`，确认无 CDN

- [ ] Task 8: 前台核心页面（首页 / 列表 / 详情 / 搜索）
  - [ ] SubTask 8.1: 首页 `index.html`：轮播图、分类 tab、猜你喜欢、页脚
  - [ ] SubTask 8.2: 列表页 `list.html`：分类筛选、卡片列表、分页
  - [ ] SubTask 8.3: 详情页 `detail.html`：URL 传参 id、详情渲染、相似景点、加入行程
  - [ ] SubTask 8.4: 搜索页 `search.html`：关键词搜索、搜索历史

- [x] Task 9: 前台用户页面（登录 / 注册 / 我的 / 关于）
  - [x] SubTask 9.1: 登录页与注册页，正则校验、密码强度、提交接口
  - [x] SubTask 9.2: 「我的」`profile.html`：用户信息、偏好标签云、行程篮、AI 行程生成与时间轴、**管理端首页入口**
  - [x] SubTask 9.3: 关于大连 `about.html`：静态介绍与页面导航

- [x] Task 10: 后台管理页面
  - [x] SubTask 10.1: `admin/index.html` 仪表盘（ECharts 分类数量 + 行程数）
  - [x] SubTask 10.2: `admin/attractions.html` 景点 CRUD（搜索 + 分页 + 弹层表单）
  - [x] SubTask 10.3: `admin/users.html`、`admin/trips.html` 管理页
  - [x] SubTask 10.4: 后台登录态校验，未登录跳转登录页

- [ ] Task 11: 推荐算法、交互与动画
  - [ ] SubTask 11.1: 实现 `frontend/js/wang_recommend.js` 加权 Jaccard 推荐
  - [ ] SubTask 11.2: 实现轮播、tab、搜索过滤、滚动监听、localStorage 收藏/行程篮、表单校验 ≥6 个 JS 效果
  - [ ] SubTask 11.3: 实现 transition、animation、Canvas 海浪/粒子 ≥3 处动画

- [ ] Task 12: 联调、记录与验证
  - [ ] SubTask 12.1: 启动后端，逐个验证接口并追加 `wang_interface.md`
  - [ ] SubTask 12.2: 浏览器验证移动端 8 页、后台 4 页、AI 行程、管理端入口
  - [ ] SubTask 12.3: 检查无 CDN、文件头注释、`wang_` 命名、控制台日志
  - [ ] SubTask 12.4: 按功能粒度执行 Git 提交

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3、4、5、6 依赖 Task 2
- Task 7 依赖 Task 3（登录态约定）
- Task 8、9 依赖 Task 4、7
- Task 10 依赖 Task 6、7
- Task 11 依赖 Task 8
- Task 12 依赖 Task 8、9、10、11
- Task 5.2 与 Task 10 可并行（均依赖 Task 3）
