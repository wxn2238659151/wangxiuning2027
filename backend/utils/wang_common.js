/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 通用响应、分页与 JSON 字段解析工具
 */

// 统一响应格式
function wangRes(wang_res, wang_code, wang_msg, wang_data) {
  wang_res.json({ code: wang_code, msg: wang_msg, data: wang_data === undefined ? null : wang_data });
}

// 安全 JSON 解析，失败返回默认值
function wangParseJson(wang_text, wang_fallback) {
  if (wang_text === null || wang_text === undefined || wang_text === '') return wang_fallback;
  if (typeof wang_text === 'object') return wang_text;
  try {
    return JSON.parse(wang_text);
  } catch (wang_error) {
    return wang_fallback;
  }
}

// 解析数组字段
function wangParseArray(wang_text) {
  const wang_value = wangParseJson(wang_text, []);
  return Array.isArray(wang_value) ? wang_value : [];
}

// 解析对象字段
function wangParseObject(wang_text) {
  const wang_value = wangParseJson(wang_text, {});
  if (wang_value && typeof wang_value === 'object' && !Array.isArray(wang_value)) return wang_value;
  return {};
}

// 分页参数校验：page≥1，1≤size≤50
function wangParsePage(wang_query) {
  const wang_queryObj = wang_query || {};
  let wang_page = parseInt(wang_queryObj.page, 10);
  let wang_size = parseInt(wang_queryObj.size, 10);
  if (!Number.isInteger(wang_page) || wang_page < 1) wang_page = 1;
  if (!Number.isInteger(wang_size) || wang_size < 1) wang_size = 10;
  if (wang_size > 50) wang_size = 50;
  return { page: wang_page, size: wang_size, offset: (wang_page - 1) * wang_size };
}

module.exports = { wangRes, wangParseJson, wangParseArray, wangParseObject, wangParsePage };
