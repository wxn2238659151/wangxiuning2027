/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 景点控制器（公开接口）
 */

const {
  wangCountAttractions,
  wangListAttractions,
  wangFindAttractionById,
  wangIncrementViews,
  wangCategoryStats
} = require('../models/wang_attractionModel');
const { wangRes, wangParseArray, wangParsePage } = require('../utils/wang_common');

// 列表项格式化
function wangFormatListItem(wang_row) {
  return {
    wang_id: wang_row.wang_id,
    wang_name: wang_row.wang_name,
    wang_category: wang_row.wang_category,
    wang_summary: wang_row.wang_summary,
    wang_cover_image: wang_row.wang_cover_image,
    wang_tags: wangParseArray(wang_row.wang_tags),
    wang_rating: Number(wang_row.wang_rating),
    wang_views: wang_row.wang_views,
    wang_ticket_price: wang_row.wang_ticket_price,
    wang_address: wang_row.wang_address
  };
}

// 景点列表
async function wangGetAttractionList(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    let wang_category = String(wang_req.query.category || '').trim();
    if (wang_category === '全部') wang_category = '';

    const wang_total = await wangCountAttractions(wang_category, '');
    const wang_rows = await wangListAttractions(wang_category, '', size, offset);

    wangRes(wang_res, 0, '获取景点列表成功', {
      total: wang_total,
      page,
      size,
      list: wang_rows.map(wangFormatListItem)
    });
  } catch (wang_error) {
    console.error('[wang] 获取景点列表失败:', wang_error);
    wangRes(wang_res, 1, '获取景点列表失败: ' + wang_error.message);
  }
}

// 景点分类统计
async function wangGetCategories(wang_req, wang_res) {
  try {
    const wang_rows = await wangCategoryStats();
    wangRes(wang_res, 0, '获取景点分类成功', wang_rows);
  } catch (wang_error) {
    console.error('[wang] 获取景点分类失败:', wang_error);
    wangRes(wang_res, 1, '获取景点分类失败: ' + wang_error.message);
  }
}

// 景点详情
async function wangGetAttractionDetail(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.query.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的景点ID');
    }

    const wang_row = await wangFindAttractionById(wang_id);
    if (!wang_row) {
      return wangRes(wang_res, 1, '景点不存在');
    }

    await wangIncrementViews(wang_id);

    wangRes(wang_res, 0, '获取景点详情成功', {
      ...wang_row,
      wang_images: wangParseArray(wang_row.wang_images),
      wang_tags: wangParseArray(wang_row.wang_tags),
      wang_rating: Number(wang_row.wang_rating),
      wang_views: wang_row.wang_views + 1
    });
  } catch (wang_error) {
    console.error('[wang] 获取景点详情失败:', wang_error);
    wangRes(wang_res, 1, '获取景点详情失败: ' + wang_error.message);
  }
}

// 景点搜索
async function wangSearchAttractions(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    const wang_keyword = String(wang_req.query.kw || '').trim();
    if (!wang_keyword) {
      return wangRes(wang_res, 0, '请输入搜索关键词', { total: 0, page, size, list: [] });
    }

    const wang_total = await wangCountAttractions('', wang_keyword);
    const wang_rows = await wangListAttractions('', wang_keyword, size, offset);

    wangRes(wang_res, 0, '搜索景点成功', {
      total: wang_total,
      page,
      size,
      list: wang_rows.map(wangFormatListItem)
    });
  } catch (wang_error) {
    console.error('[wang] 搜索景点失败:', wang_error);
    wangRes(wang_res, 1, '搜索景点失败: ' + wang_error.message);
  }
}

module.exports = {
  wangGetAttractionList,
  wangGetCategories,
  wangGetAttractionDetail,
  wangSearchAttractions
};
