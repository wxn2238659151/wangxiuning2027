/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 注册页逻辑：实时校验、兴趣标签多选、注册接口与偏好写入。
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp;
  if (!wang_app) {
    console.error('[wang-register] 公共脚本 WangApp 未加载');
    return;
  }

  var wang_form = wang_document.getElementById('wang_register_form');
  var wang_usernameInput = wang_document.getElementById('wang_register_username');
  var wang_nicknameInput = wang_document.getElementById('wang_register_nickname');
  var wang_passwordInput = wang_document.getElementById('wang_register_password');
  var wang_confirmInput = wang_document.getElementById('wang_register_confirm');
  var wang_usernameErr = wang_document.getElementById('wang_register_username_err');
  var wang_nicknameErr = wang_document.getElementById('wang_register_nickname_err');
  var wang_passwordErr = wang_document.getElementById('wang_register_password_err');
  var wang_confirmErr = wang_document.getElementById('wang_register_confirm_err');
  var wang_tagsErr = wang_document.getElementById('wang_register_tags_err');
  var wang_toggleBtn = wang_document.getElementById('wang_register_toggle');
  var wang_submitBtn = wang_document.getElementById('wang_register_submit');
  var wang_tagButtons = wang_document.querySelectorAll('[data-wang-tag]');

  var wang_usernameReg = /^[\w\u4e00-\u9fa5]{3,20}$/;
  var wang_selectedTags = [];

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

  function wang_checkNickname(wang_value) {
    var wang_v = String(wang_value || '').trim();
    if (wang_v.length > 20) {
      return '昵称不能超过 20 个字符';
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

  function wang_checkConfirm(wang_value) {
    var wang_v = String(wang_value || '');
    if (!wang_v) {
      return '请再次输入密码';
    }
    if (wang_v !== String(wang_passwordInput.value || '')) {
      return '两次输入的密码不一致';
    }
    return '';
  }

  function wang_setError(wang_input, wang_errorEl, wang_message) {
    wang_errorEl.textContent = wang_message || '';
    wang_errorEl.classList.toggle('wang_field_error_show', !!wang_message);
    if (wang_input) {
      wang_input.classList.toggle('wang_input_invalid', !!wang_message);
      wang_input.setAttribute('aria-invalid', wang_message ? 'true' : 'false');
    }
  }

  /* ==================== 2. 密码显隐 ==================== */

  if (wang_toggleBtn) {
    wang_toggleBtn.addEventListener('click', function () {
      var wang_isPassword = wang_passwordInput.type === 'password';
      wang_passwordInput.type = wang_isPassword ? 'text' : 'password';
      wang_toggleBtn.textContent = wang_isPassword ? '隐藏' : '显示';
      wang_toggleBtn.setAttribute('aria-label', wang_isPassword ? '隐藏密码' : '显示密码');
    });
  }

  /* ==================== 3. 兴趣标签多选 ==================== */

  function wang_updateTagButton(wang_btn) {
    var wang_tag = wang_btn.getAttribute('data-wang-tag');
    var wang_selected = wang_selectedTags.indexOf(wang_tag) !== -1;
    wang_btn.classList.toggle('wang_tag_option_selected', wang_selected);
    wang_btn.setAttribute('aria-pressed', wang_selected ? 'true' : 'false');
  }

  Array.prototype.forEach.call(wang_tagButtons, function (wang_btn) {
    wang_btn.addEventListener('click', function () {
      var wang_tag = wang_btn.getAttribute('data-wang-tag');
      var wang_index = wang_selectedTags.indexOf(wang_tag);
      if (wang_index === -1) {
        wang_selectedTags.push(wang_tag);
      } else {
        wang_selectedTags.splice(wang_index, 1);
      }
      wang_updateTagButton(wang_btn);
      if (wang_selectedTags.length) {
        wang_setError(null, wang_tagsErr, '');
      }
      console.log('[wang-register] 已选标签', wang_selectedTags.slice());
    });
  });

  /* ==================== 4. 实时校验 ==================== */

  wang_usernameInput.addEventListener('input', function () {
    wang_setError(wang_usernameInput, wang_usernameErr, wang_checkUsername(wang_usernameInput.value));
  });

  wang_nicknameInput.addEventListener('input', function () {
    wang_setError(wang_nicknameInput, wang_nicknameErr, wang_checkNickname(wang_nicknameInput.value));
  });

  wang_passwordInput.addEventListener('input', function () {
    wang_setError(wang_passwordInput, wang_passwordErr, wang_checkPassword(wang_passwordInput.value));
    if (wang_confirmInput.value) {
      wang_setError(wang_confirmInput, wang_confirmErr, wang_checkConfirm(wang_confirmInput.value));
    }
  });

  wang_confirmInput.addEventListener('input', function () {
    wang_setError(wang_confirmInput, wang_confirmErr, wang_checkConfirm(wang_confirmInput.value));
  });

  wang_usernameInput.addEventListener('blur', function () {
    wang_setError(wang_usernameInput, wang_usernameErr, wang_checkUsername(wang_usernameInput.value));
  });

  wang_passwordInput.addEventListener('blur', function () {
    wang_setError(wang_passwordInput, wang_passwordErr, wang_checkPassword(wang_passwordInput.value));
  });

  wang_confirmInput.addEventListener('blur', function () {
    wang_setError(wang_confirmInput, wang_confirmErr, wang_checkConfirm(wang_confirmInput.value));
  });

  /* ==================== 5. 提交注册 ==================== */

  wang_form.addEventListener('submit', function (wang_event) {
    wang_event.preventDefault();

    var wang_username = String(wang_usernameInput.value || '').trim();
    var wang_nickname = String(wang_nicknameInput.value || '').trim();
    var wang_password = String(wang_passwordInput.value || '');
    var wang_confirm = String(wang_confirmInput.value || '');

    var wang_usernameMsg = wang_checkUsername(wang_username);
    var wang_nicknameMsg = wang_checkNickname(wang_nickname);
    var wang_passwordMsg = wang_checkPassword(wang_password);
    var wang_confirmMsg = wang_checkConfirm(wang_confirm);
    var wang_tagsMsg = wang_selectedTags.length ? '' : '请至少选择 1 个兴趣标签';

    wang_setError(wang_usernameInput, wang_usernameErr, wang_usernameMsg);
    wang_setError(wang_nicknameInput, wang_nicknameErr, wang_nicknameMsg);
    wang_setError(wang_passwordInput, wang_passwordErr, wang_passwordMsg);
    wang_setError(wang_confirmInput, wang_confirmErr, wang_confirmMsg);
    wang_setError(null, wang_tagsErr, wang_tagsMsg);

    if (wang_usernameMsg) {
      wang_usernameInput.focus();
      return;
    }
    if (wang_passwordMsg) {
      wang_passwordInput.focus();
      return;
    }
    if (wang_confirmMsg) {
      wang_confirmInput.focus();
      return;
    }
    if (wang_tagsMsg) {
      wang_app.wang_toast(wang_tagsMsg, 'error');
      return;
    }

    var wang_preferences = {};
    wang_selectedTags.forEach(function (wang_tag) {
      wang_preferences[wang_tag] = 3;
    });

    wang_submitBtn.disabled = true;
    wang_submitBtn.textContent = '注册中…';

    wang_app
      .wang_api('/api/user/register', {
        method: 'POST',
        body: {
          username: wang_username,
          password: wang_password,
          nickname: wang_nickname || wang_username,
          preferences: wang_preferences
        }
      })
      .then(function (wang_res) {
        console.log('[wang-register] 注册成功', wang_res.data);

        try {
          wang_window.localStorage.setItem('wang_preferences', JSON.stringify(wang_preferences));
        } catch (wang_err) {
          console.error('[wang-register] 写入本地偏好失败', wang_err);
        }

        wang_app.wang_toast('注册成功，正在前往登录', 'success');
        var wang_target =
          'login.html?success=1&username=' + encodeURIComponent(wang_username);
        wang_window.setTimeout(function () {
          wang_window.location.href = wang_target;
        }, 800);
      })
      .catch(function (wang_err) {
        console.error('[wang-register] 注册失败', wang_err);
        wang_app.wang_toast(wang_err.message || '注册失败，请稍后重试', 'error');
      })
      .then(function () {
        wang_submitBtn.disabled = false;
        wang_submitBtn.textContent = '注册并前往登录';
      });
  });
})(window, document);
