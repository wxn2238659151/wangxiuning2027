/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户数据模型
 */

const { wangGetPool } = require('../config/wang_db');

// 按用户名查询（含密码，仅用于登录校验）
async function wangFindUserByUsername(wang_username) {
  const [wang_rows] = await wangGetPool().query(
    'SELECT * FROM wang_users WHERE wang_username = ? LIMIT 1',
    [wang_username]
  );
  return wang_rows[0] || null;
}

// 按 ID 查询
async function wangFindUserById(wang_id) {
  const [wang_rows] = await wangGetPool().query(
    'SELECT * FROM wang_users WHERE wang_id = ? LIMIT 1',
    [wang_id]
  );
  return wang_rows[0] || null;
}

// 创建用户，返回新用户 ID
async function wangCreateUser(wang_data) {
  const [wang_result] = await wangGetPool().query(
    `INSERT INTO wang_users (wang_username, wang_password, wang_nickname, wang_role, wang_preferences)
     VALUES (?, ?, ?, 'user', ?)`,
    [wang_data.username, wang_data.password, wang_data.nickname, wang_data.preferences]
  );
  return wang_result.insertId;
}

// 更新用户偏好
async function wangUpdateUserPreferences(wang_id, wang_preferences) {
  const [wang_result] = await wangGetPool().query(
    'UPDATE wang_users SET wang_preferences = ? WHERE wang_id = ?',
    [wang_preferences, wang_id]
  );
  return wang_result.affectedRows;
}

// 后台：用户总数
async function wangCountUsers(wang_keyword) {
  let wang_sql = 'SELECT COUNT(*) AS total FROM wang_users';
  const wang_params = [];
  if (wang_keyword) {
    wang_sql += ' WHERE wang_username LIKE ? OR wang_nickname LIKE ?';
    wang_params.push('%' + wang_keyword + '%', '%' + wang_keyword + '%');
  }
  const [wang_rows] = await wangGetPool().query(wang_sql, wang_params);
  return wang_rows[0].total;
}

// 后台：用户分页列表（不含密码）
async function wangListUsers(wang_keyword, wang_limit, wang_offset) {
  let wang_sql = `SELECT wang_id, wang_username, wang_nickname, wang_avatar, wang_role, wang_preferences, wang_created_at
    FROM wang_users`;
  const wang_params = [];
  if (wang_keyword) {
    wang_sql += ' WHERE wang_username LIKE ? OR wang_nickname LIKE ?';
    wang_params.push('%' + wang_keyword + '%', '%' + wang_keyword + '%');
  }
  wang_sql += ' ORDER BY wang_id ASC LIMIT ? OFFSET ?';
  wang_params.push(wang_limit, wang_offset);
  const [wang_rows] = await wangGetPool().query(wang_sql, wang_params);
  return wang_rows;
}

// 后台：更新用户（仅 nickname / role / preferences）
async function wangUpdateUser(wang_id, wang_fields) {
  const wang_sets = [];
  const wang_params = [];
  const wang_columns = {
    nickname: 'wang_nickname',
    role: 'wang_role',
    preferences: 'wang_preferences'
  };
  Object.keys(wang_columns).forEach((wang_key) => {
    if (wang_fields[wang_key] !== undefined) {
      wang_sets.push(wang_columns[wang_key] + ' = ?');
      wang_params.push(wang_fields[wang_key]);
    }
  });
  if (wang_sets.length === 0) return 0;
  wang_params.push(wang_id);
  const [wang_result] = await wangGetPool().query(
    'UPDATE wang_users SET ' + wang_sets.join(', ') + ' WHERE wang_id = ?',
    wang_params
  );
  return wang_result.affectedRows;
}

// 后台：删除用户
async function wangDeleteUser(wang_id) {
  const [wang_result] = await wangGetPool().query('DELETE FROM wang_users WHERE wang_id = ?', [wang_id]);
  return wang_result.affectedRows;
}

module.exports = {
  wangFindUserByUsername,
  wangFindUserById,
  wangCreateUser,
  wangUpdateUserPreferences,
  wangCountUsers,
  wangListUsers,
  wangUpdateUser,
  wangDeleteUser
};
