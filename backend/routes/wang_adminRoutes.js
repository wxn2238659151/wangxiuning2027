/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理路由（需管理员）
 */

const wang_express = require('express');
const {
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
} = require('../controllers/wang_adminController');
const { wangAdmin } = require('../middleware/wang_auth');
const wang_router = wang_express.Router();

// 后台管理接口：必须管理员登录（校验 Bearer Token 中的 role=admin）
wang_router.use(wangAdmin);

// 数据概览
wang_router.get('/stat/overview', wangGetOverview);

// 景点管理
wang_router.get('/attractions/list', wangAdminGetAttractions);
wang_router.post('/attractions', wangAdminCreateAttraction);
wang_router.put('/attractions/:id', wangAdminUpdateAttraction);
wang_router.delete('/attractions/:id', wangAdminDeleteAttraction);

// 用户管理
wang_router.get('/users/list', wangAdminGetUsers);
wang_router.put('/users/:id', wangAdminUpdateUser);
wang_router.delete('/users/:id', wangAdminDeleteUser);

// 行程管理
wang_router.get('/trips/list', wangAdminGetTrips);
wang_router.delete('/trips/:id', wangAdminDeleteTrip);

module.exports = wang_router;
