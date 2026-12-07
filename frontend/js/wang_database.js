/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 *
 * 数据库连接页交互：加载默认账号 + 提交连接测试 + 成功/失败提示
 */

(function () {
  'use strict';

  /* ==================== 1. 元素引用 ==================== */
  const wang_form = document.getElementById('wang_db_form');
  const wang_userInput = document.getElementById('wang_db_user');
  const wang_passwordInput = document.getElementById('wang_db_password');
  const wang_hostInput = document.getElementById('wang_db_host');
  const wang_togglePwdBtn = document.getElementById('wang_toggle_pwd');
  const wang_submitBtn = document.getElementById('wang_connect_btn');
  const wang_submitText = document.getElementById('wang_submit_text');
  const wang_alertEl = document.getElementById('wang_alert');
  const wang_alertIcon = document.getElementById('wang_alert_icon');
  const wang_alertText = document.getElementById('wang_alert_text');
  const wang_detailList = document.getElementById('wang_detail_list');

  /* ==================== 2. 实时时钟 ==================== */
  const wang_datetimeEl = document.getElementById('wang_datetime');
  function wangTick() {
    const wang_d = new Date();
    const wang_pad = (n) => String(n).padStart(2, '0');
    wang_datetimeEl.textContent =
      `${wang_d.getFullYear()}-${wang_pad(wang_d.getMonth() + 1)}-${wang_pad(wang_d.getDate())} ` +
      `${wang_pad(wang_d.getHours())}:${wang_pad(wang_d.getMinutes())}:${wang_pad(wang_d.getSeconds())}`;
  }
  wangTick();
  setInterval(wangTick, 1000);

  /* ==================== 3. 提示条 ==================== */
  function wangSetAlert(wang_type, wang_text) {
    wang_alertEl.className = 'wang_alert wang_alert_' + wang_type;
    if (wang_type === 'success') {
      wang_alertIcon.textContent = '✓';
    } else if (wang_type === 'error') {
      wang_alertIcon.textContent = '✕';
    } else {
      wang_alertIcon.textContent = '•';
    }
    wang_alertText.textContent = wang_text;
  }

  /* ==================== 4. 连接详情渲染 ==================== */
  function wangRenderDetail(wang_items) {
    wang_detailList.innerHTML = '';
    if (!wang_items || wang_items.length === 0) {
      const wang_empty = document.createElement('div');
      wang_empty.className = 'wang_detail_empty';
      wang_empty.textContent = '暂无数据';
      wang_detailList.appendChild(wang_empty);
      return;
    }
    wang_items.forEach((item) => {
      const wang_row = document.createElement('div');
      wang_row.className = 'wang_detail_row';

      const wang_key = document.createElement('span');
      wang_key.className = 'wang_detail_key';
      wang_key.textContent = item.key;

      const wang_val = document.createElement('span');
      wang_val.className = 'wang_detail_value';
      wang_val.textContent = item.value;

      wang_row.appendChild(wang_key);
      wang_row.appendChild(wang_val);
      wang_detailList.appendChild(wang_row);
    });
  }

  /* ==================== 5. 密码显示 / 隐藏 ==================== */
  wang_togglePwdBtn.addEventListener('click', () => {
    const wang_isPwd = wang_passwordInput.type === 'password';
    wang_passwordInput.type = wang_isPwd ? 'text' : 'password';
    wang_togglePwdBtn.textContent = wang_isPwd ? '隐藏' : '显示';
  });

  /* ==================== 6. 加载默认连接配置 ==================== */
  function wangLoadDefaultConfig() {
    fetch('/api/db/config')
      .then((r) => r.json())
      .then((data) => {
        console.log('[wang] 默认数据库配置:', data);
        if (!data || data.code !== 0 || !data.data) {
          throw new Error((data && data.msg) || '获取默认配置失败');
        }
        wang_userInput.value = data.data.user || '';
        wang_passwordInput.value = data.data.password || '';
        wang_hostInput.value = `${data.data.host}:${data.data.port}  ·  数据库 ${data.data.database}`;
      })
      .catch((err) => {
        console.error('[wang] 获取默认配置失败:', err);
        wang_hostInput.value = '后端服务未启动，请先运行 node backend/server.js';
        wangSetAlert('error', '获取默认连接配置失败：' + err.message);
      });
  }
  wangLoadDefaultConfig();

  /* ==================== 7. 提交连接测试 ==================== */
  wang_form.addEventListener('submit', (e) => {
    e.preventDefault();

    const wang_user = wang_userInput.value.trim();
    const wang_password = wang_passwordInput.value;

    if (!wang_user) {
      wangSetAlert('error', '请输入数据库用户名');
      wangRenderDetail([]);
      wang_userInput.focus();
      return;
    }

    wang_submitBtn.disabled = true;
    wang_submitText.textContent = '连接中...';
    wangSetAlert('idle', '正在连接 MySQL，请稍候...');
    wangRenderDetail([]);
    console.log('[wang] 发起数据库连接请求:', { user: wang_user });

    fetch('/api/db/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: wang_user, password: wang_password })
    })
      .then((r) => r.json())
      .then((data) => {
        console.log('[wang] 数据库连接响应:', data);
        if (data && data.code === 0) {
          const wang_info = data.data || {};
          wangSetAlert('success', data.msg || 'MySQL 连接成功');
          wangRenderDetail([
            { key: '主机地址', value: `${wang_info.host}:${wang_info.port}` },
            { key: '登录用户', value: wang_info.user },
            { key: 'MySQL 版本', value: wang_info.version },
            { key: '当前会话用户', value: wang_info.currentUser },
            { key: '目标数据库', value: wang_info.database || '（未配置）' },
            { key: '数据库状态', value: wang_info.databaseExists ? '已存在，可正常使用' : '不存在，需先创建' },
            { key: '连接时间', value: wang_info.connectTime }
          ]);
        } else {
          console.error('[wang] 数据库连接失败:', data && data.msg);
          wangSetAlert('error', (data && data.msg) || 'MySQL 连接失败');
        }
      })
      .catch((err) => {
        console.error('[wang] 请求接口异常:', err);
        wangSetAlert('error', '请求失败：' + err.message + '（请确认后端已启动）');
      })
      .finally(() => {
        wang_submitBtn.disabled = false;
        wang_submitText.textContent = '连接数据库';
      });
  });
})();
