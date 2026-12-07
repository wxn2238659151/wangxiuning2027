/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户控制器（注册 / 登录 / 信息 / 偏好）
 */

const { wangFindUserByUsername, wangFindUserById, wangCreateUser, wangUpdateUserPreferences } = require('../models/wang_userModel');
const { wangSignToken, wangHashPassword, wangVerifyPassword } = require('../utils/wang_token');
const { wangRes, wangParseObject } = require('../utils/wang_common');

// 输出用户信息（不含密码）
function wangFormatUser(wang_row) {
  return {
    id: wang_row.wang_id,
    username: wang_row.wang_username,
    nickname: wang_row.wang_nickname,
    avatar: wang_row.wang_avatar,
    role: wang_row.wang_role,
    preferences: wangParseObject(wang_row.wang_preferences),
    createdAt: wang_row.wang_created_at
  };
}

// 注册
async function wangRegister(wang_req, wang_res) {
  try {
    const wang_body = wang_req.body || {};
    const wang_username = String(wang_body.username || '').trim();
    const wang_password = String(wang_body.password || '');
    const wang_nickname = String(wang_body.nickname || '').trim() || wang_username;

    if (!/^[\w\u4e00-\u9fa5]{3,20}$/.test(wang_username)) {
      return wangRes(wang_res, 1, '用户名需为 3-20 位字母、数字、下划线或中文');
    }
    if (wang_password.length < 6) {
      return wangRes(wang_res, 1, '密码长度不能少于 6 位');
    }

    const wang_exists = await wangFindUserByUsername(wang_username);
    if (wang_exists) {
      return wangRes(wang_res, 1, '用户名已存在');
    }

    const wang_preferences = wangParseObject(wang_body.preferences);
    const wang_id = await wangCreateUser({
      username: wang_username,
      password: wangHashPassword(wang_password),
      nickname: wang_nickname,
      preferences: JSON.stringify(wang_preferences)
    });

    const wang_user = await wangFindUserById(wang_id);
    wangRes(wang_res, 0, '注册成功', { id: wang_id, user: wangFormatUser(wang_user) });
  } catch (wang_error) {
    console.error('[wang] 用户注册失败:', wang_error);
    wangRes(wang_res, 1, '用户注册失败: ' + wang_error.message);
  }
}

// 登录
async function wangLogin(wang_req, wang_res) {
  try {
    const wang_body = wang_req.body || {};
    const wang_username = String(wang_body.username || '').trim();
    const wang_password = String(wang_body.password || '');

    if (!wang_username || !wang_password) {
      return wangRes(wang_res, 1, '用户名和密码不能为空');
    }

    const wang_user = await wangFindUserByUsername(wang_username);
    if (!wang_user || !wangVerifyPassword(wang_password, wang_user.wang_password)) {
      return wangRes(wang_res, 1, '用户名或密码错误');
    }

    const wang_token = wangSignToken({
      id: wang_user.wang_id,
      username: wang_user.wang_username,
      role: wang_user.wang_role
    });

    const wang_info = wangFormatUser(wang_user);
    wangRes(wang_res, 0, '登录成功', {
      token: wang_token,
      user: {
        id: wang_info.id,
        username: wang_info.username,
        nickname: wang_info.nickname,
        role: wang_info.role,
        preferences: wang_info.preferences
      }
    });
  } catch (wang_error) {
    console.error('[wang] 用户登录失败:', wang_error);
    wangRes(wang_res, 1, '用户登录失败: ' + wang_error.message);
  }
}

// 当前用户信息
async function wangGetUserInfo(wang_req, wang_res) {
  try {
    const wang_user = await wangFindUserById(wang_req.wangUser.id);
    if (!wang_user) {
      return wangRes(wang_res, 1, '用户不存在');
    }
    wangRes(wang_res, 0, '获取用户信息成功', wangFormatUser(wang_user));
  } catch (wang_error) {
    console.error('[wang] 获取用户信息失败:', wang_error);
    wangRes(wang_res, 1, '获取用户信息失败: ' + wang_error.message);
  }
}

// 更新偏好
async function wangUpdatePreferences(wang_req, wang_res) {
  try {
    const wang_body = wang_req.body || {};
    if (wang_body.preferences === undefined || wang_body.preferences === null) {
      return wangRes(wang_res, 1, '偏好参数不能为空');
    }

    let wang_preferences = wang_body.preferences;
    if (typeof wang_preferences === 'string') {
      wang_preferences = wangParseObject(wang_preferences);
    }
    if (!wang_preferences || typeof wang_preferences !== 'object' || Array.isArray(wang_preferences)) {
      return wangRes(wang_res, 1, '偏好参数格式错误，应为 JSON 对象');
    }

    const wang_json = JSON.stringify(wang_preferences);
    const wang_affected = await wangUpdateUserPreferences(wang_req.wangUser.id, wang_json);
    if (wang_affected === 0) {
      return wangRes(wang_res, 1, '用户不存在或偏好未变更');
    }

    wangRes(wang_res, 0, '偏好更新成功', { preferences: wang_preferences });
  } catch (wang_error) {
    console.error('[wang] 更新用户偏好失败:', wang_error);
    wangRes(wang_res, 1, '更新用户偏好失败: ' + wang_error.message);
  }
}

module.exports = { wangRegister, wangLogin, wangGetUserInfo, wangUpdatePreferences };
