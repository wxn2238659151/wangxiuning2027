/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * 图文列表控制器
 */

const { wangFindAllArticles } = require('../models/wang_articleModel');

async function wangGetArticles(wang_req, wang_res) {
  try {
    const wang_list = await wangFindAllArticles();
    wang_res.json({
      code: 0,
      msg: '图文列表获取成功',
      data: {
        list: wang_list,
        total: wang_list.length
      }
    });
  } catch (wang_error) {
    console.error('[wang] 图文列表获取失败:', wang_error);
    wang_res.status(500).json({
      code: 1,
      msg: '图文列表获取失败: ' + wang_error.message,
      data: null
    });
  }
}

module.exports = { wangGetArticles };
