/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 景点模块路由（公开）
 */

const wang_express = require('express');
const {
  wangGetAttractionList,
  wangGetCategories,
  wangGetAttractionDetail,
  wangSearchAttractions
} = require('../controllers/wang_attractionController');

const wang_router = wang_express.Router();

wang_router.get('/list', wangGetAttractionList);
wang_router.get('/categories', wangGetCategories);
wang_router.get('/detail', wangGetAttractionDetail);
wang_router.get('/search', wangSearchAttractions);

module.exports = wang_router;
