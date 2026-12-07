/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大连旅游移动端 —— 搜索页交互
 * 300ms 防抖搜索、热门词、搜索历史（最多 10 条）、结果列表、空状态
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp || {};
  var wang_key_history = 'wang_search_history';
  var wang_hotWords = ['星海广场', '滨海路', '老虎滩', '金石滩', '东港', '棒棰岛', '亲子', '海岛'];
  var wang_requestSeq = 0;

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

  function wang_toast(wang_msg, wang_type) {
    if (wang_app.wang_toast) {
      wang_app.wang_toast(wang_msg, wang_type);
    }
  }

  function wang_getInput() {
    return wang_document.getElementById('wang_search_input');
  }

  /* ==================== 1. 搜索历史 ==================== */

  function wang_readHistory() {
    try {
      var wang_raw = wang_window.localStorage.getItem(wang_key_history);
      var wang_list = wang_raw ? JSON.parse(wang_raw) : [];
      return Array.isArray(wang_list) ? wang_list.filter(function (wang_word) {
        return typeof wang_word === 'string' && wang_word.trim();
      }) : [];
    } catch (wang_err) {
      console.error('[wang] 读取搜索历史失败', wang_err);
      return [];
    }
  }

  function wang_writeHistory(wang_list) {
    try {
      wang_window.localStorage.setItem(wang_key_history, JSON.stringify(wang_list));
    } catch (wang_err) {
      console.error('[wang] 写入搜索历史失败', wang_err);
    }
  }

  function wang_wordChipHtml(wang_word, wang_extraClass) {
    return (
      '<button class="wang_tag' + (wang_extraClass ? ' ' + wang_extraClass : '') + '" ' +
      'type="button" data-wang-word="' + wang_escape(wang_word) + '">' +
      wang_escape(wang_word) +
      '</button>'
    );
  }

  function wang_renderHistory() {
    var wang_container = wang_document.getElementById('wang_search_history');
    var wang_clear = wang_document.getElementById('wang_search_clear');
    if (!wang_container) {
      return;
    }
    var wang_list = wang_readHistory();
    console.log('[wang] 搜索历史', wang_list);

    if (!wang_list.length) {
      wang_container.innerHTML =
        '<p class="wang_search_history_empty">暂无搜索历史，试着搜一搜吧</p>';
    } else {
      wang_container.innerHTML = wang_list.map(wang_wordChipHtml).join('');
    }
    if (wang_clear) {
      wang_clear.disabled = !wang_list.length;
    }
  }

  function wang_saveHistory(wang_word) {
    var wang_list = wang_readHistory().filter(function (wang_item) {
      return wang_item !== wang_word;
    });
    wang_list.unshift(wang_word);
    wang_writeHistory(wang_list.slice(0, 10));
    wang_renderHistory();
  }

  /* ==================== 2. 面板切换 ==================== */

  function wang_setResultVisible(wang_visible) {
    var wang_resultSection = wang_document.getElementById('wang_search_result_section');
    var wang_hotSection = wang_document.getElementById('wang_search_hot_section');
    var wang_historySection = wang_document.getElementById('wang_search_history_section');
    if (wang_resultSection) {
      wang_resultSection.classList.toggle('wang_search_hidden', !wang_visible);
    }
    if (wang_hotSection) {
      wang_hotSection.classList.toggle('wang_search_hidden', wang_visible);
    }
    if (wang_historySection) {
      wang_historySection.classList.toggle('wang_search_hidden', wang_visible);
    }
  }

  /* ==================== 3. 结果渲染 ==================== */

  function wang_skeletonHtml() {
    var wang_html = '';
    for (var wang_i = 0; wang_i < 2; wang_i++) {
      wang_html +=
        '<div class="wang_list_skeleton">' +
        '<div class="wang_skeleton wang_skeleton_cover"></div>' +
        '<div class="wang_skeleton wang_skeleton_line wang_list_skel_line_long"></div>' +
        '<div class="wang_skeleton wang_skeleton_line"></div>' +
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
    var wang_tagsHtml = wang_tags.slice(0, 3).map(function (wang_tag) {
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

  function wang_renderResults(wang_keyword, wang_list, wang_total) {
    var wang_container = wang_document.getElementById('wang_search_results');
    var wang_count = wang_document.getElementById('wang_search_count');
    var wang_title = wang_document.getElementById('wang_search_result_title');
    if (!wang_container) {
      return;
    }
    if (wang_title) {
      wang_title.textContent = '“' + wang_keyword + '”的搜索结果';
    }
    if (wang_count) {
      wang_count.textContent = '共 ' + wang_total + ' 个';
    }

    if (!wang_list.length) {
      wang_container.innerHTML =
        '<div class="wang_empty">' + wang_icon('search') +
        '<p>没有找到与“' + wang_escape(wang_keyword) + '”相关的景点<br>试试其他关键词吧</p></div>';
      return;
    }
    wang_container.innerHTML = wang_list.map(wang_cardHtml).join('');
  }

  /* ==================== 4. 执行搜索 ==================== */

  function wang_search(wang_keyword, wang_shouldSave) {
    var wang_word = String(wang_keyword || '').trim();
    if (!wang_word) {
      wang_toast('请输入搜索关键词');
      wang_setResultVisible(false);
      return;
    }
    if (wang_shouldSave) {
      wang_saveHistory(wang_word);
    }
    wang_requestSeq += 1;
    var wang_seq = wang_requestSeq;

    var wang_container = wang_document.getElementById('wang_search_results');
    var wang_count = wang_document.getElementById('wang_search_count');
    var wang_title = wang_document.getElementById('wang_search_result_title');
    wang_setResultVisible(true);
    if (wang_title) {
      wang_title.textContent = '“' + wang_word + '”的搜索结果';
    }
    if (wang_count) {
      wang_count.textContent = '搜索中…';
    }
    if (wang_container) {
      wang_container.innerHTML = wang_skeletonHtml();
    }

    console.log('[wang] 发起搜索', wang_word);
    wang_app.wang_api('/api/attractions/search', {
      params: { kw: wang_word, page: 1, size: 20 }
    })
      .then(function (wang_res) {
        if (wang_seq !== wang_requestSeq) {
          console.log('[wang] 忽略过期的搜索结果', wang_word);
          return;
        }
        var wang_data = wang_res.data || {};
        var wang_list = Array.isArray(wang_data.list) ? wang_data.list : [];
        console.log('[wang] 搜索结果', wang_word, wang_list);
        wang_renderResults(wang_word, wang_list, Number(wang_data.total) || 0);
      })
      .catch(function (wang_err) {
        if (wang_seq !== wang_requestSeq) {
          return;
        }
        console.error('[wang] 搜索失败', wang_err);
        if (wang_count) {
          wang_count.textContent = '搜索失败';
        }
        if (wang_container) {
          wang_container.innerHTML =
            '<div class="wang_empty">' + wang_icon('search') +
            '<p>搜索失败<br>' + wang_escape(wang_err.message) + '</p></div>';
        }
        wang_toast('搜索失败，请稍后重试', 'error');
      });
  }

  /* ==================== 5. 初始化 ==================== */

  function wang_bindWordEvents(wang_container) {
    if (!wang_container) {
      return;
    }
    wang_container.addEventListener('click', function (wang_event) {
      var wang_btn = wang_event.target.closest
        ? wang_event.target.closest('[data-wang-word]')
        : null;
      if (!wang_btn) {
        return;
      }
      var wang_word = wang_btn.getAttribute('data-wang-word') || '';
      var wang_input = wang_getInput();
      if (wang_input) {
        wang_input.value = wang_word;
      }
      wang_search(wang_word, true);
    });
  }

  function wang_boot() {
    if (wang_app.wang_initBottomNav) {
      wang_app.wang_initBottomNav('search');
    }
    if (wang_app.wang_initBackTop) {
      wang_app.wang_initBackTop();
    }

    var wang_hot = wang_document.getElementById('wang_search_hot');
    if (wang_hot) {
      wang_hot.innerHTML = wang_hotWords.map(function (wang_word) {
        return wang_wordChipHtml(wang_word, 'wang_search_word_hot');
      }).join('');
    }

    wang_renderHistory();
    wang_bindWordEvents(wang_hot);
    wang_bindWordEvents(wang_document.getElementById('wang_search_history'));

    var wang_clear = wang_document.getElementById('wang_search_clear');
    if (wang_clear) {
      wang_clear.addEventListener('click', function () {
        wang_writeHistory([]);
        wang_renderHistory();
        wang_toast('已清空搜索历史');
        console.log('[wang] 已清空搜索历史');
      });
    }

    var wang_form = wang_document.getElementById('wang_search_form');
    var wang_input = wang_getInput();
    if (wang_form) {
      wang_form.addEventListener('submit', function (wang_event) {
        wang_event.preventDefault();
        wang_search(wang_input ? wang_input.value : '', true);
      });
    }

    if (wang_input) {
      wang_input.addEventListener(
        'input',
        wang_app.wang_debounce(function () {
          var wang_word = wang_input.value.trim();
          if (!wang_word) {
            wang_setResultVisible(false);
            return;
          }
          wang_search(wang_word, false);
        }, 300)
      );
    }

    var wang_kw = wang_app.wang_query ? wang_app.wang_query('kw') : null;
    if (wang_kw) {
      if (wang_input) {
        wang_input.value = wang_kw;
      }
      wang_search(wang_kw, true);
    } else {
      wang_setResultVisible(false);
    }
  }

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_boot);
  } else {
    wang_boot();
  }
})(window, document);
