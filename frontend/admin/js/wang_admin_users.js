/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台用户管理：搜索、分页、列表、编辑昵称 / 角色 / 偏好、删除（管理员保护）。
 */

(function (wang_window, wang_document) {
  'use strict';

  if (!wang_window.WangAdmin || !WangAdmin.wang_init({ wang_file: 'users.html', wang_title: '用户管理' })) {
    return;
  }

  var wang_list_url = '/api/admin/users/list';
  var wang_save_url = '/api/admin/users';
  var wang_state = { wang_page: 1, wang_size: 10, wang_total: 0, wang_kw: '' };
  var wang_record_map = {};
  var wang_submitting = false;

  var wang_dom = {
    wang_search: wang_document.getElementById('wang_admin_user_search'),
    wang_searchBtn: wang_document.getElementById('wang_admin_user_search_btn'),
    wang_tbody: wang_document.getElementById('wang_admin_user_tbody'),
    wang_pager: wang_document.getElementById('wang_admin_user_pager'),
    wang_modalTitle: wang_document.getElementById('wang_admin_user_modal_title'),
    wang_error: 'wang_admin_user_error',
    wang_submitBtn: wang_document.getElementById('wang_admin_user_submit')
  };

  /* ==================== 1. 列表加载与渲染 ==================== */

  function wang_renderLoading() {
    wang_dom.wang_tbody.innerHTML =
      '<tr><td colspan="7" class="wang_admin_loading">数据加载中…</td></tr>';
    wang_dom.wang_pager.innerHTML = '';
  }

  function wang_renderPreferences(wang_preferences) {
    if (!wang_preferences || typeof wang_preferences !== 'object') {
      return '<span class="wang_admin_cell_muted">—</span>';
    }
    var wang_keys = Object.keys(wang_preferences);
    if (!wang_keys.length) {
      return '<span class="wang_admin_cell_muted">—</span>';
    }
    return (
      '<div class="wang_admin_tags">' +
      wang_keys
        .map(function (wang_key) {
          return '<span class="wang_admin_tag">' + WangAdmin.wang_escapeHtml(wang_key) +
            ' ×' + WangAdmin.wang_escapeHtml(wang_preferences[wang_key]) + '</span>';
        })
        .join('') +
      '</div>'
    );
  }

  function wang_renderList(wang_list) {
    if (!wang_list || !wang_list.length) {
      wang_dom.wang_tbody.innerHTML =
        '<tr><td colspan="7" class="wang_admin_empty">暂无符合条件的用户</td></tr>';
      return;
    }

    wang_dom.wang_tbody.innerHTML = wang_list
      .map(function (wang_item, wang_index) {
        var wang_id = wang_item.wang_id;
        var wang_seq = (wang_state.wang_page - 1) * wang_state.wang_size + wang_index + 1;
        var wang_username = wang_item.wang_username || '';
        var wang_isAdmin = wang_item.wang_role === 'admin' || wang_username === 'admin';
        var wang_roleText = wang_item.wang_role === 'admin' ? '管理员' : '普通用户';
        var wang_roleClass = wang_item.wang_role === 'admin' ? 'wang_admin_role_admin' : 'wang_admin_role_user';

        var wang_deleteBtn = wang_isAdmin
          ? '<button type="button" class="wang_admin_btn wang_admin_btn_sm wang_admin_btn_danger" disabled ' +
              'title="管理员账号不可删除">' +
              '<span data-wang-icon="trash"></span><span>删除</span>' +
            '</button>' +
            '<span class="wang_admin_disable_hint">管理员账号不可删除</span>'
          : '<button type="button" class="wang_admin_btn wang_admin_btn_sm wang_admin_btn_danger" ' +
              'data-wang-delete="' + wang_id + '" data-wang-username="' +
              WangAdmin.wang_escapeHtml(wang_username) + '">' +
              '<span data-wang-icon="trash"></span><span>删除</span>' +
            '</button>';

        return (
          '<tr>' +
            '<td class="wang_admin_cell_muted">' + wang_seq + '</td>' +
            '<td class="wang_admin_cell_strong">' + WangAdmin.wang_escapeHtml(wang_username) + '</td>' +
            '<td>' + WangAdmin.wang_escapeHtml(wang_item.wang_nickname || '—') + '</td>' +
            '<td><span class="wang_admin_role ' + wang_roleClass + '">' + wang_roleText + '</span></td>' +
            '<td>' + wang_renderPreferences(wang_item.wang_preferences) + '</td>' +
            '<td class="wang_admin_cell_nowrap wang_admin_cell_muted">' +
              WangAdmin.wang_formatDate(wang_item.wang_created_at) +
            '</td>' +
            '<td>' +
              '<div class="wang_admin_btn_group">' +
                '<button type="button" class="wang_admin_btn wang_admin_btn_sm" data-wang-edit="' + wang_id + '">' +
                  '<span data-wang-icon="edit"></span><span>编辑</span>' +
                '</button>' +
                wang_deleteBtn +
              '</div>' +
            '</td>' +
          '</tr>'
        );
      })
      .join('');

    if (wang_window.WangIcons && typeof wang_window.WangIcons.mount === 'function') {
      wang_window.WangIcons.mount();
    }
  }

  function wang_renderPager() {
    WangAdmin.wang_renderPager(
      wang_dom.wang_pager,
      { wang_page: wang_state.wang_page, wang_size: wang_state.wang_size, wang_total: wang_state.wang_total },
      function (wang_page) {
        wang_state.wang_page = wang_page;
        wang_loadList();
      }
    );
  }

  function wang_loadList() {
    wang_renderLoading();
    WangAdmin.wang_fetch(wang_list_url, {
      params: { page: wang_state.wang_page, size: wang_state.wang_size, kw: wang_state.wang_kw }
    })
      .then(function (wang_body) {
        var wang_data = wang_body.data || {};
        var wang_list = wang_data.list || [];
        wang_state.wang_total = Number(wang_data.total) || 0;
        wang_record_map = {};
        wang_list.forEach(function (wang_item) {
          wang_record_map[String(wang_item.wang_id)] = wang_item;
        });
        wang_renderList(wang_list);
        wang_renderPager();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 获取用户列表失败', wang_err);
        wang_dom.wang_tbody.innerHTML =
          '<tr><td colspan="7" class="wang_admin_empty">列表加载失败，请稍后重试</td></tr>';
        wang_dom.wang_pager.innerHTML = '';
        WangApp.wang_toast(wang_err.message || '用户列表加载失败', 'error');
      });
  }

  /* ==================== 2. 编辑弹层 ==================== */

  function wang_openEditor(wang_record) {
    WangAdmin.wang_clearFormError(wang_dom.wang_error);
    Array.prototype.forEach.call(
      wang_document.querySelectorAll('#wang_admin_user_form .wang_admin_control_invalid'),
      function (wang_el) {
        wang_el.classList.remove('wang_admin_control_invalid');
      }
    );

    wang_dom.wang_modalTitle.textContent = '编辑用户';
    wang_document.getElementById('wang_admin_user_id').value = wang_record.wang_id;
    wang_document.getElementById('wang_admin_user_username').value = wang_record.wang_username || '';
    wang_document.getElementById('wang_admin_user_nickname').value = wang_record.wang_nickname || '';
    wang_document.getElementById('wang_admin_user_role').value =
      wang_record.wang_role === 'admin' ? 'admin' : 'user';
    wang_document.getElementById('wang_admin_user_preferences').value =
      WangAdmin.wang_preferencesToText(wang_record.wang_preferences);

    WangAdmin.wang_openModal('wang_admin_user_modal');
  }

  function wang_save() {
    if (wang_submitting) {
      return;
    }
    WangAdmin.wang_clearFormError(wang_dom.wang_error);

    var wang_nicknameInput = wang_document.getElementById('wang_admin_user_nickname');
    var wang_nickname = String(wang_nicknameInput.value || '').trim();
    if (!wang_nickname) {
      wang_nicknameInput.classList.add('wang_admin_control_invalid');
      WangAdmin.wang_showFormError(wang_dom.wang_error, '昵称不能为空');
      WangApp.wang_toast('昵称不能为空', 'error');
      return;
    }
    wang_nicknameInput.classList.remove('wang_admin_control_invalid');

    var wang_id = wang_document.getElementById('wang_admin_user_id').value;
    var wang_role = wang_document.getElementById('wang_admin_user_role').value;
    var wang_preferences = WangAdmin.wang_textToPreferences(
      wang_document.getElementById('wang_admin_user_preferences').value
    );

    var wang_payload = {
      nickname: wang_nickname,
      role: wang_role,
      preferences: wang_preferences
    };

    wang_submitting = true;
    wang_dom.wang_submitBtn.disabled = true;

    WangAdmin.wang_fetch(wang_save_url + '/' + wang_id, { method: 'PUT', body: wang_payload })
      .then(function (wang_body) {
        WangApp.wang_toast(wang_body.msg || '保存成功', 'success');
        WangAdmin.wang_closeModal('wang_admin_user_modal');
        wang_loadList();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 保存用户失败', wang_err);
        WangAdmin.wang_showFormError(wang_dom.wang_error, wang_err.message || '保存失败');
        WangApp.wang_toast(wang_err.message || '保存失败', 'error');
      })
      .then(function () {
        wang_submitting = false;
        wang_dom.wang_submitBtn.disabled = false;
      });
  }

  function wang_delete(wang_id, wang_username) {
    if (!WangAdmin.wang_confirm('确定删除用户「' + wang_username + '」吗？删除后不可恢复。')) {
      return;
    }
    WangAdmin.wang_fetch(wang_save_url + '/' + wang_id, { method: 'DELETE' })
      .then(function (wang_body) {
        WangApp.wang_toast(wang_body.msg || '删除成功', 'success');
        if (wang_state.wang_page > 1 && wang_state.wang_total - 1 <= (wang_state.wang_page - 1) * wang_state.wang_size) {
          wang_state.wang_page -= 1;
        }
        wang_loadList();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 删除用户失败', wang_err);
        WangApp.wang_toast(wang_err.message || '删除失败', 'error');
      });
  }

  /* ==================== 3. 事件绑定 ==================== */

  function wang_doSearch() {
    wang_state.wang_kw = String(wang_dom.wang_search.value || '').trim();
    wang_state.wang_page = 1;
    wang_loadList();
  }

  wang_dom.wang_searchBtn.addEventListener('click', wang_doSearch);
  wang_dom.wang_search.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Enter') {
      wang_event.preventDefault();
      wang_doSearch();
    }
  });

  wang_dom.wang_submitBtn.addEventListener('click', wang_save);

  wang_dom.wang_tbody.addEventListener('click', function (wang_event) {
    var wang_editBtn = wang_event.target.closest('[data-wang-edit]');
    if (wang_editBtn) {
      var wang_record = wang_record_map[String(wang_editBtn.getAttribute('data-wang-edit'))];
      if (wang_record) {
        wang_openEditor(wang_record);
      }
      return;
    }

    var wang_deleteBtn = wang_event.target.closest('[data-wang-delete]');
    if (wang_deleteBtn) {
      wang_delete(
        wang_deleteBtn.getAttribute('data-wang-delete'),
        wang_deleteBtn.getAttribute('data-wang-username') || ''
      );
    }
  });

  WangAdmin.wang_bindModal('wang_admin_user_modal');

  wang_document.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Escape') {
      WangAdmin.wang_closeModal('wang_admin_user_modal');
    }
  });

  wang_loadList();
})(window, document);
