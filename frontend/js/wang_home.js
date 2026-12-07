/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大连旅游移动端 —— 首页交互
 * 轮播（自动 + 手势滑动）、分类 tab、热门列表、猜你喜欢、Canvas 海浪
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp || {};
  var wang_storage_preferences = 'wang_preferences';
  var wang_storage_favorites = 'wang_favorites';

  /* ==================== 0. 工具函数 ==================== */

  function wang_icon(wang_name, wang_class) {
    return wang_window.WangIcons && typeof wang_window.WangIcons.render === 'function'
      ? wang_window.WangIcons.render(wang_name, wang_class)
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

  function wang_normalizeWeight(wang_value) {
    var wang_num = Number(wang_value);
    if (!isFinite(wang_num) || wang_num <= 0) {
      return 0;
    }
    return Math.min(wang_num, 5);
  }

  function wang_renderTags(wang_tags) {
    var wang_list = Array.isArray(wang_tags) ? wang_tags.slice(0, 2) : [];
    if (!wang_list.length) {
      return '';
    }
    return wang_list
      .map(function (wang_tag) {
        return '<span class="wang_tag">' + wang_escape(wang_tag) + '</span>';
      })
      .join('');
  }

  function wang_priceText(wang_price) {
    if (wang_price === undefined || wang_price === null || wang_price === '') {
      return '价格待定';
    }
    return String(wang_price);
  }

  /* ==================== 1. 轮播 ==================== */

  function wang_initBanner() {
    var wang_banner = wang_document.getElementById('wang_home_banner');
    if (!wang_banner) {
      return;
    }
    var wang_slides = Array.prototype.slice.call(
      wang_banner.querySelectorAll('.wang_banner_slide')
    );
    var wang_dots = Array.prototype.slice.call(
      wang_banner.querySelectorAll('.wang_banner_dot')
    );
    if (!wang_slides.length) {
      return;
    }

    var wang_index = 0;
    var wang_timer = null;
    var wang_touchX = 0;
    var wang_touchY = 0;
    var wang_touching = false;

    function wang_goTo(wang_target) {
      var wang_next = (wang_target + wang_slides.length) % wang_slides.length;
      wang_slides.forEach(function (wang_slide, wang_i) {
        wang_slide.classList.toggle('wang_banner_slide_active', wang_i === wang_next);
      });
      wang_dots.forEach(function (wang_dot, wang_i) {
        wang_dot.classList.toggle('wang_banner_dot_active', wang_i === wang_next);
      });
      wang_index = wang_next;
    }

    function wang_stop() {
      if (wang_timer) {
        wang_window.clearInterval(wang_timer);
        wang_timer = null;
      }
    }

    function wang_start() {
      wang_stop();
      if (wang_document.hidden) {
        return;
      }
      wang_timer = wang_window.setInterval(function () {
        wang_goTo(wang_index + 1);
      }, 4000);
    }

    wang_dots.forEach(function (wang_dot) {
      wang_dot.addEventListener('click', function () {
        wang_goTo(parseInt(wang_dot.getAttribute('data-wang-slide'), 10) || 0);
        wang_start();
      });
    });

    wang_banner.addEventListener('touchstart', function (wang_event) {
      var wang_touch = wang_event.touches[0];
      wang_touchX = wang_touch.clientX;
      wang_touchY = wang_touch.clientY;
      wang_touching = true;
      wang_stop();
    }, { passive: true });

    wang_banner.addEventListener('touchend', function (wang_event) {
      if (!wang_touching) {
        return;
      }
      wang_touching = false;
      var wang_touch = wang_event.changedTouches[0];
      var wang_dx = wang_touch.clientX - wang_touchX;
      var wang_dy = wang_touch.clientY - wang_touchY;
      if (Math.abs(wang_dx) > 42 && Math.abs(wang_dx) > Math.abs(wang_dy)) {
        wang_goTo(wang_dx < 0 ? wang_index + 1 : wang_index - 1);
      }
      wang_start();
    }, { passive: true });

    wang_banner.addEventListener('touchcancel', function () {
      wang_touching = false;
      wang_start();
    }, { passive: true });

    wang_document.addEventListener('visibilitychange', function () {
      if (wang_document.hidden) {
        wang_stop();
      } else {
        wang_start();
      }
    });

    // 鼠标悬停时暂停，移出恢复
    wang_banner.addEventListener('mouseenter', wang_stop);
    wang_banner.addEventListener('mouseleave', wang_start);

    wang_start();
    console.log('[wang] 轮播已启动，共 ' + wang_slides.length + ' 张');
  }

  /* ==================== 2. Canvas 海浪 ==================== */

  function wang_initWave() {
    var wang_canvas = wang_document.getElementById('wang_home_wave');
    if (!wang_canvas || !wang_canvas.getContext) {
      return;
    }
    var wang_ctx = wang_canvas.getContext('2d');
    var wang_width = 0;
    var wang_height = 0;
    var wang_dpr = 1;
    var wang_frame = null;
    var wang_phase = 0;
    var wang_reduced = false;

    try {
      wang_reduced = !!(wang_window.matchMedia &&
        wang_window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (wang_err) {
      console.error('[wang] 读取动效偏好失败', wang_err);
    }

    function wang_resize() {
      var wang_rect = wang_canvas.getBoundingClientRect();
      wang_dpr = Math.min(wang_window.devicePixelRatio || 1, 2);
      wang_width = Math.max(1, wang_rect.width);
      wang_height = Math.max(1, wang_rect.height);
      wang_canvas.width = Math.round(wang_width * wang_dpr);
      wang_canvas.height = Math.round(wang_height * wang_dpr);
      wang_ctx.setTransform(wang_dpr, 0, 0, wang_dpr, 0, 0);
    }

    function wang_drawLayer(wang_amplitude, wang_frequency, wang_speed, wang_base, wang_color) {
      wang_ctx.beginPath();
      wang_ctx.moveTo(0, wang_height);
      for (var wang_x = 0; wang_x <= wang_width; wang_x += 4) {
        var wang_y = wang_base +
          Math.sin(wang_x * wang_frequency + wang_phase * wang_speed) * wang_amplitude +
          Math.sin(wang_x * wang_frequency * 0.45 + wang_phase * wang_speed * 0.7) *
            wang_amplitude * 0.45;
        wang_ctx.lineTo(wang_x, wang_y);
      }
      wang_ctx.lineTo(wang_width, wang_height);
      wang_ctx.closePath();
      wang_ctx.fillStyle = wang_color;
      wang_ctx.fill();
    }

    function wang_draw() {
      wang_ctx.clearRect(0, 0, wang_width, wang_height);
      wang_phase += 0.022;
      wang_drawLayer(6, 0.028, 1, wang_height * 0.46, 'rgba(26, 127, 158, 0.16)');
      wang_drawLayer(8, 0.021, -1.25, wang_height * 0.56, 'rgba(26, 127, 158, 0.24)');
      wang_drawLayer(5, 0.036, 1.7, wang_height * 0.66, 'rgba(255, 122, 69, 0.10)');
    }

    function wang_loop() {
      wang_draw();
      wang_frame = wang_window.requestAnimationFrame(wang_loop);
    }

    function wang_play() {
      if (wang_frame || wang_document.hidden) {
        return;
      }
      if (wang_reduced) {
        wang_draw();
        return;
      }
      wang_loop();
    }

    function wang_pause() {
      if (wang_frame) {
        wang_window.cancelAnimationFrame(wang_frame);
        wang_frame = null;
      }
    }

    wang_resize();
    wang_play();

    wang_window.addEventListener('resize', wang_app.wang_debounce(function () {
      wang_pause();
      wang_resize();
      wang_play();
    }, 180));

    wang_document.addEventListener('visibilitychange', function () {
      if (wang_document.hidden) {
        wang_pause();
      } else {
        wang_play();
      }
    });

    console.log('[wang] Canvas 海浪已初始化，尺寸 ' + Math.round(wang_width) + '×' + Math.round(wang_height));
  }

  /* ==================== 3. 热门景点 ==================== */

  function wang_skeletonCards(wang_count) {
    var wang_html = '';
    for (var wang_i = 0; wang_i < wang_count; wang_i++) {
      wang_html +=
        '<div class="wang_home_skeleton_card">' +
        '<div class="wang_skeleton wang_skeleton_cover"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_long"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_short"></div>' +
        '</div>';
    }
    return wang_html;
  }

  function wang_cardHtml(wang_spot) {
    var wang_id = parseInt(wang_spot.wang_id, 10) || 0;
    var wang_views = wang_app.wang_formatViews
      ? wang_app.wang_formatViews(wang_spot.wang_views)
      : String(wang_spot.wang_views || 0);
    return (
      '<a class="wang_card wang_home_card" href="detail.html?id=' + wang_id + '">' +
      '<div class="wang_home_card_cover_wrap">' +
      '<img class="wang_card_cover" src="' + wang_escape(wang_spot.wang_cover_image) + '" ' +
      'alt="' + wang_escape(wang_spot.wang_name) + '" loading="lazy">' +
      '<span class="wang_home_card_badge">' + wang_escape(wang_spot.wang_category) + '</span>' +
      '</div>' +
      '<div class="wang_card_body">' +
      '<div class="wang_card_title">' + wang_escape(wang_spot.wang_name) + '</div>' +
      '<p class="wang_card_desc">' + wang_escape(wang_spot.wang_summary) + '</p>' +
      '<div class="wang_home_card_tags">' + wang_renderTags(wang_spot.wang_tags) + '</div>' +
      '<div class="wang_home_card_meta">' +
      '<span class="wang_rating">' + wang_icon('star') +
        wang_escape(Number(wang_spot.wang_rating || 0).toFixed(1)) + '</span>' +
      '<span class="wang_home_card_views">' + wang_icon('location') +
        wang_escape(wang_views) + '</span>' +
      '<span class="wang_home_card_price">' + wang_escape(wang_priceText(wang_spot.wang_ticket_price)) + '</span>' +
      '</div>' +
      '</div>' +
      '</a>'
    );
  }

  function wang_loadHot(wang_category) {
    var wang_container = wang_document.getElementById('wang_home_hot_list');
    var wang_tabs = wang_document.getElementById('wang_home_tabs');
    if (!wang_container) {
      return;
    }
    wang_container.innerHTML = wang_skeletonCards(4);

    var wang_params = { page: 1, size: 6 };
    if (wang_category && wang_category !== '全部') {
      wang_params.category = wang_category;
    }

    wang_app.wang_api('/api/attractions/list', { params: wang_params })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        var wang_list = Array.isArray(wang_data.list) ? wang_data.list : [];
        console.log('[wang] 热门景点（' + (wang_category || '全部') + '）', wang_list);

        if (!wang_list.length) {
          wang_container.innerHTML =
            '<div class="wang_empty">' + wang_icon('location') +
            '<p>该分类下暂无景点<br>换个分类看看吧</p></div>';
          return;
        }

        wang_container.innerHTML = wang_list.map(wang_cardHtml).join('');

        if (wang_tabs) {
          var wang_more = wang_document.querySelector('.wang_home_hot .wang_more');
          if (wang_more) {
            wang_more.setAttribute(
              'href',
              wang_category && wang_category !== '全部'
                ? 'list.html?category=' + encodeURIComponent(wang_category)
                : 'list.html'
            );
          }
        }
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载热门景点失败', wang_err);
        wang_container.innerHTML =
          '<div class="wang_empty">' + wang_icon('location') +
          '<p>景点加载失败<br>' + wang_escape(wang_err.message) + '</p></div>';
        if (wang_app.wang_toast) {
          wang_app.wang_toast('景点加载失败，请稍后重试', 'error');
        }
      });
  }

  function wang_initTabs() {
    var wang_tabs = wang_document.getElementById('wang_home_tabs');
    if (!wang_tabs) {
      return;
    }
    wang_tabs.addEventListener('click', function (wang_event) {
      var wang_btn = wang_event.target.closest
        ? wang_event.target.closest('[data-wang-category]')
        : null;
      if (!wang_btn) {
        return;
      }
      var wang_category = wang_btn.getAttribute('data-wang-category') || '全部';
      Array.prototype.forEach.call(
        wang_tabs.querySelectorAll('[data-wang-category]'),
        function (wang_item) {
          var wang_active = wang_item === wang_btn;
          wang_item.classList.toggle('wang_tag_active', wang_active);
          wang_item.setAttribute('aria-selected', wang_active ? 'true' : 'false');
        }
      );
      console.log('[wang] 切换分类', wang_category);
      wang_loadHot(wang_category);
    });
  }

  /* ==================== 4. 猜你喜欢 ==================== */

  var wang_spotPool = [];

  function wang_collectUserTags() {
    var wang_tags = {};
    var wang_pref = wang_readJson(wang_storage_preferences, {});
    Object.keys(wang_pref || {}).forEach(function (wang_tag) {
      var wang_weight = wang_normalizeWeight(wang_pref[wang_tag]);
      if (wang_weight > 0) {
        wang_tags[wang_tag] = wang_weight;
      }
    });

    var wang_favorites = wang_readJson(wang_storage_favorites, []);
    if (Array.isArray(wang_favorites)) {
      wang_favorites.forEach(function (wang_id) {
        wang_spotPool.forEach(function (wang_spot) {
          if (String(wang_spot.wang_id) !== String(wang_id)) {
            return;
          }
          (Array.isArray(wang_spot.wang_tags) ? wang_spot.wang_tags : []).forEach(function (wang_tag) {
            wang_tags[wang_tag] = Math.min((wang_tags[wang_tag] || 0) + 1, 5);
          });
        });
      });
    }
    return wang_tags;
  }

  function wang_recoCardHtml(wang_spot) {
    var wang_id = parseInt(wang_spot.wang_id, 10) || 0;
    var wang_score = Math.round((Number(wang_spot._score) || 0) * 100);
    return (
      '<a class="wang_card wang_home_reco_card" href="detail.html?id=' + wang_id + '">' +
      '<img class="wang_card_cover" src="' + wang_escape(wang_spot.wang_cover_image) + '" ' +
      'alt="' + wang_escape(wang_spot.wang_name) + '" loading="lazy">' +
      '<div class="wang_card_body">' +
      '<div class="wang_card_title">' + wang_escape(wang_spot.wang_name) + '</div>' +
      '<p class="wang_card_desc">' + wang_escape(wang_spot.wang_summary) + '</p>' +
      '<span class="wang_home_score">匹配度 ' + wang_score + '%</span>' +
      '</div>' +
      '</a>'
    );
  }

  function wang_renderReco() {
    var wang_container = wang_document.getElementById('wang_home_reco');
    var wang_tip = wang_document.getElementById('wang_home_reco_tip');
    if (!wang_container) {
      return;
    }
    if (!wang_spotPool.length) {
      wang_container.innerHTML =
        '<div class="wang_empty">' + wang_icon('star') + '<p>暂无推荐内容</p></div>';
      return;
    }

    var wang_userTags = wang_collectUserTags();
    var wang_hasPref = Object.keys(wang_userTags).length > 0;
    var wang_result = [];
    var wang_tipText = '热门精选';

    if (wang_hasPref && wang_window.WangRecommend) {
      wang_result = wang_window.WangRecommend.wang_recommendSpots(wang_userTags, wang_spotPool, 5);
      wang_tipText = '依据你的浏览与收藏';
    }

    if (!wang_result.length) {
      wang_result = wang_spotPool.slice().sort(function (wang_a, wang_b) {
        return (Number(wang_b.wang_views) || 0) - (Number(wang_a.wang_views) || 0);
      }).slice(0, 5);
      wang_tipText = '热门精选';
    }

    if (wang_tip) {
      wang_tip.textContent = wang_tipText;
    }

    console.log('[wang] 猜你喜欢偏好向量', wang_userTags);
    console.log(
      '[wang] 猜你喜欢推荐分数',
      wang_result.map(function (wang_spot) {
        return {
          wang_name: wang_spot.wang_name,
          wang_score: wang_spot._score === undefined ? 'hot' : wang_spot._score
        };
      })
    );

    wang_container.innerHTML = wang_result.map(wang_recoCardHtml).join('');
  }

  function wang_initReco() {
    var wang_container = wang_document.getElementById('wang_home_reco');
    if (wang_container) {
      wang_container.innerHTML =
        '<div class="wang_home_skeleton_reco">' +
        '<div class="wang_skeleton wang_skeleton_cover"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_long"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_short"></div>' +
        '</div>' +
        '<div class="wang_home_skeleton_reco">' +
        '<div class="wang_skeleton wang_skeleton_cover"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_long"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_home_skel_line_short"></div>' +
        '</div>';
    }

    wang_app.wang_api('/api/attractions/list', { params: { page: 1, size: 50 } })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        wang_spotPool = Array.isArray(wang_data.list) ? wang_data.list : [];
        console.log('[wang] 推荐候选池', wang_spotPool.length);
        wang_renderReco();
      })
      .catch(function (wang_err) {
        console.error('[wang] 加载推荐候选失败', wang_err);
        if (wang_container) {
          wang_container.innerHTML =
            '<div class="wang_empty">' + wang_icon('star') +
            '<p>推荐加载失败<br>' + wang_escape(wang_err.message) + '</p></div>';
        }
      });
  }

  /* ==================== 5. 初始化 ==================== */

  function wang_boot() {
    if (wang_app.wang_initBottomNav) {
      wang_app.wang_initBottomNav('home');
    }
    if (wang_app.wang_initBackTop) {
      wang_app.wang_initBackTop();
    }
    wang_initBanner();
    wang_initWave();
    wang_initTabs();
    wang_loadHot('全部');
    wang_initReco();

    wang_window.addEventListener('pageshow', function (wang_event) {
      if (wang_event.persisted && wang_spotPool.length) {
        wang_renderReco();
      }
    });
  }

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_boot);
  } else {
    wang_boot();
  }
})(window, document);
