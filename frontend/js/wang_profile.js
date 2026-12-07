/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 「我的」页面逻辑：
 * 用户信息、偏好标签云、行程篮、AI 行程规划、
 * 已保存行程列表、管理端入口与退出登录。
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_app = wang_window.WangApp;
  if (!wang_app) {
    console.error('[wang-profile] 公共脚本 WangApp 未加载');
    return;
  }

  /* ==================== 1. 常量与元素 ==================== */

  var WANG_PREF_TAGS = ['海滨', '亲子', '历史', '海岛', '乐园', '摄影', '美食', '免费'];
  var WANG_PREF_KEY = 'wang_preferences';
  var WANG_TRIP_KEY = 'wang_trip_items';

  var wang_dom = {
    guestCard: wang_document.getElementById('wang_guest_card'),
    profileCard: wang_document.getElementById('wang_profile_card'),
    avatar: wang_document.getElementById('wang_profile_avatar'),
    nickname: wang_document.getElementById('wang_profile_nickname'),
    username: wang_document.getElementById('wang_profile_username'),
    role: wang_document.getElementById('wang_profile_role'),
    profileHint: wang_document.getElementById('wang_profile_hint'),
    adminCard: wang_document.getElementById('wang_admin_card'),
    adminUrl: wang_document.getElementById('wang_admin_url'),
    prefStatus: wang_document.getElementById('wang_pref_status'),
    prefCloud: wang_document.getElementById('wang_pref_cloud'),
    prefPicker: wang_document.getElementById('wang_pref_picker'),
    basketList: wang_document.getElementById('wang_basket_list'),
    basketEmpty: wang_document.getElementById('wang_basket_empty'),
    basketActions: wang_document.getElementById('wang_basket_actions'),
    basketClear: wang_document.getElementById('wang_basket_clear'),
    aiCount: wang_document.getElementById('wang_ai_count'),
    aiSubmit: wang_document.getElementById('wang_ai_submit'),
    aiSubmitText: wang_document.getElementById('wang_ai_submit_text'),
    aiHint: wang_document.getElementById('wang_ai_hint'),
    aiResult: wang_document.getElementById('wang_ai_result'),
    aiResultTitle: wang_document.getElementById('wang_ai_result_title'),
    aiTimeline: wang_document.getElementById('wang_ai_timeline'),
    aiSave: wang_document.getElementById('wang_ai_save'),
    aiReset: wang_document.getElementById('wang_ai_reset'),
    tripSection: wang_document.getElementById('wang_trip_section'),
    tripList: wang_document.getElementById('wang_trip_list'),
    tripEmpty: wang_document.getElementById('wang_trip_empty'),
    tripEmptyText: wang_document.getElementById('wang_trip_empty_text'),
    tripRefresh: wang_document.getElementById('wang_trip_refresh'),
    logout: wang_document.getElementById('wang_logout')
  };

  var wang_aiResultData = null;
  var wang_tripView = false;

  /* ==================== 2. 本地存储工具 ==================== */

  function wang_readJson(wang_key, wang_fallback) {
    try {
      var wang_raw = wang_window.localStorage.getItem(wang_key);
      if (wang_raw === null || wang_raw === undefined || wang_raw === '') {
        return wang_fallback;
      }
      var wang_value = JSON.parse(wang_raw);
      return wang_value === null || wang_value === undefined ? wang_fallback : wang_value;
    } catch (wang_err) {
      console.error('[wang-profile] 读取本地数据失败', wang_key, wang_err);
      return wang_fallback;
    }
  }

  function wang_writeJson(wang_key, wang_value) {
    try {
      wang_window.localStorage.setItem(wang_key, JSON.stringify(wang_value));
      return true;
    } catch (wang_err) {
      console.error('[wang-profile] 写入本地数据失败', wang_key, wang_err);
      return false;
    }
  }

  /* ==================== 3. 用户信息 ==================== */

  function wang_normalizeUser(wang_raw) {
    var wang_user = wang_raw || {};
    var wang_preferences = wang_user.preferences || wang_user.wang_preferences || {};
    if (typeof wang_preferences === 'string') {
      try {
        wang_preferences = JSON.parse(wang_preferences);
      } catch (wang_err) {
        console.error('[wang-profile] 用户偏好解析失败', wang_err);
        wang_preferences = {};
      }
    }
    return {
      id: wang_user.id || wang_user.wang_id || 0,
      username: wang_user.username || wang_user.wang_username || '',
      nickname:
        wang_user.nickname ||
        wang_user.wang_nickname ||
        wang_user.username ||
        wang_user.wang_username ||
        '旅行者',
      role: wang_user.role || wang_user.wang_role || 'user',
      avatar: wang_user.avatar || wang_user.wang_avatar || '',
      preferences: wang_preferences && typeof wang_preferences === 'object' ? wang_preferences : {}
    };
  }

  function wang_renderUser(wang_user) {
    if (!wang_user) {
      wang_dom.guestCard.classList.remove('wang_hidden');
      wang_dom.profileCard.classList.add('wang_hidden');
      wang_dom.logout.classList.add('wang_hidden');
      // 行程视图（profile.html#trip）下即便是未登录也要展示行程区，给出登录引导；
      // 普通「我的」页面则保持隐藏，避免空白区块
      if (!wang_tripView) {
        wang_dom.tripSection.classList.add('wang_hidden');
      } else {
        wang_dom.tripSection.classList.remove('wang_hidden');
      }
      wang_dom.aiHint.textContent = '登录后即可使用 AI 行程规划，并把结果保存到云端。';
      wang_dom.prefStatus.textContent = '仅保存在本地';
      return;
    }

    wang_dom.guestCard.classList.add('wang_hidden');
    wang_dom.profileCard.classList.remove('wang_hidden');
    wang_dom.logout.classList.remove('wang_hidden');
    wang_dom.tripSection.classList.remove('wang_hidden');
    wang_dom.aiHint.textContent = 'AI 会基于行程篮景点与偏好生成时间轴行程。';
    wang_dom.prefStatus.textContent = '修改后自动同步云端';

    var wang_name = wang_user.nickname || wang_user.username || '旅行者';
    wang_dom.avatar.textContent = String(wang_name).charAt(0) || '旅';
    wang_dom.nickname.textContent = wang_name;
    wang_dom.username.textContent = wang_user.username ? '@' + wang_user.username : '@未知用户';

    var wang_isAdmin = wang_user.role === 'admin';
    wang_dom.role.textContent = wang_isAdmin ? '管理员' : '普通用户';
    wang_dom.role.classList.toggle('wang_role_badge_admin', wang_isAdmin);
  }

  function wang_refreshUserInfo() {
    if (!wang_app.wang_isLogin()) {
      return;
    }
    wang_app
      .wang_api('/api/user/info')
      .then(function (wang_res) {
        var wang_user = wang_normalizeUser(wang_res.data);
        wang_app.wang_setUser(wang_user);
        console.log('[wang-profile] 用户信息已刷新', wang_user);
        wang_renderUser(wang_user);

        var wang_serverPrefs = wang_user.preferences;
        if (
          wang_serverPrefs &&
          Object.keys(wang_serverPrefs).length &&
          !Object.keys(wang_getPreferences()).length
        ) {
          wang_writeJson(WANG_PREF_KEY, wang_serverPrefs);
          wang_renderPreferences();
        }
      })
      .catch(function (wang_err) {
        console.error('[wang-profile] 获取用户信息失败', wang_err);
      });
  }

  /* ==================== 4. 偏好标签 ==================== */

  function wang_getPreferences() {
    var wang_prefs = wang_readJson(WANG_PREF_KEY, {});
    if (!wang_prefs || typeof wang_prefs !== 'object' || Array.isArray(wang_prefs)) {
      return {};
    }
    var wang_clean = {};
    Object.keys(wang_prefs).forEach(function (wang_tag) {
      var wang_weight = Number(wang_prefs[wang_tag]);
      wang_clean[wang_tag] = isFinite(wang_weight) && wang_weight > 0 ? wang_weight : 3;
    });
    return wang_clean;
  }

  function wang_sendPreferences(wang_prefs) {
    wang_app
      .wang_api('/api/user/preferences', {
        method: 'PUT',
        body: { preferences: wang_prefs }
      })
      .then(function (wang_res) {
        console.log('[wang-profile] 偏好已同步到服务器', wang_res.data);
      })
      .catch(function (wang_err) {
        console.error('[wang-profile] 偏好同步失败', wang_err);
        wang_app.wang_toast('偏好已存本地，云端同步失败：' + wang_err.message, 'error');
      });
  }

  var wang_pushPreferences = wang_app.wang_debounce(wang_sendPreferences, 500);

  function wang_persistPreferences(wang_prefs) {
    wang_writeJson(WANG_PREF_KEY, wang_prefs);
    wang_updateProfileHint();
    if (wang_app.wang_isLogin()) {
      wang_pushPreferences(wang_prefs);
    }
  }

  function wang_addPreference(wang_tag) {
    var wang_prefs = wang_getPreferences();
    if (wang_prefs[wang_tag]) {
      return;
    }
    wang_prefs[wang_tag] = 3;
    console.log('[wang-profile] 添加偏好', wang_tag);
    wang_persistPreferences(wang_prefs);
    wang_renderPreferences();
    wang_app.wang_toast('已添加偏好：' + wang_tag, 'success');
  }

  function wang_removePreference(wang_tag) {
    var wang_prefs = wang_getPreferences();
    if (!wang_prefs[wang_tag]) {
      return;
    }
    delete wang_prefs[wang_tag];
    console.log('[wang-profile] 移除偏好', wang_tag);
    wang_persistPreferences(wang_prefs);
    wang_renderPreferences();
  }

  function wang_renderPreferences() {
    var wang_prefs = wang_getPreferences();
    var wang_tags = Object.keys(wang_prefs).sort(function (wang_a, wang_b) {
      return (wang_prefs[wang_b] || 0) - (wang_prefs[wang_a] || 0);
    });

    wang_dom.prefCloud.innerHTML = '';

    if (!wang_tags.length) {
      var wang_empty = wang_document.createElement('p');
      wang_empty.className = 'wang_empty_inline';
      wang_empty.textContent = '还没有偏好标签，点击下方标签即可添加。';
      wang_dom.prefCloud.appendChild(wang_empty);
    } else {
      wang_tags.forEach(function (wang_tag) {
        var wang_chip = wang_document.createElement('span');
        wang_chip.className = 'wang_tag_chip';

        var wang_label = wang_document.createElement('span');
        wang_label.textContent = wang_tag;

        var wang_weight = wang_document.createElement('span');
        wang_weight.className = 'wang_tag_chip_weight';
        wang_weight.textContent = '权重 ' + wang_prefs[wang_tag];

        var wang_remove = wang_document.createElement('button');
        wang_remove.type = 'button';
        wang_remove.className = 'wang_tag_chip_remove';
        wang_remove.setAttribute('aria-label', '移除偏好 ' + wang_tag);
        wang_remove.textContent = '×';
        wang_remove.addEventListener('click', function () {
          wang_removePreference(wang_tag);
        });

        wang_chip.appendChild(wang_label);
        wang_chip.appendChild(wang_weight);
        wang_chip.appendChild(wang_remove);
        wang_dom.prefCloud.appendChild(wang_chip);
      });
    }

    wang_dom.prefPicker.innerHTML = '';
    var wang_hasOption = false;
    WANG_PREF_TAGS.forEach(function (wang_tag) {
      if (wang_prefs[wang_tag]) {
        return;
      }
      wang_hasOption = true;
      var wang_btn = wang_document.createElement('button');
      wang_btn.type = 'button';
      wang_btn.className = 'wang_tag_option wang_tag_option_small';
      wang_btn.textContent = '+ ' + wang_tag;
      wang_btn.addEventListener('click', function () {
        wang_addPreference(wang_tag);
      });
      wang_dom.prefPicker.appendChild(wang_btn);
    });

    if (!wang_hasOption) {
      var wang_done = wang_document.createElement('p');
      wang_done.className = 'wang_empty_inline';
      wang_done.textContent = '8 个偏好标签已全部添加。';
      wang_dom.prefPicker.appendChild(wang_done);
    }
  }

  /* ==================== 5. 行程篮 ==================== */

  function wang_getBasketRaw() {
    var wang_raw = wang_readJson(WANG_TRIP_KEY, []);
    return Array.isArray(wang_raw) ? wang_raw : [];
  }

  function wang_normalizeSpot(wang_raw) {
    if (!wang_raw) {
      return null;
    }
    var wang_name = wang_raw.name || wang_raw.wang_name || wang_raw.title || '';
    if (!wang_name) {
      return null;
    }
    var wang_tags = wang_raw.tags || wang_raw.wang_tags || [];
    if (typeof wang_tags === 'string') {
      try {
        wang_tags = JSON.parse(wang_tags);
      } catch (wang_err) {
        wang_tags = [];
      }
    }
    if (!Array.isArray(wang_tags)) {
      wang_tags = [];
    }
    return {
      id: wang_raw.id || wang_raw.wang_id || 0,
      name: String(wang_name),
      cover: wang_raw.cover || wang_raw.wang_cover_image || wang_raw.coverImage || '',
      tags: wang_tags
    };
  }

  function wang_getBasket() {
    return wang_getBasketRaw()
      .map(wang_normalizeSpot)
      .filter(function (wang_item) {
        return !!wang_item;
      });
  }

  function wang_removeBasketAt(wang_index) {
    var wang_raw = wang_getBasketRaw();
    if (wang_index < 0 || wang_index >= wang_raw.length) {
      return;
    }
    wang_raw.splice(wang_index, 1);
    wang_writeJson(WANG_TRIP_KEY, wang_raw);
    console.log('[wang-profile] 移除行程篮景点，剩余', wang_raw.length);
    wang_renderBasket();
    wang_updateProfileHint();
    wang_app.wang_toast('已从行程篮移除', 'success');
  }

  function wang_renderBasket() {
    var wang_pairs = [];
    wang_getBasketRaw().forEach(function (wang_raw, wang_index) {
      var wang_item = wang_normalizeSpot(wang_raw);
      if (wang_item) {
        wang_pairs.push({ index: wang_index, item: wang_item });
      }
    });

    wang_dom.basketList.innerHTML = '';

    if (!wang_pairs.length) {
      wang_dom.basketEmpty.classList.remove('wang_hidden');
      wang_dom.basketActions.classList.add('wang_hidden');
      wang_updateProfileHint();
      return;
    }

    wang_dom.basketEmpty.classList.add('wang_hidden');
    wang_dom.basketActions.classList.remove('wang_hidden');

    wang_pairs.forEach(function (wang_pair) {
      var wang_item = wang_pair.item;

      var wang_el = wang_document.createElement('div');
      wang_el.className = 'wang_basket_item';

      var wang_thumb = wang_document.createElement('div');
      wang_thumb.className = 'wang_basket_thumb';

      var wang_letter = wang_document.createElement('span');
      wang_letter.className = 'wang_basket_letter';
      wang_letter.textContent = wang_item.name.charAt(0);
      wang_thumb.appendChild(wang_letter);

      if (wang_item.cover) {
        var wang_img = wang_document.createElement('img');
        wang_img.src = wang_item.cover;
        wang_img.alt = wang_item.name;
        wang_img.loading = 'lazy';
        wang_img.addEventListener('error', function () {
          console.error('[wang-profile] 行程篮封面加载失败', wang_item.cover);
          wang_img.classList.add('wang_hidden');
        });
        wang_thumb.appendChild(wang_img);
      }

      var wang_info = wang_document.createElement('div');
      wang_info.className = 'wang_basket_info';

      var wang_name = wang_document.createElement('div');
      wang_name.className = 'wang_basket_name';
      wang_name.textContent = wang_item.name;
      wang_info.appendChild(wang_name);

      if (wang_item.tags.length) {
        var wang_tags = wang_document.createElement('div');
        wang_tags.className = 'wang_basket_tags';
        wang_item.tags.slice(0, 3).forEach(function (wang_tag) {
          var wang_tagEl = wang_document.createElement('span');
          wang_tagEl.className = 'wang_tag';
          wang_tagEl.textContent = String(wang_tag);
          wang_tags.appendChild(wang_tagEl);
        });
        wang_info.appendChild(wang_tags);
      }

      var wang_remove = wang_document.createElement('button');
      wang_remove.type = 'button';
      wang_remove.className = 'wang_icon_btn wang_icon_btn_danger';
      wang_remove.setAttribute('aria-label', '移除 ' + wang_item.name);
      wang_remove.innerHTML = wang_icon('trash');
      wang_remove.addEventListener('click', function () {
        wang_removeBasketAt(wang_pair.index);
      });

      wang_el.appendChild(wang_thumb);
      wang_el.appendChild(wang_info);
      wang_el.appendChild(wang_remove);
      wang_dom.basketList.appendChild(wang_el);
    });

    wang_updateProfileHint();
  }

  function wang_icon(wang_name) {
    if (wang_window.WangIcons && typeof wang_window.WangIcons.render === 'function') {
      return wang_window.WangIcons.render(wang_name);
    }
    return '';
  }

  function wang_updateProfileHint() {
    var wang_prefCount = Object.keys(wang_getPreferences()).length;
    var wang_spotCount = wang_getBasket().length;
    wang_dom.profileHint.textContent =
      '已选偏好 ' + wang_prefCount + ' 个 · 行程篮 ' + wang_spotCount + ' 个景点';
    wang_dom.aiCount.textContent = '已选 ' + wang_spotCount + ' 个景点';
  }

  /* ==================== 6. AI 行程规划 ==================== */

  function wang_getCheckedValue(wang_name) {
    var wang_el = wang_document.querySelector('input[name="' + wang_name + '"]:checked');
    return wang_el ? wang_el.value : '';
  }

  function wang_renderAiResult(wang_data) {
    var wang_items = Array.isArray(wang_data.items) ? wang_data.items : [];
    wang_aiResultData = {
      title: wang_data.title || '大连 AI 推荐行程',
      days: Number(wang_data.days) || parseInt(wang_getCheckedValue('wang_ai_days'), 10) || 1,
      items: wang_items,
      source: 'llm'
    };

    wang_dom.aiResultTitle.textContent = wang_aiResultData.title;
    wang_dom.aiTimeline.innerHTML = '';

    wang_items.forEach(function (wang_item, wang_index) {
      var wang_card = wang_document.createElement('article');
      wang_card.className = 'wang_timeline_item';

      var wang_head = wang_document.createElement('div');
      wang_head.className = 'wang_timeline_head';

      var wang_time = wang_document.createElement('span');
      wang_time.className = 'wang_timeline_time';
      wang_time.textContent = wang_item.time || '时段待定';
      wang_head.appendChild(wang_time);

      var wang_spot = wang_document.createElement('span');
      wang_spot.className = 'wang_timeline_spot';
      wang_spot.textContent = wang_item.spotName || '大连景点';
      wang_head.appendChild(wang_spot);

      if (wang_item.supplement) {
        var wang_badge = wang_document.createElement('span');
        wang_badge.className = 'wang_supplement_badge';
        wang_badge.textContent = '推荐补充';
        wang_head.appendChild(wang_badge);
      }

      wang_card.appendChild(wang_head);

      var wang_activity = wang_document.createElement('p');
      wang_activity.className = 'wang_timeline_activity';
      wang_activity.textContent = wang_item.activity || '自由活动，感受大连的海风与街景。';
      wang_card.appendChild(wang_activity);

      if (wang_item.tip) {
        var wang_tip = wang_document.createElement('p');
        wang_tip.className = 'wang_timeline_tip';
        wang_tip.innerHTML = wang_icon('location');
        var wang_tipText = wang_document.createElement('span');
        wang_tipText.textContent = wang_item.tip;
        wang_tip.appendChild(wang_tipText);
        wang_card.appendChild(wang_tip);
      }

      wang_dom.aiTimeline.appendChild(wang_card);

      wang_window.setTimeout(function () {
        wang_card.classList.add('wang_timeline_item_show');
      }, 60 * wang_index + 30);
    });

    wang_dom.aiResult.classList.remove('wang_hidden');
    try {
      wang_dom.aiResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (wang_err) {
      wang_dom.aiResult.scrollIntoView();
    }
  }

  function wang_requestAiTrip() {
    if (!wang_app.wang_isLogin()) {
      console.error('[wang-profile] AI 规划需要登录');
      wang_app.wang_requireLogin('profile.html');
      return;
    }

    var wang_spots = wang_getBasket().map(function (wang_item) {
      return { name: wang_item.name, tags: wang_item.tags };
    });

    if (!wang_spots.length) {
      wang_app.wang_toast('请先在行程篮中添加景点', 'error');
      return;
    }

    var wang_days = parseInt(wang_getCheckedValue('wang_ai_days'), 10) || 1;
    var wang_pace = wang_getCheckedValue('wang_ai_pace') || '轻松';
    var wang_preferences = wang_getPreferences();

    wang_dom.aiSubmit.disabled = true;
    wang_dom.aiSubmitText.textContent = 'AI 规划中…';

    wang_app
      .wang_api('/api/ai/trip', {
        method: 'POST',
        body: {
          spots: wang_spots,
          preferences: wang_preferences,
          days: wang_days,
          pace: wang_pace
        }
      })
      .then(function (wang_res) {
        console.log('[wang-profile] AI 行程生成成功', wang_res.data);
        wang_renderAiResult(wang_res.data || {});
        wang_app.wang_toast('行程已生成', 'success');
      })
      .catch(function (wang_err) {
        console.error('[wang-profile] AI 行程生成失败', wang_err);
        wang_app.wang_toast(wang_err.message || 'AI 行程生成失败', 'error');
      })
      .then(function () {
        wang_dom.aiSubmit.disabled = false;
        wang_dom.aiSubmitText.textContent = 'AI 帮我规划';
      });
  }

  function wang_saveAiTrip() {
    if (!wang_aiResultData || !wang_aiResultData.items.length) {
      wang_app.wang_toast('请先生成一条行程', 'error');
      return;
    }
    if (!wang_app.wang_isLogin()) {
      wang_app.wang_requireLogin('profile.html');
      return;
    }

    wang_dom.aiSave.disabled = true;
    wang_dom.aiSave.textContent = '保存中…';

    wang_app
      .wang_api('/api/trip/save', {
        method: 'POST',
        body: {
          title: wang_aiResultData.title,
          days: wang_aiResultData.days,
          items: wang_aiResultData.items,
          source: 'llm'
        }
      })
      .then(function (wang_res) {
        console.log('[wang-profile] 行程保存成功', wang_res.data);
        wang_app.wang_toast('行程保存成功', 'success');
        wang_loadTrips();
      })
      .catch(function (wang_err) {
        console.error('[wang-profile] 行程保存失败', wang_err);
        wang_app.wang_toast(wang_err.message || '行程保存失败', 'error');
      })
      .then(function () {
        wang_dom.aiSave.disabled = false;
        wang_dom.aiSave.textContent = '保存行程';
      });
  }

  /* ==================== 7. 已保存行程 ==================== */

  function wang_formatDate(wang_value) {
    if (!wang_value) {
      return '时间未知';
    }
    var wang_date = new Date(wang_value);
    if (isNaN(wang_date.getTime())) {
      return String(wang_value).slice(0, 10);
    }
    var wang_pad = function (wang_n) {
      return wang_n < 10 ? '0' + wang_n : String(wang_n);
    };
    return (
      wang_date.getFullYear() +
      '-' +
      wang_pad(wang_date.getMonth() + 1) +
      '-' +
      wang_pad(wang_date.getDate())
    );
  }

  function wang_renderTrips(wang_list) {
    wang_dom.tripList.innerHTML = '';

    if (!wang_list.length) {
      wang_dom.tripEmptyText.textContent = '还没有保存的行程，先用 AI 规划一条吧';
      wang_dom.tripEmpty.classList.remove('wang_hidden');
      return;
    }

    wang_dom.tripEmpty.classList.add('wang_hidden');

    wang_list.forEach(function (wang_trip) {
      var wang_tripId = wang_trip.wang_id || wang_trip.id;
      var wang_title = wang_trip.wang_title || wang_trip.title || '未命名行程';
      var wang_days = wang_trip.wang_days || wang_trip.days || 1;
      var wang_items = wang_trip.wang_items || wang_trip.items || [];

      var wang_card = wang_document.createElement('article');
      wang_card.className = 'wang_trip_card';

      var wang_head = wang_document.createElement('div');
      wang_head.className = 'wang_trip_head';

      var wang_titleEl = wang_document.createElement('div');
      wang_titleEl.className = 'wang_trip_title';
      wang_titleEl.textContent = wang_title;
      wang_head.appendChild(wang_titleEl);

      if (wang_tripId) {
        var wang_delete = wang_document.createElement('button');
        wang_delete.type = 'button';
        wang_delete.className = 'wang_icon_btn wang_icon_btn_danger';
        wang_delete.setAttribute('aria-label', '删除行程 ' + wang_title);
        wang_delete.innerHTML = wang_icon('trash');
        wang_delete.addEventListener('click', function () {
          if (!wang_window.confirm('确定删除行程「' + wang_title + '」吗？')) {
            return;
          }
          wang_delete.disabled = true;
          wang_app
            .wang_api('/api/trip/' + wang_tripId, { method: 'DELETE' })
            .then(function (wang_res) {
              console.log('[wang-profile] 行程删除成功', wang_res.data);
              wang_app.wang_toast('行程已删除', 'success');
              wang_loadTrips();
            })
            .catch(function (wang_err) {
              console.error('[wang-profile] 行程删除失败', wang_err);
              wang_app.wang_toast(wang_err.message || '行程删除失败', 'error');
            })
            .then(function () {
              wang_delete.disabled = false;
            });
        });
        wang_head.appendChild(wang_delete);
      }

      wang_card.appendChild(wang_head);

      var wang_meta = wang_document.createElement('div');
      wang_meta.className = 'wang_trip_meta';

      var wang_daysEl = wang_document.createElement('span');
      wang_daysEl.innerHTML = wang_icon('calendar');
      var wang_daysText = wang_document.createElement('span');
      wang_daysText.textContent = wang_days + ' 天';
      wang_daysEl.appendChild(wang_daysText);
      wang_meta.appendChild(wang_daysEl);

      var wang_dateEl = wang_document.createElement('span');
      wang_dateEl.innerHTML = wang_icon('clock');
      var wang_dateText = wang_document.createElement('span');
      wang_dateText.textContent = wang_formatDate(wang_trip.wang_created_at || wang_trip.createdAt);
      wang_dateEl.appendChild(wang_dateText);
      wang_meta.appendChild(wang_dateEl);

      wang_card.appendChild(wang_meta);

      var wang_itemsBox = wang_document.createElement('div');
      wang_itemsBox.className = 'wang_trip_items wang_hidden';

      if (Array.isArray(wang_items)) {
        wang_items.forEach(function (wang_item) {
          var wang_row = wang_document.createElement('div');
          wang_row.className = 'wang_trip_item_row';

          var wang_time = wang_document.createElement('span');
          wang_time.className = 'wang_trip_item_time';
          wang_time.textContent = (wang_item && wang_item.time) || '—';

          var wang_text = wang_document.createElement('span');
          wang_text.className = 'wang_trip_item_text';
          var wang_spotName = (wang_item && wang_item.spotName) || '';
          var wang_activity = (wang_item && wang_item.activity) || '';
          wang_text.textContent = wang_spotName + (wang_activity ? '：' + wang_activity : '');

          wang_row.appendChild(wang_time);
          wang_row.appendChild(wang_text);
          wang_itemsBox.appendChild(wang_row);
        });
      }

      var wang_toggle = wang_document.createElement('button');
      wang_toggle.type = 'button';
      wang_toggle.className = 'wang_trip_toggle';
      wang_toggle.innerHTML = wang_icon('arrow');
      var wang_toggleText = wang_document.createElement('span');
      wang_toggleText.textContent = '展开行程';
      wang_toggle.appendChild(wang_toggleText);
      wang_toggle.addEventListener('click', function () {
        var wang_open = !wang_itemsBox.classList.contains('wang_hidden');
        wang_itemsBox.classList.toggle('wang_hidden', wang_open);
        wang_toggle.classList.toggle('wang_trip_toggle_open', !wang_open);
        wang_toggleText.textContent = wang_open ? '展开行程' : '收起行程';
      });

      wang_card.appendChild(wang_toggle);
      wang_card.appendChild(wang_itemsBox);
      wang_dom.tripList.appendChild(wang_card);
    });
  }

  function wang_loadTrips() {
    if (!wang_app.wang_isLogin()) {
      wang_dom.tripList.innerHTML = '';
      wang_dom.tripEmptyText.textContent = '登录后可查看已保存的行程。';
      wang_dom.tripEmpty.classList.remove('wang_hidden');
      return;
    }

    wang_dom.tripEmptyText.textContent = '正在加载行程…';
    wang_dom.tripEmpty.classList.remove('wang_hidden');

    wang_app
      .wang_api('/api/trip/list', { params: { page: 1, size: 20 } })
      .then(function (wang_res) {
        var wang_data = wang_res.data || {};
        var wang_list = Array.isArray(wang_data.list) ? wang_data.list : [];
        console.log('[wang-profile] 已保存行程', wang_data);
        wang_renderTrips(wang_list);
      })
      .catch(function (wang_err) {
        console.error('[wang-profile] 获取行程列表失败', wang_err);
        wang_dom.tripList.innerHTML = '';
        wang_dom.tripEmptyText.textContent = '行程加载失败：' + (wang_err.message || '未知错误');
        wang_dom.tripEmpty.classList.remove('wang_hidden');
      });
  }

  /* ==================== 8. 管理端入口 ==================== */

  function wang_setupAdminCard() {
    var wang_adminUrl = wang_window.location.origin + '/admin/index.html';
    wang_dom.adminUrl.textContent = wang_adminUrl;
    wang_dom.adminCard.setAttribute('href', wang_adminUrl);

    wang_dom.adminCard.addEventListener('click', function (wang_event) {
      var wang_user = wang_app.wang_getUser();
      var wang_isAdmin = !!wang_user && wang_user.role === 'admin';
      if (wang_isAdmin) {
        return;
      }
      wang_event.preventDefault();
      wang_app.wang_toast('需管理员账号登录', 'error');
      wang_window.setTimeout(function () {
        wang_window.location.href = wang_adminUrl;
      }, 700);
    });
  }

  /* ==================== 9. 事件绑定与初始化 ==================== */

  wang_dom.basketClear.addEventListener('click', function () {
    if (!wang_getBasketRaw().length) {
      return;
    }
    if (!wang_window.confirm('确定清空行程篮吗？')) {
      return;
    }
    wang_writeJson(WANG_TRIP_KEY, []);
    console.log('[wang-profile] 已清空行程篮');
    wang_renderBasket();
    wang_app.wang_toast('行程篮已清空', 'success');
  });

  wang_dom.aiSubmit.addEventListener('click', wang_requestAiTrip);
  wang_dom.aiSave.addEventListener('click', wang_saveAiTrip);

  wang_dom.aiReset.addEventListener('click', function () {
    wang_aiResultData = null;
    wang_dom.aiResult.classList.add('wang_hidden');
    wang_dom.aiTimeline.innerHTML = '';
    wang_dom.aiResultTitle.textContent = '';
  });

  wang_dom.tripRefresh.addEventListener('click', function () {
    wang_loadTrips();
  });

  wang_dom.logout.addEventListener('click', function () {
    if (!wang_window.confirm('确定退出登录吗？')) {
      return;
    }
    wang_app.wang_clearToken();
    wang_app.wang_clearUser();
    console.log('[wang-profile] 已退出登录');
    wang_app.wang_toast('已退出登录', 'success');
    wang_window.setTimeout(function () {
      wang_window.location.reload();
    }, 500);
  });

  function wang_isTripHash() {
    return wang_window.location.hash.replace(/^#/, '') === 'trip';
  }

  /* 根据 #trip 哈希切换「行程页面」视图：隐藏偏好/行程篮/AI 规划，
     仅展示已保存行程，标题改为「行程」，并高亮底部导航的行程项 */
  function wang_applyTripView(wang_on) {
    wang_tripView = wang_on;
    wang_document.body.classList.toggle('wang_trip_view', wang_on);

    var wang_title = wang_document.querySelector('.wang_header_title');
    if (wang_title) {
      wang_title.textContent = wang_on ? '行程' : '我的';
    }

    if (wang_on) {
      // 始终展示行程区并加载数据：未登录时 wang_loadTrips 会给出登录引导
      wang_dom.tripSection.classList.remove('wang_hidden');
      wang_loadTrips();
      wang_window.setTimeout(function () {
        try {
          wang_dom.tripSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (wang_err) {
          wang_dom.tripSection.scrollIntoView();
        }
      }, 60);
    } else {
      // 退出行程视图：按当前登录态恢复各区块显隐
      var wang_user = wang_app.wang_getUser();
      wang_renderUser(wang_app.wang_isLogin() ? wang_normalizeUser(wang_user || {}) : null);
    }

    wang_app.wang_initBottomNav(wang_on ? 'trip' : 'profile');
  }

  function wang_init() {
    var wang_user = wang_app.wang_getUser();
    var wang_isLogin = wang_app.wang_isLogin();

    wang_tripView = wang_isTripHash();
    wang_renderUser(wang_isLogin ? wang_normalizeUser(wang_user || {}) : null);

    if (wang_isLogin) {
      wang_refreshUserInfo();
      wang_loadTrips();
    }

    wang_renderPreferences();
    wang_renderBasket();
    wang_updateProfileHint();
    wang_setupAdminCard();

    wang_applyTripView(wang_tripView);
    wang_app.wang_initBackTop();

    // 同页内点击底部导航「行程/我的」切换哈希时无需刷新即可切换视图
    wang_window.addEventListener('hashchange', function () {
      wang_applyTripView(wang_isTripHash());
    });
  }

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_init);
  } else {
    wang_init();
  }
})(window, document);
