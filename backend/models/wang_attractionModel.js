/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 景点数据模型
 */

const { wangGetPool } = require('../config/wang_db');

const WANG_LIST_FIELDS = `wang_id, wang_name, wang_category, wang_summary, wang_cover_image,
  wang_tags, wang_rating, wang_views, wang_ticket_price, wang_address`;

// 组装公共查询条件
function wangBuildWhere(wang_category, wang_keyword) {
  let wang_where = '';
  const wang_params = [];
  if (wang_category) {
    wang_where += ' WHERE wang_category = ?';
    wang_params.push(wang_category);
  }
  if (wang_keyword) {
    wang_where += wang_where ? ' AND ' : ' WHERE ';
    wang_where += '(wang_name LIKE ? OR wang_summary LIKE ? OR wang_tags LIKE ?)';
    const wang_like = '%' + wang_keyword + '%';
    wang_params.push(wang_like, wang_like, wang_like);
  }
  return { where: wang_where, params: wang_params };
}

// 景点总数
async function wangCountAttractions(wang_category, wang_keyword) {
  const wang_cond = wangBuildWhere(wang_category, wang_keyword);
  const [wang_rows] = await wangGetPool().query(
    'SELECT COUNT(*) AS total FROM wang_attractions' + wang_cond.where,
    wang_cond.params
  );
  return wang_rows[0].total;
}

// 景点分页列表
async function wangListAttractions(wang_category, wang_keyword, wang_limit, wang_offset) {
  const wang_cond = wangBuildWhere(wang_category, wang_keyword);
  const [wang_rows] = await wangGetPool().query(
    'SELECT ' + WANG_LIST_FIELDS + ' FROM wang_attractions' + wang_cond.where +
    ' ORDER BY wang_rating DESC, wang_views DESC LIMIT ? OFFSET ?',
    [...wang_cond.params, wang_limit, wang_offset]
  );
  return wang_rows;
}

// 景点详情
async function wangFindAttractionById(wang_id) {
  const [wang_rows] = await wangGetPool().query(
    'SELECT * FROM wang_attractions WHERE wang_id = ? LIMIT 1',
    [wang_id]
  );
  return wang_rows[0] || null;
}

// 浏览量 +1
async function wangIncrementViews(wang_id) {
  await wangGetPool().query(
    'UPDATE wang_attractions SET wang_views = wang_views + 1 WHERE wang_id = ?',
    [wang_id]
  );
}

// 分类统计
async function wangCategoryStats() {
  const [wang_rows] = await wangGetPool().query(
    'SELECT wang_category AS name, COUNT(*) AS value FROM wang_attractions GROUP BY wang_category ORDER BY value DESC'
  );
  return wang_rows;
}

// 后台：按名称 / 分类模糊搜索
function wangBuildAdminWhere(wang_keyword) {
  if (!wang_keyword) return { where: '', params: [] };
  const wang_like = '%' + wang_keyword + '%';
  return {
    where: ' WHERE wang_name LIKE ? OR wang_category LIKE ?',
    params: [wang_like, wang_like]
  };
}

async function wangCountAdminAttractions(wang_keyword) {
  const wang_cond = wangBuildAdminWhere(wang_keyword);
  const [wang_rows] = await wangGetPool().query(
    'SELECT COUNT(*) AS total FROM wang_attractions' + wang_cond.where,
    wang_cond.params
  );
  return wang_rows[0].total;
}

async function wangListAdminAttractions(wang_keyword, wang_limit, wang_offset) {
  const wang_cond = wangBuildAdminWhere(wang_keyword);
  const [wang_rows] = await wangGetPool().query(
    'SELECT * FROM wang_attractions' + wang_cond.where + ' ORDER BY wang_id ASC LIMIT ? OFFSET ?',
    [...wang_cond.params, wang_limit, wang_offset]
  );
  return wang_rows;
}

// 后台：新增景点
async function wangCreateAttraction(wang_data) {
  const [wang_result] = await wangGetPool().query(
    `INSERT INTO wang_attractions
      (wang_name, wang_category, wang_summary, wang_description, wang_cover_image, wang_images,
       wang_tags, wang_address, wang_ticket_price, wang_open_time, wang_rating, wang_views)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      wang_data.name, wang_data.category, wang_data.summary, wang_data.description,
      wang_data.cover_image, wang_data.images, wang_data.tags, wang_data.address,
      wang_data.ticket_price, wang_data.open_time, wang_data.rating, wang_data.views
    ]
  );
  return wang_result.insertId;
}

// 后台：部分更新景点
async function wangUpdateAttraction(wang_id, wang_fields) {
  const wang_columns = {
    name: 'wang_name',
    category: 'wang_category',
    summary: 'wang_summary',
    description: 'wang_description',
    cover_image: 'wang_cover_image',
    images: 'wang_images',
    tags: 'wang_tags',
    address: 'wang_address',
    ticket_price: 'wang_ticket_price',
    open_time: 'wang_open_time',
    rating: 'wang_rating',
    views: 'wang_views'
  };
  const wang_sets = [];
  const wang_params = [];
  Object.keys(wang_columns).forEach((wang_key) => {
    if (wang_fields[wang_key] !== undefined) {
      wang_sets.push(wang_columns[wang_key] + ' = ?');
      wang_params.push(wang_fields[wang_key]);
    }
  });
  if (wang_sets.length === 0) return 0;
  wang_params.push(wang_id);
  const [wang_result] = await wangGetPool().query(
    'UPDATE wang_attractions SET ' + wang_sets.join(', ') + ' WHERE wang_id = ?',
    wang_params
  );
  return wang_result.affectedRows;
}

// 后台：删除景点
async function wangDeleteAttraction(wang_id) {
  const [wang_result] = await wangGetPool().query(
    'DELETE FROM wang_attractions WHERE wang_id = ?',
    [wang_id]
  );
  return wang_result.affectedRows;
}

module.exports = {
  wangCountAttractions,
  wangListAttractions,
  wangFindAttractionById,
  wangIncrementViews,
  wangCategoryStats,
  wangCountAdminAttractions,
  wangListAdminAttractions,
  wangCreateAttraction,
  wangUpdateAttraction,
  wangDeleteAttraction
};
