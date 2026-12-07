/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录令牌（HMAC-SHA256）与密码哈希（scrypt）工具
 */

const wang_crypto = require('crypto');

// 令牌有效期 7 天
const WANG_TOKEN_EXPIRES = 7 * 24 * 60 * 60 * 1000;

// 从 TOKEN_SECRET 派生签名密钥
function wangGetSecretKey() {
  const wang_secret = process.env.TOKEN_SECRET || '';
  if (!wang_secret) return null;
  return wang_crypto.createHash('sha256').update(wang_secret).digest();
}

function wangBase64UrlEncode(wang_text) {
  return Buffer.from(wang_text, 'utf8').toString('base64url');
}

function wangBase64UrlDecode(wang_text) {
  return Buffer.from(wang_text, 'base64url').toString('utf8');
}

// 生成令牌：base64url(JSON payload).hex签名
function wangSignToken(wang_payload) {
  const wang_key = wangGetSecretKey();
  if (!wang_key) throw new Error('未配置 TOKEN_SECRET');

  const wang_body = {
    id: wang_payload.id,
    username: wang_payload.username,
    role: wang_payload.role,
    exp: Date.now() + WANG_TOKEN_EXPIRES
  };
  const wang_encoded = wangBase64UrlEncode(JSON.stringify(wang_body));
  const wang_signature = wang_crypto.createHmac('sha256', wang_key).update(wang_encoded).digest('hex');
  return wang_encoded + '.' + wang_signature;
}

// 校验令牌，成功返回 payload，失败返回 null
function wangVerifyToken(wang_token) {
  const wang_key = wangGetSecretKey();
  if (!wang_key || typeof wang_token !== 'string') return null;

  const wang_parts = wang_token.split('.');
  if (wang_parts.length !== 2) return null;

  const wang_encoded = wang_parts[0];
  const wang_signature = wang_parts[1];
  const wang_expected = wang_crypto.createHmac('sha256', wang_key).update(wang_encoded).digest('hex');

  const wang_a = Buffer.from(wang_signature, 'hex');
  const wang_b = Buffer.from(wang_expected, 'hex');
  if (wang_a.length !== wang_b.length || !wang_crypto.timingSafeEqual(wang_a, wang_b)) return null;

  try {
    const wang_payload = JSON.parse(wangBase64UrlDecode(wang_encoded));
    if (!wang_payload || !wang_payload.id || !wang_payload.exp) return null;
    if (wang_payload.exp < Date.now()) return null;
    return wang_payload;
  } catch (wang_error) {
    return null;
  }
}

// 生成 scrypt$saltHex$hashHex 格式密码哈希
function wangHashPassword(wang_password) {
  const wang_salt = wang_crypto.randomBytes(16).toString('hex');
  const wang_hash = wang_crypto.scryptSync(String(wang_password), wang_salt, 64).toString('hex');
  return 'scrypt$' + wang_salt + '$' + wang_hash;
}

// 校验密码
function wangVerifyPassword(wang_password, wang_stored) {
  if (typeof wang_stored !== 'string') return false;
  const wang_parts = wang_stored.split('$');
  if (wang_parts.length !== 3 || wang_parts[0] !== 'scrypt') return false;

  const wang_salt = wang_parts[1];
  const wang_hash = wang_parts[2];
  const wang_calc = wang_crypto.scryptSync(String(wang_password), wang_salt, 64).toString('hex');

  const wang_a = Buffer.from(wang_calc, 'hex');
  const wang_b = Buffer.from(wang_hash, 'hex');
  if (wang_a.length !== wang_b.length) return false;
  return wang_crypto.timingSafeEqual(wang_a, wang_b);
}

module.exports = {
  wangSignToken,
  wangVerifyToken,
  wangHashPassword,
  wangVerifyPassword
};
