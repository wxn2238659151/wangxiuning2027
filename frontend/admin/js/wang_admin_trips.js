/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台行程管理：搜索、分页、列表、展开时间轴、删除。
 */

(function (wang_window, wang_document) {
  'use strict';

  if (!wang_window.WangAdmin || !WangAdmin.wang_init({ wang_file: 'trips.html', wang_title: '行程管理' })) {
    return;
  }

  var wang_list_url = '/api/admin/trips/list';
  var wang_delete_url = '/api/admin/trips';
  var wang_state = { wang_page: 1, wang_size: 10, wang_total: 0, wang_kw: '' };

  var wang_dom = {
    wang_search: wang_document.getElementById('wang_admin_trip_search'),
    wang_searchBtn: wang_document.getElementById('wang_admin_trip_search_btn'),
    wang_tbody: wang_document.getElementById('wang_admin_trip_tbody'),
    wang_pager: wang_document.getElementById('wang_admin_trip_pager')
  };

  /* ==================== 1. 列表加载与渲染 ==================== */

  function wang_renderLoading() {
    wang_dom.wang_tbody.innerHTML =
      '<tr><td colspan="8" class="wang_admin_loading">数据加载中…</td></tr>';
    wang_dom.wang_pager.innerHTML = '';
  }

  function wang_renderTimeline(wang_items) {
    if (!wang_items || !wang_items.length) {
      return '<div class="wang_admin_items_empty">该行程没有具体条目</div>';
    }
    return (
      '<div class="wang_admin_timeline">' +
      wang_items
        .map(function (wang_item) {
          return (
            '<div class="wang_admin_timeline_item">' +
              '<span class="wang_admin_timeline_time">' +
                WangAdmin.wang_escapeHtml(wang_item.time || '—') +
              '</span>' +
              '<div class="wang_admin_timeline_name">' +
                WangAdmin.wang_escapeHtml(wang_item.spotName || wang_item.name || '未命名景点') +
              '</div>' +
              (wang_item.activity
                ? '<div class="wang_admin_timeline_activity">' + WangAdmin.wang_escapeHtml(wang_item.activity) + '</div>'
                : '') +
              (wang_item.tip
                ? '<div class="wang_admin_timeline_tip">建议：' + WangAdmin.wang_escapeHtml(wang_item.tip) + '</div>'
                : '') +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function wang_renderList(wang_list) {
    if (!wang_list || !wang_list.length) {
      wang_dom.wang_tbody.innerHTML =
        '<tr><td colspan="8" class="wang_admin_empty">暂无符合条件的行程</td></tr>';
      return;
    }

    var wang_mainRows = [];
    wang_list.forEach(function (wang_item, wang_index) {
      var wang_id = wang_item.wang_id;
      var wang_seq = (wang_state.wang_page - 1) * wang_state.wang_size + wang_index + 1;
      var wang_items = Array.isArray(wang_item.wang_items) ? wang_item.wang_items : [];
      var wang_username = wang_item.wang_username || '未知用户';
      var wang_nickname = wang_item.wang_nickname || '';
      var wang_sourceText = wang_item.wang_source === 'manual' ? '手动创建' : 'AI 生成';

      wang_mainRows.push(
        '<tr data-wang-trip-row="' + wang_id + '">' +
          '<td class="wang_admin_cell_muted">' + wang_seq + '</td>' +
          '<td>' +
            '<div class="wang_admin_cell_strong">' + WangAdmin.wang_escapeHtml(wang_username) + '</div>' +
            (wang_nickname
              ? '<div class="wang_admin_cell_muted">' + WangAdmin.wang_escapeHtml(wang_nickname) + '</div>'
              : '') +
          '</td>' +
          '<td class="wang_admin_cell_title" title="' + WangAdmin.wang_escapeHtml(wang_item.wang_title) + '">' +
            WangAdmin.wang_escapeHtml(wang_item.wang_title) +
          '</td>' +
          '<td class="wang_admin_cell_nowrap">' + (Number(wang_item.wang_days) || 0) + ' 天</td>' +
          '<td><span class="wang_admin_source">' + wang_sourceText + '</span></td>' +
          '<td class="wang_admin_cell_nowrap">' + wang_items.length + ' 项</td>' +
          '<td class="wang_admin_cell_nowrap wang_admin_cell_muted">' +
            WangAdmin.wang_formatDate(wang_item.wang_created_at) +
          '</td>' +
          '<td>' +
            '<div class="wang_admin_btn_group">' +
              '<button type="button" class="wang_admin_btn wang_admin_btn_sm" data-wang-expand="' + wang_id + '" ' +
                'aria-expanded="false">' +
                '<span data-wang-icon="list"></span><span>展开行程</span>' +
              '</button>' +
              '<button type="button" class="wang_admin_btn wang_admin_btn_sm wang_admin_btn_danger" ' +
                'data-wang-delete="' + wang_id + '" data-wang-title="' +
                WangAdmin.wang_escapeHtml(wang_item.wang_title) + '">' +
                '<span data-wang-icon="trash"></span><span>删除</span>' +
              '</button>' +
            '</div>' +
          '</td>' +
        '</tr>' +
        '<tr class="wang_admin_trip_detail_row" data-wang-trip-detail="' + wang_id + '" hidden>' +
          '<td colspan="8">' + wang_renderTimeline(wang_items) + '</td>' +
        '</tr>'
      );
    });

    wang_dom.wang_tbody.innerHTML = wang_mainRows.join('');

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
        wang_state.wang_total = Number(wang_data.total) || 0;
        wang_renderList(wang_data.list || []);
        wang_renderPager();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 获取行程列表失败', wang_err);
        wang_dom.wang_tbody.innerHTML =
          '<tr><td colspan="8" class="wang_admin_empty">列表加载失败，请稍后重试</td></tr>';
        wang_dom.wang_pager.innerHTML = '';
        WangApp.wang_toast(wang_err.message || '行程列表加载失败', 'error');
      });
  }

  /* ==================== 2. 展开 / 删除 ==================== */

  function wang_toggleTrip(wang_btn, wang_id) {
    var wang_detail = wang_dom.wang_tbody.querySelector('[data-wang-trip-detail="' + wang_id + '"]');
    if (!wang_detail) {
      return;
    }
    var wang_open = wang_detail.hasAttribute('hidden');
    if (wang_open) {
      wang_detail.removeAttribute('hidden');
      wang_btn.setAttribute('aria-expanded', 'true');
      wang_btn.querySelector('span:last-child').textContent = '收起行程';
    } else {
      wang_detail.setAttribute('hidden', '');
      wang_btn.setAttribute('aria-expanded', 'false');
      wang_btn.querySelector('span:last-child').textContent = '展开行程';
    }
  }

  function wang_delete(wang_id, wang_title) {
    if (!WangAdmin.wang_confirm('确定删除行程「' + wang_title + '」吗？删除后不可恢复。')) {
      return;
    }
    WangAdmin.wang_fetch(wang_delete_url + '/' + wang_id, { method: 'DELETE' })
      .then(function (wang_body) {
        WangApp.wang_toast(wang_body.msg || '删除成功', 'success');
        if (wang_state.wang_page > 1 && wang_state.wang_total - 1 <= (wang_state.wang_page - 1) * wang_state.wang_size) {
          wang_state.wang_page -= 1;
        }
        wang_loadList();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 删除行程失败', wang_err);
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

  wang_dom.wang_tbody.addEventListener('click', function (wang_event) {
    var wang_expandBtn = wang_event.target.closest('[data-wang-expand]');
    if (wang_expandBtn) {
      wang_toggleTrip(wang_expandBtn, wang_expandBtn.getAttribute('data-wang-expand'));
      return;
    }

    var wang_deleteBtn = wang_event.target.closest('[data-wang-delete]');
    if (wang_deleteBtn) {
      wang_delete(
        wang_deleteBtn.getAttribute('data-wang-delete'),
        wang_deleteBtn.getAttribute('data-wang-title') || ''
      );
    }
  });

  wang_loadList();
})(window, document);
