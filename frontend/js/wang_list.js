/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大连旅游移动端 —— 景点列表页交互
 * 分类筛选（URL 参数）、分页加载更多、骨架屏、吸顶阴影、返回
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp || {};
  var wang_pageSize = 6;
  var wang_state = {
    wang_category: wang_app.wang_query ? (wang_app.wang_query('category') || '全部') : '全部',
    wang_page: 1,
    wang_total: 0,
    wang_loaded: 0,
    wang_loading: false
  };

  /* ==================== 0. 工具函数 ==================== */

  function wang_icon(wang_name) {
    return wang_window.WangIcons && typeof wang_window.WangIcons.render === 'function'
      ? wang_window.WangIcons.render(wang_name)
      : '';
  }

  function wang_escape(wang_text) {
    return String(wang_text === undefined || wang_text === null ? '' : wang_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ==================== 1. 分类筛选 ==================== */

  function wang_chipHtml(wang_category) {
    var wang_active = wang_category === wang_state.wang_category;
    return (
      '<button class="wang_tag' + (wang_active ? ' wang_tag_active' : '') + '" ' +
      'type="button" role="tab" aria-selected="' + (wang_active ? 'true' : 'false') + '" ' +
      'data-wang-category="' + wang_escape(wang_category) + '">' +
      wang_escape(wang_category) +
      '</button>'
    );
  }

  function wang_renderFilters(wang_categories) {
    var wang_container = wang_document.getElementById('wang_list_filters');
    if (!wang_container) {
      return;
    }
    var wang_names = ['全部'];
    (Array.isArray(wang_categories) ? wang_categories : []).forEach(function (wang_item) {
      var wang_name = wang_item && (wang_item.category || wang_item.name);
      if (wang_name && wang_names.indexOf(wang_name) === -1) {
        wang_names.push(wang_name);
      }
    });
    if (wang_names.indexOf(wang_state.wang_category) === -1) {
      wang_names.push(wang_state.wang_category);
    }
    wang_container.innerHTML = wang_names.map(wang_chipHtml).join('');
  }

  function wang_setCategory(wang_category) {
    if (wang_state.wang_loading || wang_category === wang_state.wang_category) {
      return;
    }
    wang_state.wang_category = wang_category;
    wang_state.wang_page = 1;
    wang_state.wang_total = 0;
    wang_state.wang_loaded = 0;
    Array.prototype.forEach.call(
      wang_document.querySelectorAll('#wang_list_filters [data-wang-category]'),
      function (wang_item) {
        var wang_active = wang_item.getAttribute('data-wang-category') === wang_category;
        wang_item.classList.toggle('wang_tag_active', wang_active);
        wang_item.setAttribute('aria-selected', wang_active ? 'true' : 'false');
      }
    );
    var wang_url = 'list.html' + (wang_category === '全部' ? '' : '?category=' + encodeURIComponent(wang_category));
    try {
      wang_window.history.replaceState(null, '', wang_url);
    } catch (wang_err) {
      console.error('[wang] 更新地址栏失败', wang_err);
    }
    console.log('[wang] 切换分类筛选', wang_category);
    wang_loadList(true);
  }

  function wang_initFilters() {
    var wang_container = wang_document.getElementById('wang_list_filters');
    if (!wang_container) {
      return;
    }
    wang_container.addEventListener('click', function (wang_event) {
      var wang_chip = wang_event.target.closest
        ? wang_event.target.closest('[data-wang-category]')
        : null;
      if (wang_chip) {
        wang_setCategory(wang_chip.getAttribute('data-wang-category') || '全部');
      }
    });
  }

  /* ==================== 2. 卡片渲染 ==================== */

  function wang_skeletonHtml() {
    var wang_html = '';
    for (var wang_i = 0; wang_i < 3; wang_i++) {
      wang_html +=
        '<div class="wang_list_skeleton">' +
        '<div class="wang_skeleton wang_skeleton_cover"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_list_skel_line_long"></div>' +
        '<div class="wang_skeleton wang_skeleton_line"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_list_skel_line_short"></div>' +
        '</div>';
    }
    return wang_html;
  }

  function wang_cardHtml(wang_spot) {
    var wang_id = parseInt(wang_spot.wang_id, 10) || 0;
    var wang_views = wang_app.wang_formatViews
      ? wang_app.wang_formatViews(wang_spot.wang_views)
      : String(wang_spot.wang_views || 0);
    var wang_tags = Array.isArray(wang_spot.wang_tags) ? wang_spot.wang_tags : [];
    var wang_tagsHtml = wang_tags.slice(0, 4).map(function (wang_tag) {
      return '<span class="wang_tag">' + wang_escape(wang_tag) + '</span>';
    }).join('');

    return (
      '<a class="wang_card wang_list_card" href="detail.html?id=' + wang_id + '">' +
      '<div class="wang_list_card_cover_wrap">' +
      '<img class="wang_card_cover" src="' + wang_escape(wang_spot.wang_cover_image) + '" ' +
      'alt="' + wang_escape(wang_spot.wang_name) + '" loading="lazy">' +
      '<span class="wang_list_card_cat">' + wang_escape(wang_spot.wang_category) + '</span>' +
      '</div>' +
      '<div class="wang_card_body">' +
      '<h2 class="wang_card_title">' + wang_escape(wang_spot.wang_name) + '</h2>' +
      '<p class="wang_card_desc">' + wang_escape(wang_spot.wang_summary) + '</p>' +
      '<div class="wang_list_card_tags">' + wang_tagsHtml + '</div>' +
      '<div class="wang_list_card_meta">' +
      '<span class="wang_rating">' + wang_icon('star') +
        wang_escape(Number(wang_spot.wang_rating || 0).toFixed(1)) + '</span>' +
      '<span class="wang_list_card_views">' + wang_icon('location') +
        wang_escape(wang_views) + ' 浏览</span>' +
      '<span class="wang_list_card_price">' +
        wang_escape(wang_spot.wang_ticket_price || '价格待定') + '</span>' +
      '</div>' +
      '</div>' +
      '</a>'
    );
  }

  /* ==================== 3. 列表加载 ==================== */

  function wang_setCountText() {
    var wang_count = wang_document.getElementById('wang_list_count');
    if (!wang_count) {
      return;
    }
    if (wang_state.wang_loading && wang_state.wang_page === 1) {
      wang_count.textContent = '正在加载景点…';
      return;
    }
    var wang_name = wang_state.wang_category === '全部' ? '全部景点' : wang_state.wang_category + '景点';
    wang_count.textContent = '共 ' + wang_state.wang_total + ' 个' + wang_name;
  }

  function wang_updateMore(wang_hasMore) {
    var wang_wrap = wang_document.getElementById('wang_list_more_wrap');
    var wang_btn = wang_document.getElementById('wang_list_more');
    if (!wang_wrap || !wang_btn) {
      return;
    }
    wang_wrap.classList.toggle('wang_list_more_wrap_hidden', !wang_hasMore);
    wang_btn.disabled = false;
    wang_btn.textContent = '加载更多';
    if (!wang_hasMore && wang_state.wang_total > 0) {
      wang_wrap.classList.remove('wang_list_more_wrap_hidden');
      wang_btn.disabled = true;
      wang_btn.textContent = '已经到底啦 · 共 ' + wang_state.wang_total + ' 个景点';
    }
  }

  function wang_loadList(wang_reset) {
    if (wang_state.wang_loading) {
      return;
    }
    var wang_container = wang_document.getElementById('wang_list_items');
    var wang_btn = wang_document.getElementById('wang_list_more');
    if (!wang_container) {
      return;
    }

    wang_state.wang_loading = true;
    if (wang_reset) {
      wang_container.innerHTML = wang_skeletonHtml();
      wang_state.wang_page = 1;
      wang_state.wang_loaded = 0;
    } else if (wang_btn) {
      wang_btn.disabled = true;
      wang_btn.innerHTML = '<span class="wang_list_spinner"></span> 加载中…';
    }
    wang_setCountText();

    var wang_params = { page: wang_state.wang_page, size: wang_pageSize };
    if (wang_state.wang_category !== '全部') {
      wang_params.category = wang_state.wang_category;
    }

    wang_app.wang_api('/api/attractions/list', { params: wang_params })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        var wang_list = Array.isArray(wang_data.list) ? wang_data.list : [];
        wang_state.wang_total = Number(wang_data.total) || 0;
        wang_state.wang_loaded += wang_list.length;
        console.log(
          '[wang] 景点列表 第 ' + wang_state.wang_page + ' 页（' + wang_state.wang_category + '）',
          wang_list
        );

        if (wang_reset) {
          wang_container.innerHTML = '';
        }

        if (!wang_state.wang_total && !wang_list.length) {
          wang_container.innerHTML =
            '<div class="wang_empty">' + wang_icon('location') +
            '<p>该分类下暂无景点<br>试试其他分类或返回首页</p></div>';
          wang_updateMore(false);
          var wang_wrapEmpty = wang_document.getElementById('wang_list_more_wrap');
          if (wang_wrapEmpty) {
            wang_wrapEmpty.classList.add('wang_list_more_wrap_hidden');
          }
          return;
        }

        wang_container.insertAdjacentHTML('beforeend', wang_list.map(wang_cardHtml).join(''));
        wang_updateMore(wang_state.wang_loaded < wang_state.wang_total);
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载景点列表失败', wang_err);
        if (wang_reset) {
          wang_container.innerHTML =
            '<div class="wang_empty">' + wang_icon('location') +
            '<p>列表加载失败<br>' + wang_escape(wang_err.message) + '</p></div>';
        } else if (wang_state.wang_page > 1) {
          wang_state.wang_page -= 1;
        }
        if (wang_app.wang_toast) {
          wang_app.wang_toast('加载失败，请稍后重试', 'error');
        }
        wang_updateMore(false);
      })
      .then(function () {
        wang_state.wang_loading = false;
        wang_setCountText();
        var wang_moreBtn = wang_document.getElementById('wang_list_more');
        if (wang_moreBtn && !wang_moreBtn.disabled) {
          wang_moreBtn.textContent = '加载更多';
        }
      });
  }

  /* ==================== 4. 滚动吸顶阴影 ==================== */

  function wang_initScrollSpy() {
    var wang_filters = wang_document.getElementById('wang_list_filters');
    if (!wang_filters) {
      return;
    }
    function wang_toggle() {
      var wang_top = wang_filters.getBoundingClientRect().top;
      var wang_stuck = wang_top <= 53 && (wang_window.pageYOffset || 0) > 10;
      wang_filters.classList.toggle('wang_list_filters_stuck', wang_stuck);
    }
    wang_window.addEventListener('scroll', wang_toggle, { passive: true });
    wang_toggle();
  }

  /* ==================== 5. 初始化 ==================== */

  function wang_boot() {
    if (wang_app.wang_initBottomNav) {
      wang_app.wang_initBottomNav('list');
    }
    if (wang_app.wang_initBackTop) {
      wang_app.wang_initBackTop();
    }

    var wang_back = wang_document.querySelector('.wang_header_back');
    if (wang_back) {
      wang_back.addEventListener('click', function (wang_event) {
        if (wang_window.history.length > 1) {
          wang_event.preventDefault();
          wang_window.history.back();
        }
      });
    }

    wang_initFilters();
    wang_initScrollSpy();

    var wang_moreBtn = wang_document.getElementById('wang_list_more');
    if (wang_moreBtn) {
      wang_moreBtn.addEventListener('click', function () {
        if (wang_state.wang_loaded >= wang_state.wang_total) {
          return;
        }
        wang_state.wang_page += 1;
        wang_loadList(false);
      });
    }

    // 先按 URL 参数渲染初始筛选，再请求分类
    wang_renderFilters([]);

    wang_app.wang_api('/api/attractions/categories')
      .then(function (wang_res) {
        console.log('[wang] 景点分类', wang_res.data);
        wang_renderFilters(wang_res.data);
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载分类失败', wang_err);
      })
      .then(function () {
        wang_loadList(true);
      });
  }

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_boot);
  } else {
    wang_boot();
  }
})(window, document);
