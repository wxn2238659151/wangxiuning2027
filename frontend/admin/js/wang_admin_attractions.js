/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台景点管理：搜索、分页、列表渲染、弹层新增 / 编辑、删除。
 */

(function (wang_window, wang_document) {
  'use strict';

  if (!wang_window.WangAdmin || !WangAdmin.wang_init({ wang_file: 'attractions.html', wang_title: '景点管理' })) {
    return;
  }

  var wang_list_url = '/api/admin/attractions/list';
  var wang_save_url = '/api/admin/attractions';
  var wang_state = { wang_page: 1, wang_size: 10, wang_total: 0, wang_kw: '' };
  var wang_record_map = {};
  var wang_editing_images = [];
  var wang_submitting = false;

  var wang_dom = {
    wang_search: wang_document.getElementById('wang_admin_attr_search'),
    wang_searchBtn: wang_document.getElementById('wang_admin_attr_search_btn'),
    wang_addBtn: wang_document.getElementById('wang_admin_attr_add'),
    wang_tbody: wang_document.getElementById('wang_admin_attr_tbody'),
    wang_pager: wang_document.getElementById('wang_admin_attr_pager'),
    wang_modalTitle: wang_document.getElementById('wang_admin_attr_modal_title'),
    wang_error: 'wang_admin_attr_error',
    wang_submitBtn: wang_document.getElementById('wang_admin_attr_submit')
  };

  /* ==================== 1. 列表加载与渲染 ==================== */

  function wang_renderLoading() {
    wang_dom.wang_tbody.innerHTML =
      '<tr><td colspan="8" class="wang_admin_loading">数据加载中…</td></tr>';
    wang_dom.wang_pager.innerHTML = '';
  }

  function wang_renderEmpty() {
    wang_dom.wang_tbody.innerHTML =
      '<tr><td colspan="8" class="wang_admin_empty">暂无符合条件的景点</td></tr>';
  }

  function wang_renderList(wang_list) {
    if (!wang_list || !wang_list.length) {
      wang_renderEmpty();
      return;
    }

    wang_dom.wang_tbody.innerHTML = wang_list
      .map(function (wang_item, wang_index) {
        var wang_id = wang_item.wang_id;
        var wang_seq = (wang_state.wang_page - 1) * wang_state.wang_size + wang_index + 1;
        var wang_name = WangAdmin.wang_escapeHtml(wang_item.wang_name);
        var wang_cover = wang_item.wang_cover_image
          ? '<img class="wang_admin_table_thumb" src="' + WangAdmin.wang_escapeHtml(wang_item.wang_cover_image) +
            '" alt="' + wang_name + '" loading="lazy">'
          : '<span class="wang_admin_cell_muted">无封面</span>';
        var wang_rating = Number(wang_item.wang_rating);
        var wang_ratingText = isFinite(wang_rating) ? wang_rating.toFixed(1) : '-';

        return (
          '<tr>' +
            '<td class="wang_admin_cell_muted">' + wang_seq + '</td>' +
            '<td>' + wang_cover + '</td>' +
            '<td class="wang_admin_cell_strong">' + wang_name + '</td>' +
            '<td><span class="wang_admin_tag">' + WangAdmin.wang_escapeHtml(wang_item.wang_category) + '</span></td>' +
            '<td class="wang_admin_cell_nowrap">' + wang_ratingText + '</td>' +
            '<td class="wang_admin_cell_nowrap">' + WangApp.wang_formatViews(wang_item.wang_views) + '</td>' +
            '<td class="wang_admin_cell_muted">' +
              WangAdmin.wang_escapeHtml(wang_item.wang_ticket_price || '-') +
            '</td>' +
            '<td>' +
              '<div class="wang_admin_btn_group">' +
                '<button type="button" class="wang_admin_btn wang_admin_btn_sm" data-wang-edit="' + wang_id + '">' +
                  '<span data-wang-icon="edit"></span><span>编辑</span>' +
                '</button>' +
                '<button type="button" class="wang_admin_btn wang_admin_btn_sm wang_admin_btn_danger" ' +
                  'data-wang-delete="' + wang_id + '" data-wang-name="' + wang_name + '">' +
                  '<span data-wang-icon="trash"></span><span>删除</span>' +
                '</button>' +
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
        console.error('[wang-admin] 获取景点列表失败', wang_err);
        wang_dom.wang_tbody.innerHTML =
          '<tr><td colspan="8" class="wang_admin_empty">列表加载失败，请稍后重试</td></tr>';
        wang_dom.wang_pager.innerHTML = '';
        WangApp.wang_toast(wang_err.message || '景点列表加载失败', 'error');
      });
  }

  /* ==================== 2. 弹层表单 ==================== */

  function wang_resetInvalid() {
    Array.prototype.forEach.call(
      wang_document.querySelectorAll('#wang_admin_attr_form .wang_admin_control_invalid'),
      function (wang_el) {
        wang_el.classList.remove('wang_admin_control_invalid');
      }
    );
  }

  function wang_markInvalid(wang_el) {
    if (wang_el) {
      wang_el.classList.add('wang_admin_control_invalid');
    }
  }

  function wang_setCoverSelect(wang_cover) {
    var wang_select = wang_document.getElementById('wang_admin_attr_cover_select');
    if (!wang_select) {
      return;
    }
    var wang_matched = false;
    Array.prototype.forEach.call(wang_select.options, function (wang_option) {
      if (wang_option.value && wang_option.value === wang_cover) {
        wang_matched = true;
      }
    });
    wang_select.value = wang_matched ? wang_cover : '';
  }

  function wang_openEditor(wang_record) {
    wang_resetInvalid();
    WangAdmin.wang_clearFormError(wang_dom.wang_error);

    var wang_idInput = wang_document.getElementById('wang_admin_attr_id');
    var wang_cover = '';

    if (wang_record) {
      wang_dom.wang_modalTitle.textContent = '编辑景点';
      wang_idInput.value = wang_record.wang_id;
      wang_document.getElementById('wang_admin_attr_name').value = wang_record.wang_name || '';
      wang_document.getElementById('wang_admin_attr_category').value = wang_record.wang_category || '';
      wang_document.getElementById('wang_admin_attr_summary').value = wang_record.wang_summary || '';
      wang_document.getElementById('wang_admin_attr_description').value = wang_record.wang_description || '';
      wang_cover = wang_record.wang_cover_image || '';
      wang_document.getElementById('wang_admin_attr_tags').value = (wang_record.wang_tags || []).join(',');
      wang_document.getElementById('wang_admin_attr_address').value = wang_record.wang_address || '';
      wang_document.getElementById('wang_admin_attr_price').value = wang_record.wang_ticket_price || '';
      wang_document.getElementById('wang_admin_attr_open').value = wang_record.wang_open_time || '';
      wang_document.getElementById('wang_admin_attr_rating').value = wang_record.wang_rating;
      wang_document.getElementById('wang_admin_attr_views').value = wang_record.wang_views;
      wang_editing_images = Array.isArray(wang_record.wang_images) ? wang_record.wang_images.slice() : [];
    } else {
      wang_dom.wang_modalTitle.textContent = '新增景点';
      wang_idInput.value = '';
      wang_document.getElementById('wang_admin_attr_name').value = '';
      wang_document.getElementById('wang_admin_attr_category').value = '';
      wang_document.getElementById('wang_admin_attr_summary').value = '';
      wang_document.getElementById('wang_admin_attr_description').value = '';
      wang_document.getElementById('wang_admin_attr_tags').value = '';
      wang_document.getElementById('wang_admin_attr_address').value = '';
      wang_document.getElementById('wang_admin_attr_price').value = '';
      wang_document.getElementById('wang_admin_attr_open').value = '';
      wang_document.getElementById('wang_admin_attr_rating').value = '4.5';
      wang_document.getElementById('wang_admin_attr_views').value = '0';
      wang_editing_images = [];
    }

    wang_document.getElementById('wang_admin_attr_cover').value = wang_cover;
    wang_setCoverSelect(wang_cover);
    WangAdmin.wang_openModal('wang_admin_attr_modal');
  }

  function wang_validateForm() {
    wang_resetInvalid();
    WangAdmin.wang_clearFormError(wang_dom.wang_error);

    var wang_required = [
      { wang_id: 'wang_admin_attr_name', wang_msg: '请输入景点名称' },
      { wang_id: 'wang_admin_attr_category', wang_msg: '请输入景点分类' },
      { wang_id: 'wang_admin_attr_summary', wang_msg: '请输入景点摘要' },
      { wang_id: 'wang_admin_attr_description', wang_msg: '请输入景点详情' },
      { wang_id: 'wang_admin_attr_cover', wang_msg: '请选择或填写封面图路径' }
    ];

    for (var wang_i = 0; wang_i < wang_required.length; wang_i++) {
      var wang_conf = wang_required[wang_i];
      var wang_input = wang_document.getElementById(wang_conf.wang_id);
      if (!wang_input || !String(wang_input.value || '').trim()) {
        wang_markInvalid(wang_input);
        WangAdmin.wang_showFormError(wang_dom.wang_error, wang_conf.wang_msg);
        WangApp.wang_toast(wang_conf.wang_msg, 'error');
        return false;
      }
    }

    var wang_ratingInput = wang_document.getElementById('wang_admin_attr_rating');
    var wang_ratingText = String(wang_ratingInput.value || '').trim();
    if (wang_ratingText) {
      var wang_rating = Number(wang_ratingText);
      if (!isFinite(wang_rating) || wang_rating < 0 || wang_rating > 5) {
        wang_markInvalid(wang_ratingInput);
        WangAdmin.wang_showFormError(wang_dom.wang_error, '评分需为 0 - 5 之间的数字');
        WangApp.wang_toast('评分需为 0 - 5 之间的数字', 'error');
        return false;
      }
    }

    var wang_viewsInput = wang_document.getElementById('wang_admin_attr_views');
    var wang_viewsText = String(wang_viewsInput.value || '').trim();
    if (wang_viewsText) {
      var wang_views = Number(wang_viewsText);
      if (!isFinite(wang_views) || wang_views < 0 || Math.floor(wang_views) !== wang_views) {
        wang_markInvalid(wang_viewsInput);
        WangAdmin.wang_showFormError(wang_dom.wang_error, '浏览量需为非负整数');
        WangApp.wang_toast('浏览量需为非负整数', 'error');
        return false;
      }
    }

    return true;
  }

  function wang_buildImages(wang_cover) {
    var wang_images = wang_editing_images.slice();
    if (wang_cover && wang_images.indexOf(wang_cover) === -1) {
      wang_images.unshift(wang_cover);
    }
    return wang_images;
  }

  function wang_save() {
    if (wang_submitting || !wang_validateForm()) {
      return;
    }

    var wang_id = wang_document.getElementById('wang_admin_attr_id').value;
    var wang_cover = String(wang_document.getElementById('wang_admin_attr_cover').value || '').trim();
    var wang_ratingText = String(wang_document.getElementById('wang_admin_attr_rating').value || '').trim();
    var wang_viewsText = String(wang_document.getElementById('wang_admin_attr_views').value || '').trim();

    var wang_payload = {
      name: String(wang_document.getElementById('wang_admin_attr_name').value || '').trim(),
      category: String(wang_document.getElementById('wang_admin_attr_category').value || '').trim(),
      summary: String(wang_document.getElementById('wang_admin_attr_summary').value || '').trim(),
      description: String(wang_document.getElementById('wang_admin_attr_description').value || '').trim(),
      cover_image: wang_cover,
      images: wang_buildImages(wang_cover),
      tags: WangAdmin.wang_parseTags(wang_document.getElementById('wang_admin_attr_tags').value),
      address: String(wang_document.getElementById('wang_admin_attr_address').value || '').trim(),
      ticket_price: String(wang_document.getElementById('wang_admin_attr_price').value || '').trim(),
      open_time: String(wang_document.getElementById('wang_admin_attr_open').value || '').trim(),
      rating: wang_ratingText ? Number(wang_ratingText) : 4.5,
      views: wang_viewsText ? parseInt(wang_viewsText, 10) : 0
    };

    wang_submitting = true;
    wang_dom.wang_submitBtn.disabled = true;

    var wang_request = wang_id
      ? WangAdmin.wang_fetch(wang_save_url + '/' + wang_id, { method: 'PUT', body: wang_payload })
      : WangAdmin.wang_fetch(wang_save_url, { method: 'POST', body: wang_payload });

    wang_request
      .then(function (wang_body) {
        WangApp.wang_toast(wang_body.msg || '保存成功', 'success');
        WangAdmin.wang_closeModal('wang_admin_attr_modal');
        if (!wang_id) {
          wang_state.wang_page = 1;
        }
        wang_loadList();
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 保存景点失败', wang_err);
        WangAdmin.wang_showFormError(wang_dom.wang_error, wang_err.message || '保存失败');
        WangApp.wang_toast(wang_err.message || '保存失败', 'error');
      })
      .then(function () {
        wang_submitting = false;
        wang_dom.wang_submitBtn.disabled = false;
      });
  }

  function wang_delete(wang_id, wang_name) {
    if (!WangAdmin.wang_confirm('确定删除景点「' + wang_name + '」吗？删除后不可恢复。')) {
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
        console.error('[wang-admin] 删除景点失败', wang_err);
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

  wang_dom.wang_addBtn.addEventListener('click', function () {
    wang_openEditor(null);
  });

  wang_dom.wang_submitBtn.addEventListener('click', wang_save);

  wang_dom.wang_tbody.addEventListener('click', function (wang_event) {
    var wang_editBtn = wang_event.target.closest('[data-wang-edit]');
    if (wang_editBtn) {
      var wang_editId = wang_editBtn.getAttribute('data-wang-edit');
      var wang_record = wang_record_map[String(wang_editId)];
      if (wang_record) {
        wang_openEditor(wang_record);
      }
      return;
    }

    var wang_deleteBtn = wang_event.target.closest('[data-wang-delete]');
    if (wang_deleteBtn) {
      wang_delete(
        wang_deleteBtn.getAttribute('data-wang-delete'),
        wang_deleteBtn.getAttribute('data-wang-name') || ''
      );
    }
  });

  var wang_coverSelect = wang_document.getElementById('wang_admin_attr_cover_select');
  if (wang_coverSelect) {
    wang_coverSelect.addEventListener('change', function () {
      if (wang_coverSelect.value) {
        wang_document.getElementById('wang_admin_attr_cover').value = wang_coverSelect.value;
      }
    });
  }

  WangAdmin.wang_bindModal('wang_admin_attr_modal');

  wang_document.addEventListener('keydown', function (wang_event) {
    if (wang_event.key === 'Escape') {
      WangAdmin.wang_closeModal('wang_admin_attr_modal');
    }
  });

  wang_loadList();
})(window, document);
