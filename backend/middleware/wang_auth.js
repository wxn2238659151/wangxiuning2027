/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录鉴权与管理员权限中间件
 */

const { wangVerifyToken } = require('../utils/wang_token');

// 从 Authorization: Bearer <token> 或 token 请求头读取令牌
function wangGetToken(wang_req) {
  const wang_auth = wang_req.headers['authorization'] || '';
  if (wang_auth && wang_auth.indexOf('Bearer ') === 0) {
    return wang_auth.slice(7).trim();
  }
  const wang_headerToken = wang_req.headers['token'];
  if (typeof wang_headerToken === 'string' && wang_headerToken.trim()) {
    return wang_headerToken.trim();
  }
  return '';
}

// 必须登录
function wangAuth(wang_req, wang_res, wang_next) {
  const wang_token = wangGetToken(wang_req);
  const wang_payload = wangVerifyToken(wang_token);
  if (!wang_payload) {
    return wang_res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  wang_req.wangUser = wang_payload;
  wang_next();
}

// 必须为管理员
function wangAdmin(wang_req, wang_res, wang_next) {
  wangAuth(wang_req, wang_res, () => {
    if (!wang_req.wangUser || wang_req.wangUser.role !== 'admin') {
      return wang_res.status(403).json({ code: 403, msg: '无权限，仅管理员可访问', data: null });
    }
    wang_next();
  });
}

module.exports = { wangAuth, wangAdmin };
