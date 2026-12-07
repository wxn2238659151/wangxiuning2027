/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 行程模块路由（需登录）
 */

const wang_express = require('express');
const { wangGenerateTrip } = require('../controllers/wang_aiController');
const { wangAuth } = require('../middleware/wang_auth');

const wang_router = wang_express.Router();

wang_router.post('/trip', wangAuth, wangGenerateTrip);

module.exports = wang_router;
