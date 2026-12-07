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
const wang_router = wang_express.Router();

// 后台免登录：无需管理员账号，可直接访问全部后台接口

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
