/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * 图文数据模型
 */

const { wangGetPool } = require('../config/wang_db');

async function wangFindAllArticles() {
  const [wang_rows] = await wangGetPool().query(
    `SELECT
      wang_id,
      wang_title,
      wang_summary,
      wang_image_url,
      wang_category,
      wang_author,
      wang_views,
      DATE_FORMAT(wang_published_at, '%Y-%m-%d') AS wang_published_at
    FROM wang_articles
    ORDER BY wang_published_at DESC, wang_id DESC`
  );
  return wang_rows;
}

module.exports = { wangFindAllArticles };
