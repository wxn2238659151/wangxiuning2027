/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * MySQL 连接池配置
 */

const wang_path = require('path');
require('dotenv').config({ path: wang_path.join(__dirname, '..', '.env') });
const wang_mysql = require('mysql2/promise');

let wang_dbPool = null;

function wangGetPool() {
  if (!wang_dbPool) {
    wang_dbPool = wang_mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'wangxiuning_db',
      charset: 'utf8mb4',
      allowPublicKeyRetrieval: true,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log('[wang] MySQL 连接池已创建');
  }
  return wang_dbPool;
}

module.exports = { wangGetPool };
