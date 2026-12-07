/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理端 —— 公共脚本
 * 提供管理员鉴权、后台框架渲染（侧边栏/顶栏）、请求封装、分页组件、
 * 弹层工具、日期与偏好标签格式化等能力，暴露 window.WangAdmin。
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_nav_items = [
    { wang_file: 'index.html', wang_label: '仪表盘', wang_icon: 'home' },
    { wang_file: 'attractions.html', wang_label: '景点管理', wang_icon: 'location' },
    { wang_file: 'users.html', wang_label: '用户管理', wang_icon: 'user' },
    { wang_file: 'trips.html', wang_label: '行程管理', wang_icon: 'calendar' }
  ];

  /* ==================== 1. 工具函数 ==================== */

  function wang_icon(wang_name, wang_class) {
    if (wang_window.WangIcons && typeof wang_window.WangIcons.render === 'function') {
      return wang_window.WangIcons.render(wang_name, wang_class);
    }
    return '';
  }

  function wang_currentFile() {
    var wang_parts = wang_window.location.pathname.split('/');
    var wang_file = wang_parts[wang_parts.length - 1];
    return wang_file || 'index.html';
  }

  function wang_escapeHtml(wang_value) {
    if (wang_value === undefined || wang_value === null) {
      return '';
    }
    return String(wang_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function wang_pad(wang_num) {
    return wang_num < 10 ? '0' + wang_num : String(wang_num);
  }

  function wang_formatDate(wang_value) {
    if (!wang_value) {
      return '-';
    }
    var wang_date = new Date(wang_value);
    if (isNaN(wang_date.getTime())) {
      return String(wang_value);
    }
    return (
      wang_date.getFullYear() +
      '-' + wang_pad(wang_date.getMonth() + 1) +
      '-' + wang_pad(wang_date.getDate()) +
      ' ' + wang_pad(wang_date.getHours()) +
      ':' + wang_pad(wang_date.getMinutes())
    );
  }

  function wang_parseTags(wang_text) {
    if (Array.isArray(wang_text)) {
      return wang_text;
    }
    if (!wang_text) {
      return [];
    }
    return String(wang_text)
      .split(/[,，、;；\s]+/)
      .map(function (wang_item) {
        return wang_item.trim();
      })
      .filter(function (wang_item) {
        return !!wang_item;
      });
  }

  function wang_preferencesToText(wang_preferences) {
    if (!wang_preferences) {
      return '';
    }
    var wang_object = wang_preferences;
    if (typeof wang_object === 'string') {
      try {
        wang_object = JSON.parse(wang_object);
      } catch (wang_err) {
        console.error('[wang-admin] 偏好解析失败', wang_err);
        return '';
      }
    }
    if (!wang_object || typeof wang_object !== 'object' || Array.isArray(wang_object)) {
      return '';
    }
    return Object.keys(wang_object)
      .map(function (wang_key) {
        return wang_key + ':' + wang_object[wang_key];
      })
      .join('，');
  }

  function wang_textToPreferences(wang_text) {
    var wang_result = {};
    if (!wang_text) {
      return wang_result;
    }
    String(wang_text)
      .split(/[,，、;；]+/)
      .forEach(function (wang_seg) {
        var wang_part = wang_seg.trim();
        if (!wang_part) {
          return;
        }
        var wang_match = wang_part.split(/[:：]/);
        var wang_tag = (wang_match[0] || '').trim();
        if (!wang_tag) {
          return;
        }
        var wang_weight = parseFloat(wang_match[1]);
        if (!isFinite(wang_weight) || wang_weight <= 0) {
          wang_weight = 1;
        }
        wang_result[wang_tag] = wang_weight;
      });
    return wang_result;
  }

  function wang_confirm(wang_message) {
    return wang_window.confirm(wang_message);
  }

  /* ==================== 2. 鉴权 ==================== */

  function wang_guard(wang_file) {
    var wang_target = '/admin/' + (wang_file || wang_currentFile());
    var wang_token = wang_window.WangApp.wang_getToken();
    var wang_user = wang_window.WangApp.wang_getUser();

    if (!wang_token) {
      wang_window.location.replace('../login.html?redirect=' + wang_target);
      return false;
    }

    if (!wang_user || wang_user.role !== 'admin') {
      wang_window.WangApp.wang_toast('无管理权限', 'error');
      wang_window.setTimeout(function () {
        wang_window.location.replace('../index.html');
      }, 900);
      return false;
    }

    return true;
  }

  /* ==================== 3. 后台框架 ==================== */

  function wang_renderSidebar(wang_activeFile) {
    var wang_mount = wang_document.getElementById('wang_admin_sidebar');
    if (!wang_mount) {
      return;
    }
    var wang_user = wang_window.WangApp.wang_getUser() || {};

    var wang_navHtml = wang_nav_items
      .map(function (wang_item) {
        var wang_active = wang_item.wang_file === wang_activeFile;
        return (
          '<a class="wang_admin_nav_item' + (wang_active ? ' wang_admin_nav_active' : '') + '" ' +
          'href="./' + wang_item.wang_file + '"' + (wang_active ? ' aria-current="page"' : '') + '>' +
          wang_icon(wang_item.wang_icon) +
          '<span>' + wang_escapeHtml(wang_item.wang_label) + '</span>' +
          '</a>'
        );
      })
      .join('');

    wang_mount.innerHTML =
      '<div class="wang_admin_brand">' +
        '<span class="wang_admin_brand_logo">' + wang_icon('admin') + '</span>' +
        '<span class="wang_admin_brand_text">' +
          '<span class="wang_admin_brand_title">大连旅游后台</span>' +
          '<span class="wang_admin_brand_sub">Manage Center</span>' +
        '</span>' +
      '</div>' +
      '<nav class="wang_admin_nav" aria-label="后台导航">' +
        '<p class="wang_admin_nav_label">内容管理</p>' +
        wang_navHtml +
        '<p class="wang_admin_nav_label">站点</p>' +
        '<a class="wang_admin_nav_item" href="../index.html">' +
          wang_icon('arrow') +
          '<span>返回前台</span>' +
        '</a>' +
      '</nav>' +
      '<div class="wang_admin_sidebar_footer">' +
        '<div class="wang_admin_sidebar_user">' +
          wang_icon('user') +
          '<span class="wang_admin_sidebar_user_name">' +
            wang_escapeHtml(wang_user.nickname || wang_user.username || '管理员') +
          '</span>' +
        '</div>' +
        '<button type="button" class="wang_admin_sidebar_logout" id="wang_admin_logout">' +
          wang_icon('logout') +
          '<span>退出登录</span>' +
        '</button>' +
      '</div>';
  }

  function wang_renderTopbar(wang_title) {
    var wang_mount = wang_document.getElementById('wang_admin_topbar');
    if (!wang_mount) {
      return;
    }
    var wang_user = wang_window.WangApp.wang_getUser() || {};
    wang_mount.innerHTML =
      '<button type="button" class="wang_admin_toggle" id="wang_admin_toggle" aria-label="打开导航">' +
        wang_icon('list') +
      '</button>' +
      '<h1 class="wang_admin_topbar_title">' + wang_escapeHtml(wang_title || '后台管理') + '</h1>' +
      '<span class="wang_admin_topbar_user">' +
        wang_icon('user') +
        '<span>' + wang_escapeHtml(wang_user.nickname || wang_user.username || '管理员') + '</span>' +
      '</span>';
  }

  function wang_toggleSidebar(wang_open) {
    var wang_sidebar = wang_document.getElementById('wang_admin_sidebar');
    var wang_mask = wang_document.getElementById('wang_admin_mask');
    if (!wang_sidebar || !wang_mask) {
      return;
    }
    wang_sidebar.classList.toggle('wang_admin_sidebar_open', wang_open);
    wang_mask.classList.toggle('wang_admin_mask_show', wang_open);
  }

  function wang_bindShell() {
    var wang_toggle = wang_document.getElementById('wang_admin_toggle');
    var wang_mask = wang_document.getElementById('wang_admin_mask');
    var wang_logout = wang_document.getElementById('wang_admin_logout');

    if (wang_toggle) {
      wang_toggle.addEventListener('click', function () {
        var wang_sidebar = wang_document.getElementById('wang_admin_sidebar');
        var wang_open = !!(wang_sidebar && wang_sidebar.classList.contains('wang_admin_sidebar_open'));
        wang_toggleSidebar(!wang_open);
      });
    }

    if (wang_mask) {
      wang_mask.addEventListener('click', function () {
        wang_toggleSidebar(false);
      });
    }

    if (wang_logout) {
      wang_logout.addEventListener('click', function () {
        wang_window.WangApp.wang_clearToken();
        wang_window.WangApp.wang_clearUser();
        wang_window.WangApp.wang_toast('已退出登录', 'success');
        wang_window.setTimeout(function () {
          wang_window.location.replace('../login.html');
        }, 500);
      });
    }
  }

  /**
   * 初始化后台页：鉴权 + 渲染侧边栏与顶栏。
   * @param {{wang_file:string, wang_title:string}} wang_opts
   * @returns {boolean} 鉴权通过返回 true
   */
  function wang_init(wang_opts) {
    var wang_options = wang_opts || {};
    var wang_file = wang_options.wang_file || wang_currentFile();
    if (!wang_guard(wang_file)) {
      return false;
    }
    wang_renderSidebar(wang_file);
    wang_renderTopbar(wang_options.wang_title);
    wang_bindShell();
    if (wang_window.WangIcons && typeof wang_window.WangIcons.mount === 'function') {
      wang_window.WangIcons.mount();
    }
    return true;
  }

  /* ==================== 4. 请求封装 ==================== */

  function wang_fetch(wang_path, wang_options) {
    return wang_window.WangApp.wang_api(wang_path, wang_options).catch(function (wang_err) {
      if (wang_err && wang_err.code === 401) {
        var wang_redirect = '/admin/' + wang_currentFile();
        try {
          wang_window.location.replace('../login.html?redirect=' + wang_redirect);
        } catch (wang_navErr) {
          console.error('[wang-admin] 跳转登录页失败', wang_navErr);
        }
      }
      return Promise.reject(wang_err);
    });
  }

  /* ==================== 5. 分页组件 ==================== */

  /**
   * 渲染分页条。
   * @param {HTMLElement} wang_container 容器
   * @param {{wang_page:number, wang_size:number, wang_total:number}} wang_meta
   * @param {function(number):void} wang_onChange 页码变化回调
   */
  function wang_renderPager(wang_container, wang_meta, wang_onChange) {
    if (!wang_container) {
      return;
    }
    var wang_page = Math.max(1, parseInt(wang_meta.wang_page, 10) || 1);
    var wang_size = Math.max(1, parseInt(wang_meta.wang_size, 10) || 10);
    var wang_total = Math.max(0, parseInt(wang_meta.wang_total, 10) || 0);
    var wang_totalPages = Math.max(1, Math.ceil(wang_total / wang_size));

    if (wang_page > wang_totalPages) {
      wang_page = wang_totalPages;
    }

    var wang_start = Math.max(1, wang_page - 2);
    var wang_end = Math.min(wang_totalPages, wang_page + 2);
    var wang_btns = [];

    wang_btns.push(
      '<button type="button" class="wang_admin_pager_btn" data-wang-page="' + (wang_page - 1) + '"' +
      (wang_page <= 1 ? ' disabled' : '') + '>上一页</button>'
    );

    if (wang_start > 1) {
      wang_btns.push('<button type="button" class="wang_admin_pager_btn" data-wang-page="1">1</button>');
      if (wang_start > 2) {
        wang_btns.push('<span class="wang_admin_pager_info">…</span>');
      }
    }

    for (var wang_i = wang_start; wang_i <= wang_end; wang_i++) {
      wang_btns.push(
        '<button type="button" class="wang_admin_pager_btn' +
        (wang_i === wang_page ? ' wang_admin_pager_btn_active' : '') +
        '" data-wang-page="' + wang_i + '">' + wang_i + '</button>'
      );
    }

    if (wang_end < wang_totalPages) {
      if (wang_end < wang_totalPages - 1) {
        wang_btns.push('<span class="wang_admin_pager_info">…</span>');
      }
      wang_btns.push(
        '<button type="button" class="wang_admin_pager_btn" data-wang-page="' + wang_totalPages + '">' +
        wang_totalPages + '</button>'
      );
    }

    wang_btns.push(
      '<button type="button" class="wang_admin_pager_btn" data-wang-page="' + (wang_page + 1) + '"' +
      (wang_page >= wang_totalPages ? ' disabled' : '') + '>下一页</button>'
    );

    wang_container.innerHTML =
      '<div class="wang_admin_pager">' +
        '<span class="wang_admin_pager_info">共 ' + wang_total + ' 条 · 第 ' + wang_page +
          ' / ' + wang_totalPages + ' 页</span>' +
        '<div class="wang_admin_pager_btns">' + wang_btns.join('') + '</div>' +
      '</div>';

    Array.prototype.forEach.call(
      wang_container.querySelectorAll('[data-wang-page]'),
      function (wang_btn) {
        wang_btn.addEventListener('click', function () {
          var wang_target = parseInt(wang_btn.getAttribute('data-wang-page'), 10);
          if (!wang_target || wang_target === wang_page || wang_target < 1 || wang_target > wang_totalPages) {
            return;
          }
          wang_onChange(wang_target);
        });
      }
    );
  }

  /* ==================== 6. 弹层工具 ==================== */

  function wang_openModal(wang_id) {
    var wang_modal = wang_document.getElementById(wang_id);
    if (!wang_modal) {
      return;
    }
    wang_modal.classList.add('wang_admin_modal_show');
    wang_document.body.style.overflow = 'hidden';
  }

  function wang_closeModal(wang_id) {
    var wang_modal = wang_document.getElementById(wang_id);
    if (!wang_modal) {
      return;
    }
    wang_modal.classList.remove('wang_admin_modal_show');
    wang_document.body.style.overflow = '';
  }

  function wang_bindModal(wang_id) {
    var wang_modal = wang_document.getElementById(wang_id);
    if (!wang_modal) {
      return;
    }
    wang_modal.addEventListener('click', function (wang_event) {
      if (wang_event.target === wang_modal) {
        wang_closeModal(wang_id);
      }
    });
    Array.prototype.forEach.call(
      wang_modal.querySelectorAll('[data-wang-modal-close]'),
      function (wang_btn) {
        wang_btn.addEventListener('click', function () {
          wang_closeModal(wang_id);
        });
      }
    );
  }

  function wang_showFormError(wang_id, wang_message) {
    var wang_el = wang_document.getElementById(wang_id);
    if (!wang_el) {
      return;
    }
    wang_el.textContent = wang_message || '';
    wang_el.classList.toggle('wang_admin_form_error_show', !!wang_message);
  }

  function wang_clearFormError(wang_id) {
    wang_showFormError(wang_id, '');
  }

  /* ==================== 7. 导出 ==================== */

  wang_window.WangAdmin = {
    wang_icon: wang_icon,
    wang_guard: wang_guard,
    wang_init: wang_init,
    wang_fetch: wang_fetch,
    wang_escapeHtml: wang_escapeHtml,
    wang_formatDate: wang_formatDate,
    wang_parseTags: wang_parseTags,
    wang_preferencesToText: wang_preferencesToText,
    wang_textToPreferences: wang_textToPreferences,
    wang_confirm: wang_confirm,
    wang_renderPager: wang_renderPager,
    wang_openModal: wang_openModal,
    wang_closeModal: wang_closeModal,
    wang_bindModal: wang_bindModal,
    wang_showFormError: wang_showFormError,
    wang_clearFormError: wang_clearFormError
  };
})(window, document);
