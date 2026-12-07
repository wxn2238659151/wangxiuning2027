/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大连旅游移动端 —— 全站公共脚本
 * 暴露全局对象 window.WangApp，提供接口请求、登录态、Toast、URL 参数、
 * 防抖、浏览量格式化、返回顶部与底部导航等公共能力。
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_storage_key_token = 'wang_token';
  var wang_storage_key_user = 'wang_user';

  /* ==================== 1. 本地存储 ==================== */

  function wang_readStorage(wang_key) {
    try {
      return wang_window.localStorage.getItem(wang_key);
    } catch (wang_err) {
      console.error('[wang] 读取本地存储失败', wang_key, wang_err);
      return null;
    }
  }

  function wang_writeStorage(wang_key, wang_value) {
    try {
      wang_window.localStorage.setItem(wang_key, wang_value);
    } catch (wang_err) {
      console.error('[wang] 写入本地存储失败', wang_key, wang_err);
    }
  }

  function wang_removeStorage(wang_key) {
    try {
      wang_window.localStorage.removeItem(wang_key);
    } catch (wang_err) {
      console.error('[wang] 清除本地存储失败', wang_key, wang_err);
    }
  }

  /* ==================== 2. 登录态 ==================== */

  function wang_getToken() {
    return wang_readStorage(wang_storage_key_token) || '';
  }

  function wang_setToken(wang_token) {
    if (wang_token) {
      wang_writeStorage(wang_storage_key_token, String(wang_token));
    } else {
      wang_removeStorage(wang_storage_key_token);
    }
  }

  function wang_clearToken() {
    wang_removeStorage(wang_storage_key_token);
  }

  function wang_getUser() {
    var wang_raw = wang_readStorage(wang_storage_key_user);
    if (!wang_raw) {
      return null;
    }
    try {
      return JSON.parse(wang_raw);
    } catch (wang_err) {
      console.error('[wang] 用户信息解析失败', wang_err);
      return null;
    }
  }

  function wang_setUser(wang_user) {
    if (wang_user) {
      wang_writeStorage(wang_storage_key_user, JSON.stringify(wang_user));
    } else {
      wang_removeStorage(wang_storage_key_user);
    }
  }

  function wang_clearUser() {
    wang_removeStorage(wang_storage_key_user);
  }

  function wang_isLogin() {
    return !!wang_getToken();
  }

  /* ==================== 3. URL 工具 ==================== */

  function wang_query(wang_name) {
    try {
      return new URLSearchParams(wang_window.location.search).get(wang_name);
    } catch (wang_err) {
      console.error('[wang] 解析 URL 参数失败', wang_err);
      return null;
    }
  }

  function wang_currentUrl() {
    return wang_window.location.pathname + wang_window.location.search + wang_window.location.hash;
  }

  function wang_isLoginPage() {
    return /(^|\/)login\.html$/i.test(wang_window.location.pathname);
  }

  function wang_buildApiUrl(wang_path, wang_params) {
    var wang_url;
    if (/^https?:\/\//i.test(wang_path) || wang_path.indexOf('//') === 0) {
      wang_url = wang_path;
    } else {
      var wang_prefix = wang_path.charAt(0) === '/' ? '' : '/';
      if (/^https?:/i.test(wang_window.location.protocol)) {
        wang_url = wang_window.location.origin + wang_prefix + wang_path;
      } else {
        wang_url = wang_prefix + wang_path;
      }
    }

    if (!wang_params) {
      return wang_url;
    }

    var wang_pairs = [];
    Object.keys(wang_params).forEach(function (wang_key) {
      var wang_value = wang_params[wang_key];
      if (wang_value === undefined || wang_value === null || wang_value === '') {
        return;
      }
      wang_pairs.push(
        encodeURIComponent(wang_key) + '=' + encodeURIComponent(wang_value)
      );
    });

    if (!wang_pairs.length) {
      return wang_url;
    }
    var wang_sep = wang_url.indexOf('?') === -1 ? '?' : '&';
    return wang_url + wang_sep + wang_pairs.join('&');
  }

  /* ==================== 4. 登录拦截 ==================== */

  function wang_handleUnauthorized(wang_redirect) {
    wang_clearToken();
    wang_clearUser();
    if (wang_isLoginPage()) {
      return;
    }
    var wang_target =
      wang_redirect ||
      wang_window.location.pathname + wang_window.location.search;
    wang_window.location.href =
      'login.html?redirect=' + encodeURIComponent(wang_target);
  }

  function wang_requireLogin(wang_redirect) {
    if (wang_isLogin()) {
      return true;
    }
    wang_toast('请先登录', 'error');
    var wang_target = wang_redirect || wang_currentUrl();
    wang_window.setTimeout(function () {
      if (!wang_isLoginPage()) {
        wang_window.location.href =
          'login.html?redirect=' + encodeURIComponent(wang_target);
      }
    }, 600);
    return false;
  }

  /* ==================== 5. 接口请求 ==================== */

  /**
   * 统一接口请求。
   * @param {string} wang_path 接口路径，如 '/api/attractions/list'
   * @param {object} [wang_options] fetch 配置；body 可为对象（自动 JSON）、
   *   FormData 或字符串；params 为查询参数对象
   * @returns {Promise<{code:number,msg:string,data:*}>} 成功时返回完整响应体
   */
  function wang_api(wang_path, wang_options) {
    var wang_opts = wang_options || {};
    var wang_method = String(wang_opts.method || 'GET').toUpperCase();
    var wang_url = wang_buildApiUrl(wang_path, wang_opts.params);

    var wang_headers = {};
    wang_headers['Accept'] = 'application/json';
    if (wang_opts.headers) {
      Object.keys(wang_opts.headers).forEach(function (wang_key) {
        wang_headers[wang_key] = wang_opts.headers[wang_key];
      });
    }

    var wang_token = wang_getToken();
    if (wang_token) {
      wang_headers['Authorization'] = 'Bearer ' + wang_token;
    }

    var wang_fetch_options = {
      method: wang_method,
      headers: wang_headers,
      credentials: 'same-origin'
    };

    if (wang_opts.signal) {
      wang_fetch_options.signal = wang_opts.signal;
    }

    if (wang_opts.body !== undefined && wang_method !== 'GET' && wang_method !== 'HEAD') {
      if (typeof FormData !== 'undefined' && wang_opts.body instanceof FormData) {
        wang_fetch_options.body = wang_opts.body;
      } else if (typeof wang_opts.body === 'string') {
        wang_fetch_options.body = wang_opts.body;
      } else {
        wang_headers['Content-Type'] = 'application/json';
        wang_fetch_options.body = JSON.stringify(wang_opts.body);
      }
    }

    return wang_window
      .fetch(wang_url, wang_fetch_options)
      .then(function (wang_res) {
        return wang_res.text().then(function (wang_text) {
          var wang_body;
          try {
            wang_body = wang_text ? JSON.parse(wang_text) : {};
          } catch (wang_err) {
            throw new Error('接口返回非 JSON 数据（HTTP ' + wang_res.status + '）');
          }

          if (wang_res.status === 401 || (wang_body && wang_body.code === 401)) {
            wang_handleUnauthorized();
            var wang_auth_err = new Error(
              (wang_body && wang_body.msg) || '登录已过期，请重新登录'
            );
            wang_auth_err.code = 401;
            throw wang_auth_err;
          }

          if (!wang_body || typeof wang_body !== 'object' || wang_body.code !== 0) {
            var wang_api_err = new Error(
              (wang_body && wang_body.msg) || '请求失败（HTTP ' + wang_res.status + '）'
            );
            wang_api_err.code = wang_body ? wang_body.code : wang_res.status;
            wang_api_err.data = wang_body ? wang_body.data : null;
            throw wang_api_err;
          }

          console.log('[wang] 接口响应', wang_path, wang_body.data);
          return wang_body;
        });
      })
      .catch(function (wang_err) {
        console.error('[wang] 接口请求失败', wang_path, wang_err);
        throw wang_err;
      });
  }

  /* ==================== 6. Toast ==================== */

  function wang_toast(wang_msg, wang_type) {
    if (!wang_document.body) {
      return;
    }
    var wang_el = wang_document.createElement('div');
    wang_el.className = 'wang_toast' + (wang_type ? ' wang_toast_' + wang_type : '');
    wang_el.setAttribute('role', 'status');
    wang_el.textContent = wang_msg === undefined || wang_msg === null ? '' : String(wang_msg);
    wang_document.body.appendChild(wang_el);

    wang_window.setTimeout(function () {
      if (wang_el.parentNode) {
        wang_el.parentNode.removeChild(wang_el);
      }
    }, 1800);
  }

  /* ==================== 7. 通用工具 ==================== */

  function wang_debounce(wang_fn, wang_delay) {
    var wang_timer = null;
    var wang_wait = typeof wang_delay === 'number' ? wang_delay : 300;
    return function () {
      var wang_context = this;
      var wang_args = arguments;
      if (wang_timer) {
        wang_window.clearTimeout(wang_timer);
      }
      wang_timer = wang_window.setTimeout(function () {
        wang_timer = null;
        wang_fn.apply(wang_context, wang_args);
      }, wang_wait);
    };
  }

  function wang_formatViews(wang_n) {
    var wang_num = Number(wang_n);
    if (!isFinite(wang_num) || wang_num < 0) {
      return '0';
    }
    if (wang_num >= 10000) {
      var wang_wan = (wang_num / 10000).toFixed(1);
      wang_wan = wang_wan.replace(/\.0$/, '');
      return wang_wan + '万';
    }
    return String(wang_num);
  }

  /* ==================== 8. 返回顶部 ==================== */

  function wang_createBackTop() {
    var wang_btn = wang_document.createElement('button');
    wang_btn.type = 'button';
    wang_btn.className = 'wang_back_top';
    wang_btn.setAttribute('aria-label', '返回顶部');
    if (wang_window.WangIcons && typeof wang_window.WangIcons.render === 'function') {
      wang_btn.innerHTML = wang_window.WangIcons.render('back', 'wang_back_top_icon');
    } else {
      wang_btn.innerHTML =
        '<svg class="wang_icon wang_back_top_icon" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
        'stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M19.5 12h-14"/><path d="M10.5 6.6 5.1 12l5.4 5.4"/></svg>';
    }
    wang_document.body.appendChild(wang_btn);
    return wang_btn;
  }

  function wang_initBackTop() {
    var wang_btn = wang_document.querySelector('.wang_back_top');
    if (!wang_btn) {
      wang_btn = wang_createBackTop();
    }

    function wang_toggle() {
      var wang_top =
        wang_window.pageYOffset || wang_document.documentElement.scrollTop || 0;
      if (wang_top > 300) {
        wang_btn.classList.add('wang_back_top_show');
      } else {
        wang_btn.classList.remove('wang_back_top_show');
      }
    }

    wang_btn.addEventListener('click', function () {
      try {
        wang_window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (wang_err) {
        wang_window.scrollTo(0, 0);
      }
    });

    wang_window.addEventListener('scroll', wang_toggle, { passive: true });
    wang_toggle();
    return wang_btn;
  }

  /* ==================== 9. 底部导航 ==================== */

  function wang_detectNav() {
    var wang_page = wang_window.location.pathname.split('/').pop() || 'index.html';
    if (/^list\.html$/i.test(wang_page) || /^detail\.html$/i.test(wang_page)) {
      return 'list';
    }
    if (/^search\.html$/i.test(wang_page)) {
      return 'search';
    }
    if (/^profile\.html$/i.test(wang_page)) {
      return wang_window.location.hash === '#trip' ? 'trip' : 'profile';
    }
    if (/^index\.html$/i.test(wang_page) || wang_page === '') {
      return 'home';
    }
    return '';
  }

  function wang_initBottomNav(wang_active) {
    var wang_current = wang_active || wang_detectNav();
    var wang_items = wang_document.querySelectorAll('[data-wang-nav]');
    Array.prototype.forEach.call(wang_items, function (wang_item) {
      var wang_name = wang_item.getAttribute('data-wang-nav');
      var wang_matched = !!wang_current && wang_name === wang_current;
      wang_item.classList.toggle('wang_bottom_nav_active', wang_matched);
      if (wang_matched) {
        wang_item.setAttribute('aria-current', 'page');
      } else {
        wang_item.removeAttribute('aria-current');
      }
    });
    return wang_current;
  }

  /* ==================== 10. 导出 ==================== */

  wang_window.WangApp = {
    wang_api: wang_api,
    wang_getToken: wang_getToken,
    wang_setToken: wang_setToken,
    wang_clearToken: wang_clearToken,
    wang_getUser: wang_getUser,
    wang_setUser: wang_setUser,
    wang_clearUser: wang_clearUser,
    wang_isLogin: wang_isLogin,
    wang_requireLogin: wang_requireLogin,
    wang_toast: wang_toast,
    wang_query: wang_query,
    wang_debounce: wang_debounce,
    wang_formatViews: wang_formatViews,
    wang_initBackTop: wang_initBackTop,
    wang_initBottomNav: wang_initBottomNav
  };
})(window, document);
