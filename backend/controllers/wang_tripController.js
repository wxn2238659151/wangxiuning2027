/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 行程控制器（需登录）
 */

const {
  wangCountTripsByUser,
  wangListTripsByUser,
  wangCreateTrip,
  wangFindTripById,
  wangDeleteTrip
} = require('../models/wang_tripModel');
const { wangRes, wangParseArray, wangParsePage } = require('../utils/wang_common');

// 行程格式化
function wangFormatTrip(wang_row) {
  return {
    wang_id: wang_row.wang_id,
    wang_title: wang_row.wang_title,
    wang_days: wang_row.wang_days,
    wang_items: wangParseArray(wang_row.wang_items),
    wang_source: wang_row.wang_source,
    wang_created_at: wang_row.wang_created_at
  };
}

// 我的行程列表
async function wangGetTripList(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    const wang_userId = wang_req.wangUser.id;

    const wang_total = await wangCountTripsByUser(wang_userId);
    const wang_rows = await wangListTripsByUser(wang_userId, size, offset);

    wangRes(wang_res, 0, '获取行程列表成功', {
      total: wang_total,
      page,
      size,
      list: wang_rows.map(wangFormatTrip)
    });
  } catch (wang_error) {
    console.error('[wang] 获取行程列表失败:', wang_error);
    wangRes(wang_res, 1, '获取行程列表失败: ' + wang_error.message);
  }
}

// 保存行程
async function wangSaveTrip(wang_req, wang_res) {
  try {
    const wang_body = wang_req.body || {};
    const wang_title = String(wang_body.title || '').trim();
    const wang_days = parseInt(wang_body.days, 10);
    const wang_items = wang_body.items;

    if (!wang_title || wang_title.length > 100) {
      return wangRes(wang_res, 1, '行程标题不能为空且不超过 100 字');
    }
    if (!Number.isInteger(wang_days) || wang_days < 1 || wang_days > 30) {
      return wangRes(wang_res, 1, '行程天数需为 1-30 的整数');
    }
    if (!Array.isArray(wang_items)) {
      return wangRes(wang_res, 1, '行程 items 必须为数组');
    }

    const wang_source = wang_body.source === 'llm' ? 'llm' : 'manual';
    const wang_id = await wangCreateTrip({
      userId: wang_req.wangUser.id,
      title: wang_title,
      days: wang_days,
      items: JSON.stringify(wang_items),
      source: wang_source
    });

    wangRes(wang_res, 0, '行程保存成功', { id: wang_id });
  } catch (wang_error) {
    console.error('[wang] 保存行程失败:', wang_error);
    wangRes(wang_res, 1, '保存行程失败: ' + wang_error.message);
  }
}

// 删除行程（本人或管理员）
async function wangRemoveTrip(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的行程ID');
    }

    const wang_row = await wangFindTripById(wang_id);
    if (!wang_row) {
      return wangRes(wang_res, 1, '行程不存在');
    }
    if (wang_row.wang_user_id !== wang_req.wangUser.id && wang_req.wangUser.role !== 'admin') {
      return wang_res.status(403).json({ code: 403, msg: '无权限删除他人的行程', data: null });
    }

    await wangDeleteTrip(wang_id);
    wangRes(wang_res, 0, '行程删除成功', { id: wang_id });
  } catch (wang_error) {
    console.error('[wang] 删除行程失败:', wang_error);
    wangRes(wang_res, 1, '删除行程失败: ' + wang_error.message);
  }
}

module.exports = { wangGetTripList, wangSaveTrip, wangRemoveTrip };
