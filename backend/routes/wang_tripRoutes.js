/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 行程模块路由（需登录）
 */

const wang_express = require('express');
const { wangGetTripList, wangSaveTrip, wangRemoveTrip } = require('../controllers/wang_tripController');
const { wangAuth } = require('../middleware/wang_auth');

const wang_router = wang_express.Router();

wang_router.get('/list', wangAuth, wangGetTripList);
wang_router.post('/save', wangAuth, wangSaveTrip);
wang_router.delete('/:id', wangAuth, wangRemoveTrip);

module.exports = wang_router;
