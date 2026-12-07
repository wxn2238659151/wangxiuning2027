/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * 后端入口：Express + MySQL + 静态托管前端
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { wangGetPool } = require('./config/wang_db');
const wang_articleRoutes = require('./routes/wang_articleRoutes');
const wang_userRoutes = require('./routes/wang_userRoutes');
const wang_attractionRoutes = require('./routes/wang_attractionRoutes');
const wang_tripRoutes = require('./routes/wang_tripRoutes');
const wang_aiRoutes = require('./routes/wang_aiRoutes');
const wang_adminRoutes = require('./routes/wang_adminRoutes');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 9629;

// ==================== 中间件 ====================
app.use(cors());                          // 允许所有跨域
app.use(express.json());                  // 解析 JSON 请求体
app.use(express.urlencoded({ extended: true }));

// ==================== 统一响应格式 ====================
function wangRes(res, code, msg, data) {
  res.json({ code, msg, data: data === undefined ? null : data });
}

// ==================== API 路由 ====================
// 健康检查
app.get('/api/health', (req, res) => {
  wangRes(res, 0, '服务运行正常', {
    name: '王秀宁',
    studentId: '24001010629',
    port: PORT,
    time: new Date().toISOString()
  });
});

// MySQL 连接测试
app.get('/api/db-test', async (req, res) => {
  try {
    const pool = wangGetPool();
    const [rows] = await pool.query('SELECT 1 AS ok');
    wangRes(res, 0, 'MySQL 连接成功', rows[0]);
  } catch (err) {
    console.error('[wang] MySQL 连接失败:', err.message);
    wangRes(res, 1, 'MySQL 连接失败: ' + err.message);
  }
});

// 读取 .env 中的默认数据库账号（密码只在运行时从 .env 读取，不写死在代码里）
app.get('/api/db/config', (req, res) => {
  wangRes(res, 0, '已获取默认数据库配置', {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || ''
  });
});

// 使用页面提交的用户名 / 密码尝试连接 MySQL
app.post('/api/db/connect', async (req, res) => {
  const wang_user = String((req.body && req.body.user) || '').trim();
  const wang_password = String((req.body && req.body.password) || '');
  const wang_host = process.env.DB_HOST || 'localhost';
  const wang_port = parseInt(process.env.DB_PORT, 10) || 3306;
  const wang_dbName = process.env.DB_NAME || '';

  if (!wang_user) {
    return wangRes(res, 1, '数据库用户名不能为空');
  }

  let wang_conn = null;
  try {
    wang_conn = await mysql.createConnection({
      host: wang_host,
      port: wang_port,
      user: wang_user,
      password: wang_password,
      connectTimeout: 5000
    });

    const [wang_verRows] = await wang_conn.query(
      'SELECT VERSION() AS version, USER() AS currentUser, DATABASE() AS currentDatabase'
    );
    const [wang_dbRows] = await wang_conn.query('SHOW DATABASES LIKE ?', [wang_dbName]);

    const wang_info = {
      host: wang_host,
      port: wang_port,
      user: wang_user,
      version: wang_verRows[0].version,
      currentUser: wang_verRows[0].currentUser,
      database: wang_dbName,
      databaseExists: wang_dbRows.length > 0,
      connectTime: new Date().toISOString()
    };
    console.log('[wang] MySQL 连接成功:', wang_info);
    wangRes(res, 0, 'MySQL 连接成功', wang_info);
  } catch (err) {
    console.error('[wang] MySQL 连接失败:', err.code || '', err.message);
    let wang_msg = 'MySQL 连接失败: ' + err.message;
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      wang_msg = '用户名或密码错误，请检查后重试（' + err.message + '）';
    } else if (err.code === 'ECONNREFUSED') {
      wang_msg = '无法连接 MySQL 服务，请确认 MySQL 已启动（' + wang_host + ':' + wang_port + '）';
    }
    wangRes(res, 1, wang_msg);
  } finally {
    if (wang_conn) {
      try { await wang_conn.end(); } catch (e) { /* 忽略关闭异常 */ }
    }
  }
});

// ==================== 数据库初始化（自动建表 + 测试数据） ====================
async function wangInitDatabase() {
  try {
    const pool = wangGetPool();

    // 创建科技新闻表
    const wang_createTableSql = `
      CREATE TABLE IF NOT EXISTS wang_tech_news (
        wang_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '新闻ID',
        wang_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
        wang_summary VARCHAR(500) DEFAULT NULL COMMENT '新闻摘要',
        wang_content TEXT COMMENT '新闻正文',
        wang_category VARCHAR(50) DEFAULT '科技' COMMENT '新闻分类',
        wang_source VARCHAR(100) DEFAULT NULL COMMENT '新闻来源',
        wang_author VARCHAR(50) DEFAULT NULL COMMENT '作者',
        wang_image_url VARCHAR(500) DEFAULT NULL COMMENT '封面图片URL',
        wang_view_count INT DEFAULT 0 COMMENT '浏览量',
        wang_publish_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
        wang_create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        wang_update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        wang_is_top TINYINT DEFAULT 0 COMMENT '是否置顶 0否1是'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';
    `;
    await pool.query(wang_createTableSql);
    console.log('[wang] 表 wang_tech_news 已就绪');

    // 检查是否已有数据，没有则插入测试数据
    const [wang_count] = await pool.query('SELECT COUNT(*) AS cnt FROM wang_tech_news');
    if (wang_count[0].cnt === 0) {
      const wang_insertSql = `
        INSERT INTO wang_tech_news (wang_title, wang_summary, wang_content, wang_category, wang_source, wang_author, wang_image_url, wang_view_count, wang_publish_time, wang_is_top) VALUES
        ('DeepSeek-V4 模型发布：推理能力跃升新台阶', '国产大模型 DeepSeek-V4 今日正式发布，在多项推理基准测试中刷新纪录。', 'DeepSeek-V4 采用全新的稀疏专家架构，参数量达到 671B，在 HumanEval、MBPP 等代码测试中表现卓越，中文理解能力大幅提升。', '人工智能', '科技日报', '张明', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=AI%20neural%20network%20deep%20learning%20futuristic%20blue&image_size=square_hd', 12890, '2026-11-28 09:00:00', 1),
        ('量子计算突破：中国团队实现1000量子比特', '我国科研团队成功研制出1000量子比特的超导量子计算机，标志着量子计算迈入新阶段。', '该团队突破了超导量子比特的相干时间瓶颈，在特定问题上实现了经典计算机亿倍的加速效果，为密码学、药物研发等领域带来革命性影响。', '量子科技', '新华社', '李华', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=quantum%20computer%20qubit%20superconducting%20cryo%20lab&image_size=square_hd', 8560, '2026-11-27 14:30:00', 1),
        ('华为鸿蒙系统全球用户突破8亿', '鸿蒙系统凭借卓越的分布式能力和流畅体验，全球活跃用户数正式突破8亿大关。', '华为 HarmonyOS NEXT 采用完全自主研发的微内核架构，支持多设备无缝协同，应用生态持续完善，已成为全球增长最快的移动操作系统之一。', '操作系统', '新浪科技', '王芳', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=Huawei%20HarmonyOS%20logo%20smartphone%20ecosystem%20connected%20devices&image_size=square_hd', 15230, '2026-11-26 10:15:00', 0),
        ('6G通信技术取得关键里程碑进展', '中国信通院发布6G技术白皮书，太赫兹通信试验速率突破1Tbps。', '6G将融合太赫兹通信、智能超表面、空天地一体化等技术，实现全息通信、数字孪生等全新应用场景，预计2030年前后实现商用部署。', '通信技术', 'C114通信网', '赵强', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=6G%20communication%20tower%20future%20network%20global%20connectivity&image_size=square_hd', 6780, '2026-11-25 16:45:00', 0),
        ('AI大模型重塑生物医药研发流程', '多家药企采用AI辅助药物设计，研发周期从数年缩短至数月。', 'AI大模型通过分析海量蛋白质结构和化合物数据，精准预测药物分子与靶点的结合模式，显著降低研发成本，为罕见病和癌症治疗带来新希望。', '生物医药', '药明康德', '陈博士', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=biotech%20lab%20DNA%20research%20molecules%20pharmaceutical%20innovation&image_size=square_hd', 4320, '2026-11-24 11:20:00', 0),
        ('可控核聚变装置运行时长突破1000秒', 'EAST东方超环再创世界纪录，为人类清洁能源梦想迈出坚实一步。', '中科院等离子体物理研究所团队攻克多项关键技术，使核聚变反应稳定运行时间突破1000秒，离子温度超过1.5亿度，距离商用化目标越来越近。', '清洁能源', '科技新闻网', '刘洋', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=fusion%20reactor%20tokamak%20plasma%20clean%20energy%20future&image_size=square_hd', 9120, '2026-11-23 08:00:00', 0),
        ('Apple Vision Pro 2 正式发布：重量减半', '苹果第二代空间计算设备亮相，佩戴舒适度大幅提升。', 'Vision Pro 2 采用全新铝合金外壳和更轻薄的Micro-OLED屏幕，重量从第一代的600g降至300g，新增眼动追踪和手势控制的增强版支持。', '消费电子', 'MacRumors', 'Michael', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=Apple%20Vision%20Pro%20augmented%20reality%20headset%20glass&image_size=square_hd', 11450, '2026-11-22 20:00:00', 0),
        ('自动驾驶L4级在全国20城开放测试', '百度、小马智行等企业获多地L4自动驾驶测试牌照，智能交通时代加速到来。', '北京市率先开放全无人自动驾驶商业运营，重庆、深圳等城市陆续跟进，自动驾驶出租车已成为市民日常出行的全新选择，技术日臻成熟。', '智能交通', '36氪', '徐婷', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=autonomous%20driving%20self-driving%20car%20sensor%20city%20road&image_size=square_hd', 7890, '2026-11-21 13:30:00', 0),
        ('脑机接口技术让瘫痪患者重获行走能力', '浙江大学团队通过侵入式脑机接口实现脊髓损伤患者的意识控制行走。', '患者通过大脑意念直接控制外骨骼机器人和电刺激装置，成功实现自主行走，为全球数百万脊髓损伤患者带来新的治疗希望。', '神经科技', 'Nature子刊', '周教授', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=brain%20computer%20interface%20neural%20implant%20medical%20breakthrough&image_size=square_hd', 5670, '2026-11-20 09:10:00', 0),
        ('SpaceX星舰完成首次载人轨道试飞', '埃隆·马斯克旗下SpaceX实现星舰载人首飞，商业航天新纪元开启。', '星舰飞船搭载4名宇航员完成近地轨道飞行并成功返回，验证了飞船的载人能力和再入热防护系统，为未来月球和火星载人任务奠定基础。', '商业航天', 'SpaceX官网', 'Elon', 'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=SpaceX%20Starship%20rocket%20launch%20space%20exploration&image_size=square_hd', 18760, '2026-11-19 22:00:00', 0);
      `;
      await pool.query(wang_insertSql);
      console.log('[wang] 已插入 10 条科技新闻测试数据');
    }
  } catch (err) {
    console.error('[wang] 数据库初始化失败:', err.message);
  }
}

// ==================== 科技新闻 API 路由 ====================
// 获取新闻列表（支持分页和分类筛选）
app.get('/api/news', async (req, res) => {
  try {
    const pool = wangGetPool();
    const wang_page = parseInt(req.query.page, 10) || 1;
    const wang_pageSize = parseInt(req.query.pageSize, 10) || 10;
    const wang_category = req.query.category ? String(req.query.category).trim() : '';
    const wang_keyword = req.query.keyword ? String(req.query.keyword).trim() : '';
    const wang_offset = (wang_page - 1) * wang_pageSize;

    let wang_where = '';
    const wang_params = [];
    if (wang_category) {
      wang_where += ' WHERE wang_category = ?';
      wang_params.push(wang_category);
    }
    if (wang_keyword) {
      wang_where += wang_where ? ' AND ' : ' WHERE ';
      wang_where += '(wang_title LIKE ? OR wang_summary LIKE ?)';
      wang_params.push('%' + wang_keyword + '%', '%' + wang_keyword + '%');
    }

    const [wang_countRows] = await pool.query('SELECT COUNT(*) AS total FROM wang_tech_news' + wang_where, wang_params);
    const wang_total = wang_countRows[0].total;

    const [wang_rows] = await pool.query(
      'SELECT wang_id, wang_title, wang_summary, wang_category, wang_source, wang_author, wang_image_url, wang_view_count, wang_publish_time, wang_is_top FROM wang_tech_news' +
      wang_where +
      ' ORDER BY wang_is_top DESC, wang_publish_time DESC LIMIT ? OFFSET ?',
      [...wang_params, wang_pageSize, wang_offset]
    );

    wangRes(res, 0, '获取新闻列表成功', {
      list: wang_rows,
      pagination: { page: wang_page, pageSize: wang_pageSize, total: wang_total }
    });
  } catch (err) {
    console.error('[wang] 获取新闻列表失败:', err.message);
    wangRes(res, 1, '获取新闻列表失败: ' + err.message);
  }
});

// 获取单条新闻详情
app.get('/api/news/:id', async (req, res) => {
  try {
    const pool = wangGetPool();
    const wang_id = parseInt(req.params.id, 10);
    if (!wang_id) return wangRes(res, 1, '无效的新闻ID');

    const [wang_rows] = await pool.query('SELECT * FROM wang_tech_news WHERE wang_id = ?', [wang_id]);
    if (wang_rows.length === 0) return wangRes(res, 1, '新闻不存在');

    // 增加浏览量
    await pool.query('UPDATE wang_tech_news SET wang_view_count = wang_view_count + 1 WHERE wang_id = ?', [wang_id]);

    wangRes(res, 0, '获取新闻详情成功', wang_rows[0]);
  } catch (err) {
    console.error('[wang] 获取新闻详情失败:', err.message);
    wangRes(res, 1, '获取新闻详情失败: ' + err.message);
  }
});

// 获取所有新闻分类
app.get('/api/news/categories', async (req, res) => {
  try {
    const pool = wangGetPool();
    const [wang_rows] = await pool.query(
      'SELECT wang_category AS category, COUNT(*) AS count FROM wang_tech_news GROUP BY wang_category ORDER BY count DESC'
    );
    wangRes(res, 0, '获取分类成功', wang_rows);
  } catch (err) {
    console.error('[wang] 获取分类失败:', err.message);
    wangRes(res, 1, '获取分类失败: ' + err.message);
  }
});

// 图文列表
app.use('/api/articles', wang_articleRoutes);

// 大连旅游：用户 / 景点 / 行程 / AI / 后台管理
app.use('/api/user', wang_userRoutes);
app.use('/api/attractions', wang_attractionRoutes);
app.use('/api/trip', wang_tripRoutes);
app.use('/api/ai', wang_aiRoutes);
app.use('/api/admin', wang_adminRoutes);

// ==================== 静态托管前端 ====================
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ==================== 兜底 404 ====================
app.use((req, res) => {
  wangRes(res, 404, '接口不存在: ' + req.method + ' ' + req.path);
});

// ==================== 启动 ====================
app.listen(PORT, async () => {
  console.log('========================================');
  console.log(' 王秀宁 | 24001010629');
  console.log(' 服务运行: http://localhost:' + PORT);
  console.log(' 前端静态: frontend/');
  console.log(' API 前缀: /api/');
  console.log('========================================');
  // 自动初始化数据库
  await wangInitDatabase();
});
