/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * 图文列表路由
 */

const wang_express = require('express');
const { wangGetArticles } = require('../controllers/wang_articleController');

const wang_router = wang_express.Router();
wang_router.get('/', wangGetArticles);

module.exports = wang_router;
