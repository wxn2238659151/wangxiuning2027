<!--
姓名：王秀宁 | 学号：24001010629 |
时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
-->

# 接口文档（追加写入）

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。

---

## GET /api/db/config

- 接口路径：`/api/db/config`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "已获取默认数据库配置",
  "data": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "",
    "database": "wangxiuning_db"
  }
}
```

- 说明：`user` / `password` 在运行时从 `backend/.env` 读取，用于页面表单默认值，不写死在代码中。
- 修改时间：2026-11-30 17:20

---

## POST /api/db/connect

- 接口路径：`/api/db/connect`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "user": "root",
  "password": ""
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "MySQL 连接成功",
  "data": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "version": "8.0.36",
    "currentUser": "root@localhost",
    "database": "wangxiuning_db",
    "databaseExists": true,
    "connectTime": "2026-11-30T09:20:00.000Z"
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "用户名或密码错误，请检查后重试（Access denied for user 'root'@'localhost' (using password: YES)）",
  "data": null
}
```

- 说明：使用页面提交的用户名、密码，配合 `.env` 中的 `DB_HOST` / `DB_PORT` / `DB_NAME` 建立临时连接，校验 `SELECT VERSION()` 并检测目标数据库是否存在，连接用完即关闭。
- 修改时间：2026-11-30 17:20

---

## GET /api/articles

- 接口路径：`/api/articles`
- 完整链接：`http://localhost:9629/api/articles`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "list": [
      {
        "wang_id": 1,
        "wang_title": "人工智能辅助医学影像诊断系统",
        "wang_summary": "融合深度学习与医学影像分析技术，支持肺结节和脑部病灶的智能识别，为临床医生提供辅助诊断参考。",
        "wang_image_url": "https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=realistic%20medical%20AI%20research%20laboratory&image_size=landscape_16_9",
        "wang_category": "人工智能",
        "wang_author": "智能医疗研究团队",
        "wang_views": 1286,
        "wang_published_at": "2026-11-28"
      }
    ],
    "total": 8
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "图文列表获取失败: 数据库错误信息",
  "data": null
}
```

- 修改时间：2026-11-30 16:25

---

## GET /api/news

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 1 | 当前页码 |
| pageSize | int | 否 | 10 | 每页数量 |
| category | string | 否 | 空 | 分类筛选 |
| keyword | string | 否 | 空 | 关键词（匹配标题/摘要） |

- 请求示例：`GET /api/news?page=1&pageSize=6&category=人工智能&keyword=模型`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "list": [
      {
        "wang_id": 1,
        "wang_title": "DeepSeek-V4 模型发布：推理能力跃升新台阶",
        "wang_summary": "国产大模型 DeepSeek-V4 今日正式发布...",
        "wang_category": "人工智能",
        "wang_source": "科技日报",
        "wang_author": "张明",
        "wang_image_url": "https://...",
        "wang_view_count": 12890,
        "wang_publish_time": "2026-11-28T09:00:00.000Z",
        "wang_is_top": 1
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 6,
      "total": 10
    }
  }
}
```

- 说明：置顶新闻自动排在最前，然后按发布时间倒序。
- 修改时间：2026-11-30 23:15

---

## GET /api/news/:id

- 接口路径：`/api/news/:id`
- HTTP 方法：`GET`
- 请求参数（Path）：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 是 | 新闻 ID |

- 请求示例：`GET /api/news/1`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取新闻详情成功",
  "data": {
    "wang_id": 1,
    "wang_title": "DeepSeek-V4 模型发布：推理能力跃升新台阶",
    "wang_summary": "国产大模型 DeepSeek-V4 今日正式发布...",
    "wang_content": "DeepSeek-V4 采用全新的稀疏专家架构...",
    "wang_category": "人工智能",
    "wang_source": "科技日报",
    "wang_author": "张明",
    "wang_image_url": "https://...",
    "wang_view_count": 12891,
    "wang_publish_time": "2026-11-28T09:00:00.000Z",
    "wang_create_time": "2026-11-30T23:10:00.000Z",
    "wang_update_time": "2026-11-30T23:15:00.000Z",
    "wang_is_top": 1
  }
}
```

- 说明：访问详情会自动增加一条浏览量。
- 修改时间：2026-11-30 23:15

---

## GET /api/news/categories

- 接口路径：`/api/news/categories`
- HTTP 方法：`GET`
- 请求参数：无

- 请求示例：`GET /api/news/categories`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取分类成功",
  "data": [
    { "category": "人工智能", "count": 3 },
    { "category": "量子科技", "count": 2 },
    { "category": "操作系统", "count": 1 }
  ]
}
```

- 修改时间：2026-11-30 23:15

---

## POST /api/db/connect（2026-11-30 23:21 变更说明）

- 接口路径：`/api/db/connect`（路径与出入参不变）
- 变更内容：连接参数新增 `allowPublicKeyRetrieval: true`，用于通过 MySQL 8 默认的 `caching_sha2_password` 认证。
- 原因：不开启时，非 TLS 连接会报 `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`，即使账号密码正确也无法连接。
- 同步修改：`backend/config/wang_db.js` 连接池同样增加该参数；`backend/.env` 中 `DB_PASSWORD=root`。
- 验证结果（root / root）：

```json
{
  "code": 0,
  "msg": "MySQL 连接成功",
  "data": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "version": "8.0.46",
    "currentUser": "root@localhost",
    "database": "wangxiuning_db",
    "databaseExists": true,
    "connectTime": "2026-11-30T08:43:15.255Z"
  }
}
```

- 修改时间：2026-11-30 23:21

---

## 2026-12-03 大连旅游移动端：用户 / 景点 / 行程 / AI / 后台接口

<!--
姓名：王秀宁 | 学号：24001010629 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

- 鉴权方式：需要登录的接口请在请求头携带 `Authorization: Bearer <token>` 或 `token: <token>`。
- 未登录：HTTP 401 + `code=401`；无管理员权限：HTTP 403 + `code=403`；业务失败：`code=1`。
- 分页参数：`page` 默认 1，`size` 默认 10，最大 50。

### 1. POST /api/user/register（注册）

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "username": "wang_haifeng",
  "password": "123456",
  "nickname": "海风",
  "preferences": { "海滨": 3, "摄影": 2 }
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "id": 2,
    "user": {
      "id": 2,
      "username": "wang_haifeng",
      "nickname": "海风",
      "avatar": null,
      "role": "user",
      "preferences": { "海滨": 3, "摄影": 2 },
      "createdAt": "2026-12-03T08:54:49.000Z"
    }
  }
}
```

- 说明：用户名 3-20 位（字母/数字/下划线/中文），密码不少于 6 位，用户名唯一。
- 修改时间：2026-12-03

---

### 2. POST /api/user/login（登录）

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{ "username": "wang_haifeng", "password": "123456" }
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJpZCI6OSwidXNlcm5hbWUiOiJ3YW5nX3Rlc3RfYWRtaW4iLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3OTY4OTI5MDczNDh9.ae5e25a3150fdc848eefc51adcc815916d485514c53ec6da1ff4eed4922789fa",
    "user": {
      "id": 2,
      "username": "wang_haifeng",
      "nickname": "海风",
      "role": "user",
      "preferences": { "海滨": 3, "摄影": 2 }
    }
  }
}
```

- 说明：token 为 HMAC-SHA256 签名，有效期 7 天。
- 修改时间：2026-12-03

---

### 3. GET /api/user/info（当前用户信息）

- 接口路径：`/api/user/info`
- HTTP 方法：`GET`
- 请求参数：无（Header 携带 token）
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取用户信息成功",
  "data": {
    "id": 2,
    "username": "wang_haifeng",
    "nickname": "海风",
    "avatar": null,
    "role": "user",
    "preferences": { "海滨": 3, "摄影": 2 },
    "createdAt": "2026-12-03T08:46:53.000Z"
  }
}
```

- 修改时间：2026-12-03

---

### 4. PUT /api/user/preferences（更新偏好）

- 接口路径：`/api/user/preferences`
- HTTP 方法：`PUT`
- 请求参数（JSON，Header 携带 token）：

```json
{ "preferences": { "海滨": 3, "摄影": 2 } }
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "偏好更新成功",
  "data": { "preferences": { "海滨": 3, "摄影": 2 } }
}
```

- 修改时间：2026-12-03

---

### 5. GET /api/attractions/list（景点列表）

- 接口路径：`/api/attractions/list`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 1 | 页码 |
| size | int | 否 | 10 | 每页数量，最大 50 |
| category | string | 否 | 空 | 分类筛选，空或“全部”不过滤 |

- 请求示例：`GET /api/attractions/list?page=1&size=2&category=海滨`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取景点列表成功",
  "data": {
    "total": 10,
    "page": 1,
    "size": 2,
    "list": [
      {
        "wang_id": 3,
        "wang_name": "滨海路",
        "wang_category": "海滨",
        "wang_summary": "依山傍海的景观大道，串联星海广场、老虎滩与棒棰岛的观景胜地。",
        "wang_cover_image": "/images/wang_dalian_binhai_road.jpg",
        "wang_tags": ["海滨", "免费", "骑行", "摄影"],
        "wang_rating": 4.9,
        "wang_views": 27600,
        "wang_ticket_price": "免费",
        "wang_address": "大连市中山区滨海路（星海广场至棒棰岛）"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

### 6. GET /api/attractions/categories（景点分类统计）

- 接口路径：`/api/attractions/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取景点分类成功",
  "data": [
    { "name": "海滨", "value": 4 },
    { "name": "亲子", "value": 3 },
    { "name": "乐园", "value": 1 },
    { "name": "历史", "value": 1 },
    { "name": "海岛", "value": 1 }
  ]
}
```

- 修改时间：2026-12-03

---

### 7. GET /api/attractions/detail（景点详情）

- 接口路径：`/api/attractions/detail`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 是 | 景点 ID |

- 请求示例：`GET /api/attractions/detail?id=1`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取景点详情成功",
  "data": {
    "wang_id": 1,
    "wang_name": "星海广场",
    "wang_category": "海滨",
    "wang_summary": "亚洲最大的城市广场之一，海边喂海鸥与夜景音乐喷泉的浪漫地标。",
    "wang_description": "星海广场位于大连南部海滨……",
    "wang_cover_image": "/images/wang_dalian_xinghai_square.jpg",
    "wang_images": ["/images/wang_dalian_xinghai_square.jpg"],
    "wang_tags": ["海滨", "免费", "摄影", "地标"],
    "wang_address": "大连市沙河口区中山路572号",
    "wang_ticket_price": "免费",
    "wang_open_time": "全天开放",
    "wang_rating": 4.8,
    "wang_views": 25801,
    "wang_created_at": "2026-12-03T08:46:53.000Z"
  }
}
```

- 说明：每次访问浏览量 +1；景点不存在返回 `code=1`。
- 修改时间：2026-12-03

---

### 8. GET /api/attractions/search（景点搜索）

- 接口路径：`/api/attractions/search`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| kw | string | 否 | 空 | 名称/摘要/标签模糊匹配 |
| page | int | 否 | 1 | 页码 |
| size | int | 否 | 10 | 每页数量，最大 50 |

- 请求示例：`GET /api/attractions/search?kw=海&page=1&size=10`
- 响应格式：与景点列表一致，`data` 为 `{ total, page, size, list }`。

```json
{
  "code": 0,
  "msg": "搜索景点成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "wang_id": 3,
        "wang_name": "滨海路",
        "wang_category": "海滨",
        "wang_summary": "依山傍海的景观大道，串联星海广场、老虎滩与棒棰岛的观景胜地。",
        "wang_cover_image": "/images/wang_dalian_binhai_road.jpg",
        "wang_tags": ["海滨", "免费", "骑行", "摄影"],
        "wang_rating": 4.9,
        "wang_views": 27600,
        "wang_ticket_price": "免费",
        "wang_address": "大连市中山区滨海路（星海广场至棒棰岛）"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

### 9. GET /api/trip/list（我的行程列表，需登录）

- 接口路径：`/api/trip/list`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`、`size`（默认 1 / 10，最大 50）；Header 携带 token
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取行程列表成功",
  "data": {
    "total": 1,
    "page": 1,
    "size": 10,
    "list": [
      {
        "wang_id": 9,
        "wang_title": "测试海滨一日游",
        "wang_days": 1,
        "wang_items": [
          { "time": "上午", "spotName": "星海广场", "activity": "海边散步、喂海鸥", "tip": "早晨人少" }
        ],
        "wang_source": "manual",
        "wang_created_at": "2026-12-03T08:55:59.000Z"
      }
    ]
  }
}
```

- 说明：仅返回当前登录用户的行程，`items` 已转数组。
- 修改时间：2026-12-03

---

### 10. POST /api/trip/save（保存行程，需登录）

- 接口路径：`/api/trip/save`
- HTTP 方法：`POST`
- 请求参数（JSON，Header 携带 token）：

```json
{
  "title": "测试海滨一日游",
  "days": 1,
  "source": "manual",
  "items": [
    { "time": "上午", "spotName": "星海广场", "activity": "海边散步、喂海鸥", "tip": "早晨人少" }
  ]
}
```

- 响应格式：

```json
{ "code": 0, "msg": "行程保存成功", "data": { "id": 9 } }
```

- 说明：`items` 必须为数组；`days` 为 1-30 的整数；`source` 取 `llm` 或 `manual`。
- 修改时间：2026-12-03

---

### 11. DELETE /api/trip/:id（删除行程，需登录）

- 接口路径：`/api/trip/:id`
- HTTP 方法：`DELETE`
- 请求参数（Path）：`id` 行程 ID；Header 携带 token
- 请求示例：`DELETE /api/trip/9`
- 响应格式：

```json
{ "code": 0, "msg": "行程删除成功", "data": { "id": 9 } }
```

- 说明：仅能删除自己的行程，管理员可删除任意行程；越权返回 HTTP 403 + `code=403`。
- 修改时间：2026-12-03

---

### 12. POST /api/ai/trip（AI 生成行程，需登录）

- 接口路径：`/api/ai/trip`
- HTTP 方法：`POST`
- 请求参数（JSON，Header 携带 token）：

```json
{
  "spots": [{ "name": "星海广场", "tags": ["海滨", "免费"] }],
  "preferences": { "海滨": 3 },
  "days": 1,
  "pace": "轻松"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "行程生成成功",
  "data": {
    "title": "大连轻松海滨一日游",
    "days": 1,
    "items": [
      {
        "time": "上午",
        "spotName": "星海广场",
        "activity": "漫步百年城雕，远眺跨海大桥，感受海风拂面",
        "tip": "清晨人少，适合拍照，可自带面包喂海鸥"
      },
      {
        "time": "下午",
        "spotName": "滨海路（燕窝岭段）",
        "activity": "沿木栈道慢行，欣赏海岸线风光和礁石",
        "tip": "建议穿舒适鞋子，部分路段坡度较大",
        "supplement": true
      }
    ],
    "source": "llm"
  }
}
```

- 响应格式（解析失败）：`{ "code": 1, "msg": "行程解析失败：JSON 格式不正确", "data": { "raw": "AI 原始文本前 200 字" } }`
- 说明：后端调用硅基流动 `https://api.siliconflow.cn/v1/chat/completions`，60 秒超时；未配置 Key 时返回 `msg='未配置 SILICONFLOW_API_KEY'`。
- 修改时间：2026-12-03

---

### 13. GET /api/admin/stat/overview（后台数据概览，需管理员）

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`
- 请求参数：无（Header 携带管理员 token）
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取数据概览成功",
  "data": {
    "attractionCount": 10,
    "userCount": 8,
    "tripCount": 8,
    "categoryStats": [
      { "name": "海滨", "value": 4 },
      { "name": "亲子", "value": 3 }
    ],
    "recentTrips": [{ "date": "12-03", "count": 8 }]
  }
}
```

- 说明：全部数据来自真实 SQL 聚合；未带 token 返回 HTTP 401 + `code=401`。
- 修改时间：2026-12-03

---

### 14. GET /api/admin/attractions/list（后台景点列表，需管理员）

- 接口路径：`/api/admin/attractions/list`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 1 | 页码 |
| size | int | 否 | 10 | 每页数量，最大 50 |
| kw | string | 否 | 空 | 名称/分类模糊搜索 |

- 请求示例：`GET /api/admin/attractions/list?page=1&size=3&kw=海`
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取景点列表成功",
  "data": {
    "total": 7,
    "page": 1,
    "size": 3,
    "list": [
      {
        "wang_id": 1,
        "wang_name": "星海广场",
        "wang_category": "海滨",
        "wang_summary": "亚洲最大的城市广场之一……",
        "wang_description": "星海广场位于大连南部海滨……",
        "wang_cover_image": "/images/wang_dalian_xinghai_square.jpg",
        "wang_images": ["/images/wang_dalian_xinghai_square.jpg"],
        "wang_tags": ["海滨", "免费", "摄影", "地标"],
        "wang_address": "大连市沙河口区中山路572号",
        "wang_ticket_price": "免费",
        "wang_open_time": "全天开放",
        "wang_rating": 4.8,
        "wang_views": 25801,
        "wang_created_at": "2026-12-03T08:46:53.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

### 15. POST /api/admin/attractions（新增景点，需管理员）

- 接口路径：`/api/admin/attractions`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "name": "测试景点",
  "category": "海滨",
  "summary": "测试摘要",
  "description": "测试详细介绍内容",
  "cover_image": "/images/test.jpg",
  "images": ["/images/test.jpg"],
  "tags": ["测试", "海滨"],
  "address": "大连市测试路1号",
  "ticket_price": "免费",
  "open_time": "全天",
  "rating": 4.2,
  "views": 0
}
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "新增景点成功",
  "data": { "wang_id": 11, "wang_name": "测试景点", "wang_tags": ["测试", "海滨"], "wang_rating": 4.2 }
}
```

- 说明：`name`、`category`、`summary`、`description`、`cover_image` 为必填。
- 修改时间：2026-12-03

---

### 16. PUT /api/admin/attractions/:id（修改景点，需管理员）

- 接口路径：`/api/admin/attractions/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，支持部分字段更新）：

```json
{ "rating": 4.9, "summary": "测试摘要已更新" }
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "修改景点成功",
  "data": { "wang_id": 11, "wang_summary": "测试摘要已更新", "wang_rating": 4.9 }
}
```

- 修改时间：2026-12-03

---

### 17. DELETE /api/admin/attractions/:id（删除景点，需管理员）

- 接口路径：`/api/admin/attractions/:id`
- HTTP 方法：`DELETE`
- 请求参数（Path）：`id`
- 响应格式：

```json
{ "code": 0, "msg": "删除景点成功", "data": { "id": 11 } }
```

- 修改时间：2026-12-03

---

### 18. GET /api/admin/users/list（后台用户列表，需管理员）

- 接口路径：`/api/admin/users/list`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`、`size`（最大 50）、`kw`（用户名/昵称模糊搜索）
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "wang_id": 1,
        "wang_username": "admin",
        "wang_nickname": "管理员",
        "wang_avatar": "/images/wang_avatar_admin.png",
        "wang_role": "admin",
        "wang_preferences": { "海滨": 2, "亲子": 1 },
        "wang_created_at": "2026-12-03T08:46:53.000Z"
      }
    ]
  }
}
```

- 说明：不返回密码字段，`preferences` 已转对象。
- 修改时间：2026-12-03

---

### 19. PUT /api/admin/users/:id（修改用户，需管理员）

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，可部分更新）：

```json
{ "nickname": "海风", "role": "user", "preferences": { "历史": 2 } }
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "修改用户成功",
  "data": { "wang_id": 2, "wang_username": "wang_haifeng", "wang_nickname": "海风", "wang_role": "user", "wang_preferences": { "历史": 2 } }
}
```

- 修改时间：2026-12-03

---

### 20. DELETE /api/admin/users/:id（删除用户，需管理员）

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`
- 请求参数（Path）：`id`
- 响应格式：

```json
{ "code": 0, "msg": "删除用户成功", "data": { "id": 10 } }
```

- 说明：管理员账号禁止删除，返回 `{ "code": 1, "msg": "不能删除管理员账号", "data": null }`。
- 修改时间：2026-12-03

---

### 21. GET /api/admin/trips/list（后台行程列表，需管理员）

- 接口路径：`/api/admin/trips/list`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`、`size`（最大 50）、`kw`（行程标题/用户名模糊搜索）
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取行程列表成功",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "wang_id": 8,
        "wang_user_id": 2,
        "wang_username": "wang_haifeng",
        "wang_nickname": "海风",
        "wang_title": "大连经典三日游",
        "wang_days": 3,
        "wang_items": [
          { "time": "第1天 09:00", "spotName": "星海广场", "activity": "打卡城市地标、海边喂海鸥", "tip": "节假日人多，建议早到" }
        ],
        "wang_source": "llm",
        "wang_created_at": "2026-12-03T08:46:53.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

### 22. DELETE /api/admin/trips/:id（删除行程，需管理员）

- 接口路径：`/api/admin/trips/:id`
- HTTP 方法：`DELETE`
- 请求参数（Path）：`id`
- 响应格式：

```json
{ "code": 0, "msg": "删除行程成功", "data": { "id": 9 } }
```

- 修改时间：2026-12-03

