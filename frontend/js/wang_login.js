/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录页逻辑：表单校验、密码显隐、登录接口、登录态提示与跳转。
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp;
  if (!wang_app) {
    console.error('[wang-login] 公共脚本 WangApp 未加载');
    return;
  }

  var wang_form = wang_document.getElementById('wang_login_form');
  var wang_usernameInput = wang_document.getElementById('wang_login_username');
  var wang_passwordInput = wang_document.getElementById('wang_login_password');
  var wang_usernameErr = wang_document.getElementById('wang_login_username_err');
  var wang_passwordErr = wang_document.getElementById('wang_login_password_err');
  var wang_toggleBtn = wang_document.getElementById('wang_login_toggle');
  var wang_submitBtn = wang_document.getElementById('wang_login_submit');
  var wang_notice = wang_document.getElementById('wang_login_notice');
  var wang_noticeText = wang_document.getElementById('wang_login_notice_text');

  var wang_usernameReg = /^[\w\u4e00-\u9fa5]{3,20}$/;

  /* ==================== 1. 校验工具 ==================== */

  function wang_checkUsername(wang_value) {
    var wang_v = String(wang_value || '').trim();
    if (!wang_v) {
      return '请输入用户名';
    }
    if (!wang_usernameReg.test(wang_v)) {
      return '用户名需为 3-20 位字母、数字、下划线或中文';
    }
    return '';
  }

  function wang_checkPassword(wang_value) {
    var wang_v = String(wang_value || '');
    if (!wang_v) {
      return '请输入密码';
    }
    if (wang_v.length < 6) {
      return '密码长度不能少于 6 位';
    }
    if (wang_v.length > 32) {
      return '密码长度不能超过 32 位';
    }
    return '';
  }

  function wang_setError(wang_input, wang_errorEl, wang_message) {
    wang_errorEl.textContent = wang_message || '';
    wang_errorEl.classList.toggle('wang_field_error_show', !!wang_message);
    wang_input.classList.toggle('wang_input_invalid', !!wang_message);
    wang_input.setAttribute('aria-invalid', wang_message ? 'true' : 'false');
  }

  /* ==================== 2. 用户信息兼容 ==================== */

  function wang_normalizeUser(wang_raw) {
    var wang_user = wang_raw || {};
    var wang_preferences = wang_user.preferences || wang_user.wang_preferences || {};
    if (typeof wang_preferences === 'string') {
      try {
        wang_preferences = JSON.parse(wang_preferences);
      } catch (wang_err) {
        console.error('[wang-login] 偏好解析失败', wang_err);
        wang_preferences = {};
      }
    }
    return {
      id: wang_user.id || wang_user.wang_id || 0,
      username: wang_user.username || wang_user.wang_username || '',
      nickname:
        wang_user.nickname ||
        wang_user.wang_nickname ||
        wang_user.username ||
        wang_user.wang_username ||
        '',
      role: wang_user.role || wang_user.wang_role || 'user',
      avatar: wang_user.avatar || wang_user.wang_avatar || '',
      preferences: wang_preferences || {}
    };
  }

  function wang_safeRedirect(wang_target) {
    if (!wang_target) {
      return 'index.html';
    }
    if (/^(?:[a-z]+:)?\/\//i.test(wang_target) || /^javascript:/i.test(wang_target)) {
      return 'index.html';
    }
    return wang_target;
  }

  /* ==================== 3. 密码显隐 ==================== */

  if (wang_toggleBtn) {
    wang_toggleBtn.addEventListener('click', function () {
      var wang_isPassword = wang_passwordInput.type === 'password';
      wang_passwordInput.type = wang_isPassword ? 'text' : 'password';
      wang_toggleBtn.textContent = wang_isPassword ? '隐藏' : '显示';
      wang_toggleBtn.setAttribute('aria-label', wang_isPassword ? '隐藏密码' : '显示密码');
    });
  }

  /* ==================== 4. 登录态与注册成功提示 ==================== */

  function wang_renderNotice() {
    var wang_user = wang_app.wang_getUser();
    if (!wang_user) {
      wang_notice.classList.add('wang_hidden');
      return;
    }
    var wang_name =
      wang_user.nickname ||
      wang_user.wang_nickname ||
      wang_user.username ||
      wang_user.wang_username ||
      '用户';
    wang_noticeText.textContent = '当前已登录：' + wang_name;
    wang_notice.classList.remove('wang_hidden');
  }

  wang_renderNotice();

  if (wang_app.wang_query('success')) {
    wang_app.wang_toast('注册成功，请登录', 'success');
  }

  var wang_prefill = wang_app.wang_query('username');
  if (wang_prefill && !wang_usernameInput.value) {
    wang_usernameInput.value = wang_prefill;
  }

  /* ==================== 5. 实时校验 ==================== */

  wang_usernameInput.addEventListener('input', function () {
    if (wang_usernameInput.classList.contains('wang_input_invalid')) {
      wang_setError(wang_usernameInput, wang_usernameErr, wang_checkUsername(wang_usernameInput.value));
    }
  });

  wang_usernameInput.addEventListener('blur', function () {
    wang_setError(wang_usernameInput, wang_usernameErr, wang_checkUsername(wang_usernameInput.value));
  });

  wang_passwordInput.addEventListener('input', function () {
    if (wang_passwordInput.classList.contains('wang_input_invalid')) {
      wang_setError(wang_passwordInput, wang_passwordErr, wang_checkPassword(wang_passwordInput.value));
    }
  });

  wang_passwordInput.addEventListener('blur', function () {
    wang_setError(wang_passwordInput, wang_passwordErr, wang_checkPassword(wang_passwordInput.value));
  });

  /* ==================== 6. 提交登录 ==================== */

  wang_form.addEventListener('submit', function (wang_event) {
    wang_event.preventDefault();

    var wang_username = String(wang_usernameInput.value || '').trim();
    var wang_password = String(wang_passwordInput.value || '');
    var wang_usernameMsg = wang_checkUsername(wang_username);
    var wang_passwordMsg = wang_checkPassword(wang_password);

    wang_setError(wang_usernameInput, wang_usernameErr, wang_usernameMsg);
    wang_setError(wang_passwordInput, wang_passwordErr, wang_passwordMsg);

    if (wang_usernameMsg) {
      wang_usernameInput.focus();
      return;
    }
    if (wang_passwordMsg) {
      wang_passwordInput.focus();
      return;
    }

    wang_submitBtn.disabled = true;
    wang_submitBtn.textContent = '登录中…';

    wang_app
      .wang_api('/api/user/login', {
        method: 'POST',
        body: { username: wang_username, password: wang_password }
      })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        var wang_user = wang_normalizeUser(wang_data.user || wang_data);
        var wang_token = wang_data.token;

        if (!wang_token) {
          throw new Error('登录响应缺少 token');
        }

        wang_app.wang_setToken(wang_token);
        wang_app.wang_setUser(wang_user);
        console.log('[wang-login] 登录成功', wang_data);

        wang_app.wang_toast('登录成功', 'success');
        wang_renderNotice();

        var wang_target = wang_safeRedirect(wang_app.wang_query('redirect'));
        wang_window.setTimeout(function () {
          wang_window.location.href = wang_target;
        }, 500);
      })
      .catch(function (wang_err) {
        console.error('[wang-login] 登录失败', wang_err);
        wang_app.wang_toast(wang_err.message || '登录失败，请稍后重试', 'error');
      })
      .then(function () {
        wang_submitBtn.disabled = false;
        wang_submitBtn.textContent = '登 录';
      });
  });
})(window, document);
