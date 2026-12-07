/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大连旅游移动端 —— 景点详情页交互
 * URL 参数取 id、详情渲染、收藏、加入行程、偏好累积、相似景点推荐
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp || {};
  var wang_key_favorites = 'wang_favorites';
  var wang_key_trip = 'wang_trip_items';
  var wang_key_preferences = 'wang_preferences';
  var wang_state = {
    wang_spot: null,
    wang_favorites: []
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

  function wang_readJson(wang_key, wang_fallback) {
    try {
      var wang_raw = wang_window.localStorage.getItem(wang_key);
      if (!wang_raw) {
        return wang_fallback;
      }
      var wang_value = JSON.parse(wang_raw);
      return wang_value === null || wang_value === undefined ? wang_fallback : wang_value;
    } catch (wang_err) {
      console.error('[wang] 读取本地数据失败', wang_key, wang_err);
      return wang_fallback;
    }
  }

  function wang_writeJson(wang_key, wang_value) {
    try {
      wang_window.localStorage.setItem(wang_key, JSON.stringify(wang_value));
      return true;
    } catch (wang_err) {
      console.error('[wang] 写入本地数据失败', wang_key, wang_err);
      return false;
    }
  }

  function wang_toast(wang_msg, wang_type) {
    if (wang_app.wang_toast) {
      wang_app.wang_toast(wang_msg, wang_type);
    }
  }

  /* ==================== 1. 收藏与行程 ==================== */

  function wang_loadFavorites() {
    var wang_list = wang_readJson(wang_key_favorites, []);
    wang_state.wang_favorites = Array.isArray(wang_list)
      ? wang_list.map(function (wang_id) { return String(wang_id); })
      : [];
  }

  function wang_saveFavorites() {
    wang_writeJson(wang_key_favorites, wang_state.wang_favorites);
  }

  function wang_isFavorited() {
    return !!wang_state.wang_spot &&
      wang_state.wang_favorites.indexOf(String(wang_state.wang_spot.wang_id)) >= 0;
  }

  function wang_updateFavButton() {
    var wang_btn = wang_document.getElementById('wang_detail_fav');
    if (!wang_btn) {
      return;
    }
    var wang_active = wang_isFavorited();
    wang_btn.classList.toggle('wang_detail_fav_active', wang_active);
    wang_btn.setAttribute('aria-pressed', wang_active ? 'true' : 'false');
    var wang_text = wang_btn.querySelector('.wang_detail_fav_text');
    if (wang_text) {
      wang_text.textContent = wang_active ? '已收藏' : '收藏';
    }
  }

  function wang_toggleFavorite() {
    if (!wang_state.wang_spot) {
      return;
    }
    var wang_id = String(wang_state.wang_spot.wang_id);
    var wang_index = wang_state.wang_favorites.indexOf(wang_id);
    if (wang_index >= 0) {
      wang_state.wang_favorites.splice(wang_index, 1);
      wang_toast('已取消收藏');
      console.log('[wang] 取消收藏景点', wang_id);
    } else {
      wang_state.wang_favorites.push(wang_id);
      wang_toast('已加入收藏', 'success');
      console.log('[wang] 收藏景点', wang_id);
    }
    wang_saveFavorites();
    wang_updateFavButton();
  }

  function wang_loadTrip() {
    var wang_list = wang_readJson(wang_key_trip, []);
    return Array.isArray(wang_list) ? wang_list : [];
  }

  function wang_updateTripCount() {
    var wang_count = wang_document.getElementById('wang_detail_trip_count');
    if (wang_count) {
      wang_count.textContent = String(wang_loadTrip().length);
    }
  }

  function wang_addTrip() {
    if (!wang_state.wang_spot) {
      return;
    }
    var wang_spot = wang_state.wang_spot;
    var wang_list = wang_loadTrip();
    var wang_exists = wang_list.some(function (wang_item) {
      return String(wang_item.id) === String(wang_spot.wang_id);
    });
    if (wang_exists) {
      wang_toast('该景点已在行程中');
      return;
    }
    wang_list.push({
      id: wang_spot.wang_id,
      name: wang_spot.wang_name,
      cover: wang_spot.wang_cover_image,
      tags: Array.isArray(wang_spot.wang_tags) ? wang_spot.wang_tags : []
    });
    wang_writeJson(wang_key_trip, wang_list);
    wang_updateTripCount();
    wang_toast('已加入行程', 'success');
    console.log('[wang] 行程清单', wang_list);
  }

  /* ==================== 2. 偏好累积 ==================== */

  function wang_applyPreferences(wang_tags) {
    if (!Array.isArray(wang_tags) || !wang_tags.length) {
      return;
    }
    var wang_pref = wang_readJson(wang_key_preferences, {});
    if (!wang_pref || typeof wang_pref !== 'object' || Array.isArray(wang_pref)) {
      wang_pref = {};
    }
    wang_tags.forEach(function (wang_tag) {
      var wang_value = Number(wang_pref[wang_tag]) || 0;
      wang_pref[wang_tag] = Math.min(Math.round((wang_value + 0.5) * 10) / 10, 5);
    });
    wang_writeJson(wang_key_preferences, wang_pref);
    console.log('[wang] 偏好权重更新', wang_pref);
  }

  /* ==================== 3. 详情渲染 ==================== */

  function wang_renderError(wang_title, wang_desc) {
    var wang_body = wang_document.getElementById('wang_detail_body');
    if (!wang_body) {
      return;
    }
    wang_body.innerHTML =
      '<div class="wang_detail_error">' + wang_icon('location') +
      '<h2 class="wang_detail_error_title">' + wang_escape(wang_title) + '</h2>' +
      '<p class="wang_detail_error_desc">' + wang_escape(wang_desc) + '</p>' +
      '<a class="wang_btn wang_btn_primary" href="list.html">返回景点列表</a>' +
      '</div>';
    var wang_cover = wang_document.getElementById('wang_detail_cover');
    if (wang_cover) {
      wang_cover.setAttribute('src', 'images/wang_dalian_binhai_road.jpg');
    }
  }

  function wang_infoItem(wang_iconName, wang_label, wang_value, wang_extraClass) {
    return (
      '<li class="wang_detail_info_item">' + wang_icon(wang_iconName) +
      '<span class="wang_detail_info_label">' + wang_escape(wang_label) + '</span>' +
      '<span class="wang_detail_info_value' + (wang_extraClass ? ' ' + wang_extraClass : '') + '">' +
      wang_escape(wang_value) + '</span></li>'
    );
  }

  function wang_renderDetail(wang_spot) {
    var wang_body = wang_document.getElementById('wang_detail_body');
    if (!wang_body) {
      return;
    }
    var wang_cover = wang_document.getElementById('wang_detail_cover');
    if (wang_cover) {
      wang_cover.setAttribute('src', wang_spot.wang_cover_image || 'images/wang_dalian_binhai_road.jpg');
      wang_cover.setAttribute('alt', wang_spot.wang_name || '景点封面');
    }

    var wang_tags = Array.isArray(wang_spot.wang_tags) ? wang_spot.wang_tags : [];
    var wang_tagsHtml = wang_tags.map(function (wang_tag) {
      return '<span class="wang_tag">' + wang_escape(wang_tag) + '</span>';
    }).join('');
    var wang_views = wang_app.wang_formatViews
      ? wang_app.wang_formatViews(wang_spot.wang_views)
      : String(wang_spot.wang_views || 0);

    var wang_paragraphs = String(wang_spot.wang_description || '')
      .split(/\r?\n+/)
      .map(function (wang_text) { return wang_text.trim(); })
      .filter(function (wang_text) { return !!wang_text; });
    if (!wang_paragraphs.length) {
      wang_paragraphs = [wang_spot.wang_summary || '暂无详细介绍'];
    }
    var wang_descHtml = wang_paragraphs.map(function (wang_text) {
      return '<p>' + wang_escape(wang_text) + '</p>';
    }).join('');

    var wang_images = Array.isArray(wang_spot.wang_images) && wang_spot.wang_images.length
      ? wang_spot.wang_images
      : [wang_spot.wang_cover_image];
    var wang_seen = {};
    wang_images = wang_images.filter(function (wang_src) {
      if (!wang_src || wang_seen[wang_src]) {
        return false;
      }
      wang_seen[wang_src] = true;
      return true;
    });
    var wang_galleryHtml = wang_images.map(function (wang_src) {
      return '<img src="' + wang_escape(wang_src) + '" alt="' +
        wang_escape(wang_spot.wang_name) + ' 图集" loading="lazy">';
    }).join('');

    wang_body.innerHTML =
      '<article class="wang_detail_card">' +
      '<h1 class="wang_detail_name">' + wang_escape(wang_spot.wang_name) + '</h1>' +
      '<div class="wang_detail_sub">' +
      '<span class="wang_tag wang_tag_active">' + wang_escape(wang_spot.wang_category) + '</span>' +
      '<span class="wang_rating">' + wang_icon('star') +
        wang_escape(Number(wang_spot.wang_rating || 0).toFixed(1)) + '</span>' +
      '<span class="wang_detail_views">' + wang_icon('location') +
        wang_escape(wang_views) + ' 次浏览</span>' +
      '</div>' +
      '<p class="wang_detail_summary">' + wang_escape(wang_spot.wang_summary) + '</p>' +
      '<ul class="wang_detail_info">' +
      wang_infoItem('location', '地址', wang_spot.wang_address || '暂无') +
      wang_infoItem('clock', '开放时间', wang_spot.wang_open_time || '暂无') +
      wang_infoItem('ticket', '门票', wang_spot.wang_ticket_price || '暂无', 'wang_detail_info_value_price') +
      '</ul>' +
      (wang_tagsHtml ? '<div class="wang_detail_tags">' + wang_tagsHtml + '</div>' : '') +
      '<section class="wang_detail_block">' +
      '<h2 class="wang_detail_block_title">景点介绍</h2>' +
      '<div class="wang_detail_desc">' + wang_descHtml + '</div>' +
      '</section>' +
      '<section class="wang_detail_block">' +
      '<h2 class="wang_detail_block_title">景点图集</h2>' +
      '<div class="wang_detail_gallery">' + wang_galleryHtml + '</div>' +
      '</section>' +
      '</article>' +
      '<section class="wang_detail_similar_section">' +
      '<div class="wang_section_head"><h2 class="wang_section_title">相似景点</h2></div>' +
      '<div class="wang_detail_similar" id="wang_detail_similar">' +
      '<div class="wang_empty">' + wang_icon('star') + '<p>正在计算相似度…</p></div>' +
      '</div>' +
      '</section>';

    var wang_favBtn = wang_document.getElementById('wang_detail_fav');
    var wang_addBtn = wang_document.getElementById('wang_detail_add');
    if (wang_favBtn) { wang_favBtn.disabled = false; }
    if (wang_addBtn) { wang_addBtn.disabled = false; }
    wang_updateFavButton();
  }

  /* ==================== 4. 相似景点 ==================== */

  function wang_renderSimilar(wang_list) {
    var wang_container = wang_document.getElementById('wang_detail_similar');
    if (!wang_container) {
      return;
    }
    if (!wang_list.length) {
      wang_container.innerHTML =
        '<div class="wang_empty">' + wang_icon('star') + '<p>暂无相似景点</p></div>';
      return;
    }
    wang_container.innerHTML = wang_list.map(function (wang_spot) {
      var wang_id = parseInt(wang_spot.wang_id, 10) || 0;
      var wang_score = Math.round((Number(wang_spot._score) || 0) * 100);
      return (
        '<a class="wang_detail_similar_card" href="detail.html?id=' + wang_id + '">' +
        '<img class="wang_card_cover" src="' + wang_escape(wang_spot.wang_cover_image) + '" ' +
        'alt="' + wang_escape(wang_spot.wang_name) + '" loading="lazy">' +
        '<div class="wang_card_body">' +
        '<div class="wang_card_title">' + wang_escape(wang_spot.wang_name) + '</div>' +
        '<span class="wang_detail_similar_score">相似度 ' + wang_score + '%</span>' +
        '</div>' +
        '</a>'
      );
    }).join('');
  }

  function wang_loadSimilar(wang_spot) {
    wang_app.wang_api('/api/attractions/list', { params: { page: 1, size: 50 } })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        var wang_pool = Array.isArray(wang_data.list) ? wang_data.list : [];
        var wang_similar = wang_window.WangRecommend
          ? wang_window.WangRecommend.wang_similarBySpot(wang_spot, wang_pool, 3)
          : [];
        console.log('[wang] 相似景点推荐分数', wang_similar.map(function (wang_item) {
          return { wang_name: wang_item.wang_name, wang_score: wang_item._score };
        }));
        wang_renderSimilar(wang_similar);
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载相似景点失败', wang_err);
        wang_renderSimilar([]);
      });
  }

  /* ==================== 5. 详情加载与初始化 ==================== */

  function wang_loadDetail(wang_id) {
    wang_app.wang_api('/api/attractions/detail', { params: { id: wang_id } })
      .then(function (wang_res) {
        var wang_spot = wang_res.data;
        if (!wang_spot || !wang_spot.wang_id) {
          throw new Error('景点数据为空');
        }
        wang_state.wang_spot = wang_spot;
        console.log('[wang] 景点详情', wang_spot);
        wang_document.title = wang_spot.wang_name + ' · 大连旅游';
        wang_renderDetail(wang_spot);
        wang_applyPreferences(wang_spot.wang_tags);
        wang_loadSimilar(wang_spot);
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载景点详情失败', wang_err);
        wang_renderError('景点不存在或加载失败', wang_err.message || '请返回列表重新选择景点');
        wang_toast('景点加载失败', 'error');
      });
  }

  function wang_boot() {
    if (wang_app.wang_initBackTop) {
      wang_app.wang_initBackTop();
    }
    wang_loadFavorites();
    wang_updateTripCount();

    var wang_back = wang_document.getElementById('wang_detail_back');
    if (wang_back) {
      wang_back.addEventListener('click', function () {
        if (wang_window.history.length > 1) {
          wang_window.history.back();
        } else {
          wang_window.location.href = 'list.html';
        }
      });
    }

    var wang_favBtn = wang_document.getElementById('wang_detail_fav');
    if (wang_favBtn) {
      wang_favBtn.addEventListener('click', wang_toggleFavorite);
    }
    var wang_addBtn = wang_document.getElementById('wang_detail_add');
    if (wang_addBtn) {
      wang_addBtn.addEventListener('click', wang_addTrip);
    }

    var wang_idText = wang_app.wang_query ? wang_app.wang_query('id') : null;
    var wang_id = parseInt(wang_idText, 10);
    if (!Number.isInteger(wang_id) || wang_id < 1) {
      console.error('[wang] 缺少有效的景点 id 参数', wang_idText);
      wang_renderError('未找到景点', '网址缺少有效的景点编号，请从列表页进入。');
      return;
    }
    wang_loadDetail(wang_id);
  }

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_boot);
  } else {
    wang_boot();
  }
})(window, document);
