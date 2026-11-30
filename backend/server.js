/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后端入口：Express + MySQL + 静态托管前端
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 629;

// ==================== 中间件 ====================
app.use(cors());                          // 允许所有跨域
app.use(express.json());                  // 解析 JSON 请求体
app.use(express.urlencoded({ extended: true }));

// ==================== MySQL 连接池（懒初始化） ====================
let wang_dbPool = null;
function getWangPool() {
  if (!wang_dbPool) {
    wang_dbPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'wangxiuning_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log('[wang] MySQL 连接池已创建');
  }
  return wang_dbPool;
}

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
    const pool = getWangPool();
    const [rows] = await pool.query('SELECT 1 AS ok');
    wangRes(res, 0, 'MySQL 连接成功', rows[0]);
  } catch (err) {
    console.error('[wang] MySQL 连接失败:', err.message);
    wangRes(res, 1, 'MySQL 连接失败: ' + err.message);
  }
});

// ==================== 静态托管前端 ====================
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ==================== 兜底 404 ====================
app.use((req, res) => {
  wangRes(res, 404, '接口不存在: ' + req.method + ' ' + req.path);
});

// ==================== 启动 ====================
app.listen(PORT, () => {
  console.log('========================================');
  console.log(' 王秀宁 | 24001010629');
  console.log(' 服务运行: http://localhost:' + PORT);
  console.log(' 前端静态: frontend/');
  console.log(' API 前缀: /api/');
  console.log('========================================');
});
