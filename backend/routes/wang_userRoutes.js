/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户模块路由
 */

const wang_express = require('express');
const { wangRegister, wangLogin, wangGetUserInfo, wangUpdatePreferences } = require('../controllers/wang_userController');
const { wangAuth } = require('../middleware/wang_auth');

const wang_router = wang_express.Router();

wang_router.post('/register', wangRegister);
wang_router.post('/login', wangLogin);
wang_router.get('/info', wangAuth, wangGetUserInfo);
wang_router.put('/preferences', wangAuth, wangUpdatePreferences);

module.exports = wang_router;
