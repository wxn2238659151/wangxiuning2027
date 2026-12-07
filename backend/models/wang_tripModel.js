/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 行程数据模型
 */

const { wangGetPool } = require('../config/wang_db');

// 当前用户行程总数
async function wangCountTripsByUser(wang_userId) {
  const [wang_rows] = await wangGetPool().query(
    'SELECT COUNT(*) AS total FROM wang_trips WHERE wang_user_id = ?',
    [wang_userId]
  );
  return wang_rows[0].total;
}

// 当前用户行程分页
async function wangListTripsByUser(wang_userId, wang_limit, wang_offset) {
  const [wang_rows] = await wangGetPool().query(
    `SELECT wang_id, wang_user_id, wang_title, wang_days, wang_items, wang_source, wang_created_at
     FROM wang_trips WHERE wang_user_id = ?
     ORDER BY wang_created_at DESC, wang_id DESC LIMIT ? OFFSET ?`,
    [wang_userId, wang_limit, wang_offset]
  );
  return wang_rows;
}

// 新增行程
async function wangCreateTrip(wang_data) {
  const [wang_result] = await wangGetPool().query(
    `INSERT INTO wang_trips (wang_user_id, wang_title, wang_days, wang_items, wang_source)
     VALUES (?, ?, ?, ?, ?)`,
    [wang_data.userId, wang_data.title, wang_data.days, wang_data.items, wang_data.source]
  );
  return wang_result.insertId;
}

// 按 ID 查询行程
async function wangFindTripById(wang_id) {
  const [wang_rows] = await wangGetPool().query(
    'SELECT * FROM wang_trips WHERE wang_id = ? LIMIT 1',
    [wang_id]
  );
  return wang_rows[0] || null;
}

// 删除行程
async function wangDeleteTrip(wang_id) {
  const [wang_result] = await wangGetPool().query('DELETE FROM wang_trips WHERE wang_id = ?', [wang_id]);
  return wang_result.affectedRows;
}

// 全部行程总数（后台）
async function wangCountAllTrips(wang_keyword) {
  let wang_sql = 'SELECT COUNT(*) AS total FROM wang_trips t LEFT JOIN wang_users u ON t.wang_user_id = u.wang_id';
  const wang_params = [];
  if (wang_keyword) {
    wang_sql += ' WHERE t.wang_title LIKE ? OR u.wang_username LIKE ?';
    wang_params.push('%' + wang_keyword + '%', '%' + wang_keyword + '%');
  }
  const [wang_rows] = await wangGetPool().query(wang_sql, wang_params);
  return wang_rows[0].total;
}

// 全部行程分页（后台，联表用户名）
async function wangListAllTrips(wang_keyword, wang_limit, wang_offset) {
  let wang_sql = `SELECT t.wang_id, t.wang_user_id, t.wang_title, t.wang_days, t.wang_items,
      t.wang_source, t.wang_created_at, u.wang_username, u.wang_nickname
    FROM wang_trips t LEFT JOIN wang_users u ON t.wang_user_id = u.wang_id`;
  const wang_params = [];
  if (wang_keyword) {
    wang_sql += ' WHERE t.wang_title LIKE ? OR u.wang_username LIKE ?';
    wang_params.push('%' + wang_keyword + '%', '%' + wang_keyword + '%');
  }
  wang_sql += ' ORDER BY t.wang_created_at DESC, t.wang_id DESC LIMIT ? OFFSET ?';
  wang_params.push(wang_limit, wang_offset);
  const [wang_rows] = await wangGetPool().query(wang_sql, wang_params);
  return wang_rows;
}

// 最近 7 天行程数量（后台统计）
async function wangRecentTripStats() {
  const [wang_rows] = await wangGetPool().query(
    `SELECT DATE_FORMAT(wang_created_at, '%m-%d') AS date, COUNT(*) AS count
     FROM wang_trips
     WHERE wang_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(wang_created_at, '%m-%d')
     ORDER BY MIN(wang_created_at) ASC`
  );
  return wang_rows;
}

module.exports = {
  wangCountTripsByUser,
  wangListTripsByUser,
  wangCreateTrip,
  wangFindTripById,
  wangDeleteTrip,
  wangCountAllTrips,
  wangListAllTrips,
  wangRecentTripStats
};
