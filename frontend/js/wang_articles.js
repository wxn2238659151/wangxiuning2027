/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：Kimi-K3.1-Pro
 *
 * 图文列表：请求后端接口、渲染图文卡片和原始 JSON 数据
 */

(function () {
  'use strict';

  const wang_gridEl = document.getElementById('wang_article_grid');
  const wang_totalEl = document.getElementById('wang_total');
  const wang_statusEl = document.getElementById('wang_status');
  const wang_statusTextEl = document.getElementById('wang_status_text');
  const wang_jsonEl = document.getElementById('wang_json_data');
  const wang_apiLinkEl = document.getElementById('wang_api_link');
  const wang_refreshBtn = document.getElementById('wang_refresh_btn');
  const wang_apiPath = '/api/articles';
  const wang_apiUrl = window.location.origin + wang_apiPath;

  wang_apiLinkEl.href = wang_apiUrl;
  wang_apiLinkEl.textContent = wang_apiUrl;

  function wangCreateElement(wang_tag, wang_className, wang_text) {
    const wang_element = document.createElement(wang_tag);
    if (wang_className) wang_element.className = wang_className;
    if (wang_text !== undefined) wang_element.textContent = wang_text;
    return wang_element;
  }

  function wangSetStatus(wang_type, wang_message) {
    wang_statusEl.className = 'wang_status wang_status_' + wang_type;
    wang_statusTextEl.textContent = wang_message;
  }

  function wangShowMessage(wang_message, wang_isError) {
    wang_gridEl.innerHTML = '';
    const wang_className = wang_isError ? 'wang_message wang_message_error' : 'wang_message';
    wang_gridEl.appendChild(wangCreateElement('div', wang_className, wang_message));
  }

  function wangRenderArticles(wang_list) {
    wang_gridEl.innerHTML = '';
    if (!wang_list.length) {
      wangShowMessage('暂无图文数据', false);
      return;
    }

    wang_list.forEach((wang_item) => {
      const wang_card = wangCreateElement('article', 'wang_article_card');
      const wang_imageWrap = wangCreateElement('div', 'wang_image_wrap');
      const wang_image = wangCreateElement('img', 'wang_article_image');
      wang_image.src = wang_item.wang_image_url;
      wang_image.alt = wang_item.wang_title;
      wang_image.loading = 'lazy';
      wang_image.addEventListener('error', function () {
        wang_image.remove();
        wang_imageWrap.appendChild(wangCreateElement('div', 'wang_image_unavailable', '图片暂时无法加载'));
      }, { once: true });
      wang_imageWrap.appendChild(wang_image);

      const wang_body = wangCreateElement('div', 'wang_article_body');
      const wang_meta = wangCreateElement('div', 'wang_article_meta');
      wang_meta.appendChild(wangCreateElement('span', 'wang_category', wang_item.wang_category));
      wang_meta.appendChild(wangCreateElement('time', 'wang_date', wang_item.wang_published_at));

      const wang_title = wangCreateElement('h3', 'wang_article_title', wang_item.wang_title);
      const wang_summary = wangCreateElement('p', 'wang_article_summary', wang_item.wang_summary);
      const wang_footer = wangCreateElement('div', 'wang_article_footer');
      const wang_views = Number(wang_item.wang_views || 0).toLocaleString('zh-CN');
      wang_footer.appendChild(wangCreateElement('span', 'wang_author', wang_item.wang_author));
      wang_footer.appendChild(wangCreateElement('span', 'wang_views', wang_views + ' 次浏览'));

      wang_body.appendChild(wang_meta);
      wang_body.appendChild(wang_title);
      wang_body.appendChild(wang_summary);
      wang_body.appendChild(wang_footer);
      wang_card.appendChild(wang_imageWrap);
      wang_card.appendChild(wang_body);
      wang_gridEl.appendChild(wang_card);
    });
  }

  async function wangLoadArticles() {
    wang_refreshBtn.disabled = true;
    wang_refreshBtn.textContent = '加载中...';
    wang_gridEl.setAttribute('aria-busy', 'true');
    wangSetStatus('loading', '正在请求 ' + wang_apiPath);
    wangShowMessage('正在加载图文数据...', false);
    wang_jsonEl.textContent = '正在请求后端接口...';

    try {
      const wang_response = await fetch(wang_apiPath, { headers: { Accept: 'application/json' } });
      const wang_result = await wang_response.json();
      console.log('[wang] 后端接口地址:', wang_apiUrl);
      console.log('[wang] 图文列表返回数据:', wang_result);
      wang_jsonEl.textContent = JSON.stringify(wang_result, null, 2);

      if (!wang_response.ok || wang_result.code !== 0) {
        throw new Error(wang_result.msg || '接口请求失败');
      }

      const wang_data = wang_result.data || { list: [], total: 0 };
      const wang_list = Array.isArray(wang_data.list) ? wang_data.list : [];
      wangRenderArticles(wang_list);
      wang_totalEl.textContent = '共 ' + wang_data.total + ' 项成果';
      wangSetStatus('success', '数据加载成功，共 ' + wang_data.total + ' 条记录');
    } catch (wang_error) {
      console.error('[wang] 图文列表加载失败:', wang_error);
      wangShowMessage('数据加载失败：' + wang_error.message, true);
      wang_totalEl.textContent = '加载失败';
      wangSetStatus('error', '接口请求失败：' + wang_error.message);
      wang_jsonEl.textContent = JSON.stringify({ code: 1, msg: wang_error.message, data: null }, null, 2);
    } finally {
      wang_gridEl.setAttribute('aria-busy', 'false');
      wang_refreshBtn.disabled = false;
      wang_refreshBtn.textContent = '刷新数据';
    }
  }

  wang_refreshBtn.addEventListener('click', wangLoadArticles);
  wangLoadArticles();
})();
