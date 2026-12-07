/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理控制器
 */

const {
  wangCategoryStats,
  wangCountAdminAttractions,
  wangListAdminAttractions,
  wangFindAttractionById,
  wangCreateAttraction,
  wangUpdateAttraction,
  wangDeleteAttraction
} = require('../models/wang_attractionModel');
const {
  wangFindUserById,
  wangCountUsers,
  wangListUsers,
  wangUpdateUser,
  wangDeleteUser
} = require('../models/wang_userModel');
const {
  wangCountAllTrips,
  wangListAllTrips,
  wangFindTripById,
  wangDeleteTrip,
  wangRecentTripStats
} = require('../models/wang_tripModel');
const { wangRes, wangParseArray, wangParseObject, wangParsePage } = require('../utils/wang_common');

// 景点格式化（完整字段）
function wangFormatAttraction(wang_row) {
  return {
    ...wang_row,
    wang_images: wangParseArray(wang_row.wang_images),
    wang_tags: wangParseArray(wang_row.wang_tags),
    wang_rating: Number(wang_row.wang_rating)
  };
}

// 数据概览
async function wangGetOverview(wang_req, wang_res) {
  try {
    const [wang_attractionCount, wang_userCount, wang_tripCount, wang_categoryStats, wang_recentTrips] = await Promise.all([
      wangCountAdminAttractions(''),
      wangCountUsers(''),
      wangCountAllTrips(''),
      wangCategoryStats(),
      wangRecentTripStats()
    ]);

    wangRes(wang_res, 0, '获取数据概览成功', {
      attractionCount: wang_attractionCount,
      userCount: wang_userCount,
      tripCount: wang_tripCount,
      categoryStats: wang_categoryStats,
      recentTrips: wang_recentTrips
    });
  } catch (wang_error) {
    console.error('[wang] 获取数据概览失败:', wang_error);
    wangRes(wang_res, 1, '获取数据概览失败: ' + wang_error.message);
  }
}

// 景点分页列表
async function wangAdminGetAttractions(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    const wang_keyword = String(wang_req.query.kw || '').trim();

    const wang_total = await wangCountAdminAttractions(wang_keyword);
    const wang_rows = await wangListAdminAttractions(wang_keyword, size, offset);

    wangRes(wang_res, 0, '获取景点列表成功', {
      total: wang_total,
      page,
      size,
      list: wang_rows.map(wangFormatAttraction)
    });
  } catch (wang_error) {
    console.error('[wang] 后台获取景点列表失败:', wang_error);
    wangRes(wang_res, 1, '获取景点列表失败: ' + wang_error.message);
  }
}

// 新增景点
async function wangAdminCreateAttraction(wang_req, wang_res) {
  try {
    const wang_body = wang_req.body || {};
    const wang_name = String(wang_body.name || '').trim();
    const wang_category = String(wang_body.category || '').trim();
    const wang_summary = String(wang_body.summary || '').trim();
    const wang_description = String(wang_body.description || '').trim();
    const wang_coverImage = String(wang_body.cover_image || '').trim();

    if (!wang_name || !wang_category || !wang_summary || !wang_description || !wang_coverImage) {
      return wangRes(wang_res, 1, '景点名称、分类、摘要、详细介绍、封面图为必填项');
    }

    let wang_rating = Number(wang_body.rating);
    if (!Number.isFinite(wang_rating) || wang_rating < 0 || wang_rating > 5) wang_rating = 4.5;
    let wang_views = parseInt(wang_body.views, 10);
    if (!Number.isInteger(wang_views) || wang_views < 0) wang_views = 0;

    const wang_id = await wangCreateAttraction({
      name: wang_name,
      category: wang_category,
      summary: wang_summary,
      description: wang_description,
      cover_image: wang_coverImage,
      images: JSON.stringify(Array.isArray(wang_body.images) ? wang_body.images : []),
      tags: JSON.stringify(Array.isArray(wang_body.tags) ? wang_body.tags : []),
      address: String(wang_body.address || '').trim(),
      ticket_price: String(wang_body.ticket_price || '').trim(),
      open_time: String(wang_body.open_time || '').trim(),
      rating: wang_rating,
      views: wang_views
    });

    const wang_row = await wangFindAttractionById(wang_id);
    wangRes(wang_res, 0, '新增景点成功', wangFormatAttraction(wang_row));
  } catch (wang_error) {
    console.error('[wang] 新增景点失败:', wang_error);
    wangRes(wang_res, 1, '新增景点失败: ' + wang_error.message);
  }
}

// 修改景点（部分更新）
async function wangAdminUpdateAttraction(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的景点ID');
    }

    const wang_exist = await wangFindAttractionById(wang_id);
    if (!wang_exist) {
      return wangRes(wang_res, 1, '景点不存在');
    }

    const wang_body = wang_req.body || {};
    const wang_fields = {};

    ['name', 'category', 'summary', 'description', 'cover_image', 'address', 'ticket_price', 'open_time'].forEach((wang_key) => {
      if (wang_body[wang_key] !== undefined) wang_fields[wang_key] = String(wang_body[wang_key]).trim();
    });

    if (wang_body.images !== undefined) {
      if (!Array.isArray(wang_body.images)) return wangRes(wang_res, 1, 'images 必须为数组');
      wang_fields.images = JSON.stringify(wang_body.images);
    }
    if (wang_body.tags !== undefined) {
      if (!Array.isArray(wang_body.tags)) return wangRes(wang_res, 1, 'tags 必须为数组');
      wang_fields.tags = JSON.stringify(wang_body.tags);
    }
    if (wang_body.rating !== undefined) {
      const wang_rating = Number(wang_body.rating);
      if (!Number.isFinite(wang_rating) || wang_rating < 0 || wang_rating > 5) {
        return wangRes(wang_res, 1, '评分需为 0-5 之间的数字');
      }
      wang_fields.rating = wang_rating;
    }
    if (wang_body.views !== undefined) {
      const wang_views = parseInt(wang_body.views, 10);
      if (!Number.isInteger(wang_views) || wang_views < 0) {
        return wangRes(wang_res, 1, '浏览量需为非负整数');
      }
      wang_fields.views = wang_views;
    }

    if (Object.keys(wang_fields).length === 0) {
      return wangRes(wang_res, 1, '没有需要更新的字段');
    }

    await wangUpdateAttraction(wang_id, wang_fields);
    const wang_row = await wangFindAttractionById(wang_id);
    wangRes(wang_res, 0, '修改景点成功', wangFormatAttraction(wang_row));
  } catch (wang_error) {
    console.error('[wang] 修改景点失败:', wang_error);
    wangRes(wang_res, 1, '修改景点失败: ' + wang_error.message);
  }
}

// 删除景点
async function wangAdminDeleteAttraction(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的景点ID');
    }

    const wang_exist = await wangFindAttractionById(wang_id);
    if (!wang_exist) {
      return wangRes(wang_res, 1, '景点不存在');
    }

    await wangDeleteAttraction(wang_id);
    wangRes(wang_res, 0, '删除景点成功', { id: wang_id });
  } catch (wang_error) {
    console.error('[wang] 删除景点失败:', wang_error);
    wangRes(wang_res, 1, '删除景点失败: ' + wang_error.message);
  }
}

// 用户分页列表（不含密码）
async function wangAdminGetUsers(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    const wang_keyword = String(wang_req.query.kw || '').trim();

    const wang_total = await wangCountUsers(wang_keyword);
    const wang_rows = await wangListUsers(wang_keyword, size, offset);

    const wang_list = wang_rows.map((wang_row) => ({
      wang_id: wang_row.wang_id,
      wang_username: wang_row.wang_username,
      wang_nickname: wang_row.wang_nickname,
      wang_avatar: wang_row.wang_avatar,
      wang_role: wang_row.wang_role,
      wang_preferences: wangParseObject(wang_row.wang_preferences),
      wang_created_at: wang_row.wang_created_at
    }));

    wangRes(wang_res, 0, '获取用户列表成功', { total: wang_total, page, size, list: wang_list });
  } catch (wang_error) {
    console.error('[wang] 后台获取用户列表失败:', wang_error);
    wangRes(wang_res, 1, '获取用户列表失败: ' + wang_error.message);
  }
}

// 修改用户
async function wangAdminUpdateUser(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的用户ID');
    }

    const wang_exist = await wangFindUserById(wang_id);
    if (!wang_exist) {
      return wangRes(wang_res, 1, '用户不存在');
    }

    const wang_body = wang_req.body || {};
    const wang_fields = {};

    if (wang_body.nickname !== undefined) {
      const wang_nickname = String(wang_body.nickname).trim();
      if (!wang_nickname) return wangRes(wang_res, 1, '昵称不能为空');
      wang_fields.nickname = wang_nickname;
    }
    if (wang_body.role !== undefined) {
      const wang_role = String(wang_body.role).trim();
      if (wang_role !== 'user' && wang_role !== 'admin') {
        return wangRes(wang_res, 1, '角色只能为 user 或 admin');
      }
      wang_fields.role = wang_role;
    }
    if (wang_body.preferences !== undefined) {
      const wang_preferences = typeof wang_body.preferences === 'string'
        ? wangParseObject(wang_body.preferences)
        : wang_body.preferences;
      if (!wang_preferences || typeof wang_preferences !== 'object' || Array.isArray(wang_preferences)) {
        return wangRes(wang_res, 1, '偏好参数格式错误，应为 JSON 对象');
      }
      wang_fields.preferences = JSON.stringify(wang_preferences);
    }

    if (Object.keys(wang_fields).length === 0) {
      return wangRes(wang_res, 1, '没有需要更新的字段');
    }

    await wangUpdateUser(wang_id, wang_fields);
    const wang_user = await wangFindUserById(wang_id);
    wangRes(wang_res, 0, '修改用户成功', {
      wang_id: wang_user.wang_id,
      wang_username: wang_user.wang_username,
      wang_nickname: wang_user.wang_nickname,
      wang_avatar: wang_user.wang_avatar,
      wang_role: wang_user.wang_role,
      wang_preferences: wangParseObject(wang_user.wang_preferences),
      wang_created_at: wang_user.wang_created_at
    });
  } catch (wang_error) {
    console.error('[wang] 修改用户失败:', wang_error);
    wangRes(wang_res, 1, '修改用户失败: ' + wang_error.message);
  }
}

// 删除用户
async function wangAdminDeleteUser(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的用户ID');
    }

    const wang_user = await wangFindUserById(wang_id);
    if (!wang_user) {
      return wangRes(wang_res, 1, '用户不存在');
    }
    if (wang_user.wang_role === 'admin' || wang_user.wang_username === 'admin') {
      return wangRes(wang_res, 1, '不能删除管理员账号');
    }

    await wangDeleteUser(wang_id);
    wangRes(wang_res, 0, '删除用户成功', { id: wang_id });
  } catch (wang_error) {
    console.error('[wang] 删除用户失败:', wang_error);
    wangRes(wang_res, 1, '删除用户失败: ' + wang_error.message);
  }
}

// 行程分页列表
async function wangAdminGetTrips(wang_req, wang_res) {
  try {
    const { page, size, offset } = wangParsePage(wang_req.query);
    const wang_keyword = String(wang_req.query.kw || '').trim();

    const wang_total = await wangCountAllTrips(wang_keyword);
    const wang_rows = await wangListAllTrips(wang_keyword, size, offset);

    const wang_list = wang_rows.map((wang_row) => ({
      wang_id: wang_row.wang_id,
      wang_user_id: wang_row.wang_user_id,
      wang_username: wang_row.wang_username,
      wang_nickname: wang_row.wang_nickname,
      wang_title: wang_row.wang_title,
      wang_days: wang_row.wang_days,
      wang_items: wangParseArray(wang_row.wang_items),
      wang_source: wang_row.wang_source,
      wang_created_at: wang_row.wang_created_at
    }));

    wangRes(wang_res, 0, '获取行程列表成功', { total: wang_total, page, size, list: wang_list });
  } catch (wang_error) {
    console.error('[wang] 后台获取行程列表失败:', wang_error);
    wangRes(wang_res, 1, '获取行程列表失败: ' + wang_error.message);
  }
}

// 删除行程
async function wangAdminDeleteTrip(wang_req, wang_res) {
  try {
    const wang_id = parseInt(wang_req.params.id, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      return wangRes(wang_res, 1, '无效的行程ID');
    }

    const wang_trip = await wangFindTripById(wang_id);
    if (!wang_trip) {
      return wangRes(wang_res, 1, '行程不存在');
    }

    await wangDeleteTrip(wang_id);
    wangRes(wang_res, 0, '删除行程成功', { id: wang_id });
  } catch (wang_error) {
    console.error('[wang] 删除行程失败:', wang_error);
    wangRes(wang_res, 1, '删除行程失败: ' + wang_error.message);
  }
}

module.exports = {
  wangGetOverview,
  wangAdminGetAttractions,
  wangAdminCreateAttraction,
  wangAdminUpdateAttraction,
  wangAdminDeleteAttraction,
  wangAdminGetUsers,
  wangAdminUpdateUser,
  wangAdminDeleteUser,
  wangAdminGetTrips,
  wangAdminDeleteTrip
};
