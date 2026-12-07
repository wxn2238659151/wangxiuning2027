/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻列表页脚本
 */

// ==================== 状态变量 ====================
const wang_state = {
  page: 1,
  pageSize: 6,
  category: '',
  keyword: '',
  total: 0,
  categories: []
};

// ==================== DOM 元素 ====================
const wang_els = {
  loading: document.getElementById('news_loading'),
  empty: document.getElementById('news_empty'),
  list: document.getElementById('news_list'),
  totalCount: document.getElementById('news_total_count'),
  prevBtn: document.getElementById('news_prev_btn'),
  nextBtn: document.getElementById('news_next_btn'),
  pageInfo: document.getElementById('news_page_info'),
  searchInput: document.getElementById('news_search_input'),
  searchBtn: document.getElementById('news_search_btn'),
  resetBtn: document.getElementById('news_reset_btn'),
  categoryList: document.getElementById('news_category_list'),
  apiResponse: document.getElementById('news_api_response')
};

// ==================== 格式化工具 ====================
function wangFormatTime(timeStr) {
  if (!timeStr) return '';
  const d = new Date(timeStr);
  const now = new Date();
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 60) return mins + '分钟前';
  if (hours < 24) return hours + '小时前';
  if (days < 30) return days + '天前';
  return d.toLocaleDateString('zh-CN');
}

function wangFormatViews(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return n;
}

function wangEscapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ==================== 渲染新闻卡片 ====================
function wangRenderNewsCard(news) {
  const title = wangEscapeHtml(news.wang_title);
  const summary = wangEscapeHtml(news.wang_summary || '暂无摘要');
  const category = wangEscapeHtml(news.wang_category || '科技');
  const source = wangEscapeHtml(news.wang_source || '未知来源');
  const time = wangFormatTime(news.wang_publish_time);
  const views = wangFormatViews(news.wang_view_count || 0);
  const imageUrl = news.wang_image_url || '';
  const isTop = news.wang_is_top === 1;

  const card = document.createElement('div');
  card.className = 'news_card';
  card.innerHTML = `
    <div class="news_card_top">
      ${imageUrl ? `<img class="news_card_image" src="${imageUrl}" alt="${title}" loading="lazy" onerror="this.style.display='none'">` : ''}
      <span class="news_card_category">${category}</span>
      ${isTop ? '<span class="news_card_top_tag">🔥 置顶</span>' : ''}
    </div>
    <div class="news_card_body">
      <h3 class="news_card_title">${title}</h3>
      <p class="news_card_summary">${summary}</p>
      <div class="news_card_meta">
        <div class="news_card_meta_left">
          <span class="news_card_meta_item news_card_source">📰 ${source}</span>
          <span class="news_card_meta_item news_card_views">👁 ${views}</span>
        </div>
        <span class="news_card_time">🕐 ${time}</span>
      </div>
    </div>
  `;
  return card;
}

// ==================== 渲染分页 ====================
function wangRenderPagination() {
  const totalPages = Math.max(1, Math.ceil(wang_state.total / wang_state.pageSize));
  wang_els.pageInfo.textContent = `第 ${wang_state.page} / ${totalPages} 页`;
  wang_els.prevBtn.disabled = wang_state.page <= 1;
  wang_els.nextBtn.disabled = wang_state.page >= totalPages;
}

// ==================== 渲染分类按钮 ====================
function wangRenderCategories() {
  wang_els.categoryList.innerHTML = '';
  // 全部
  const allBtn = document.createElement('button');
  allBtn.className = 'news_category_btn' + (wang_state.category === '' ? ' news_category_active' : '');
  allBtn.textContent = '全部';
  allBtn.dataset.category = '';
  allBtn.onclick = () => {
    wang_state.category = '';
    wang_state.page = 1;
    wangLoadNews();
    wangRenderCategories();
  };
  wang_els.categoryList.appendChild(allBtn);

  // 其他分类
  wang_state.categories.forEach(cat => {
    if (!cat.category) return;
    const btn = document.createElement('button');
    btn.className = 'news_category_btn' + (wang_state.category === cat.category ? ' news_category_active' : '');
    btn.textContent = cat.category + `(${cat.count})`;
    btn.dataset.category = cat.category;
    btn.onclick = () => {
      wang_state.category = cat.category;
      wang_state.page = 1;
      wangLoadNews();
      wangRenderCategories();
    };
    wang_els.categoryList.appendChild(btn);
  });
}

// ==================== 加载新闻列表 ====================
async function wangLoadNews() {
  wang_els.loading.style.display = 'block';
  wang_els.empty.style.display = 'none';
  wang_els.list.innerHTML = '';
  wang_els.list.appendChild(wang_els.loading);

  try {
    const params = new URLSearchParams({
      page: wang_state.page,
      pageSize: wang_state.pageSize
    });
    if (wang_state.category) params.set('category', wang_state.category);
    if (wang_state.keyword) params.set('keyword', wang_state.keyword);

    const resp = await fetch('/api/news?' + params.toString());
    const data = await resp.json();
    console.log('[wang] 新闻列表响应:', data);

    if (data.code === 0 && data.data) {
      wang_state.total = data.data.pagination.total;
      wang_els.totalCount.textContent = wang_state.total;
      wang_els.loading.style.display = 'none';

      if (!data.data.list || data.data.list.length === 0) {
        wang_els.list.innerHTML = '';
        wang_els.empty.style.display = 'block';
      } else {
        data.data.list.forEach(news => {
          wang_els.list.appendChild(wangRenderNewsCard(news));
        });
      }
      wangRenderPagination();
    } else {
      throw new Error(data.msg || '加载失败');
    }
  } catch (err) {
    console.error('[wang] 加载新闻失败:', err);
    wang_els.loading.innerHTML = '<p style="color:#ff6b6b">❌ 加载失败: ' + err.message + '</p>';
  }
}

// ==================== 加载分类 ====================
async function wangLoadCategories() {
  try {
    const resp = await fetch('/api/news/categories');
    const data = await resp.json();
    console.log('[wang] 分类响应:', data);
    if (data.code === 0 && data.data) {
      wang_state.categories = data.data;
      wangRenderCategories();
    }
  } catch (err) {
    console.error('[wang] 加载分类失败:', err);
  }
}

// ==================== API 测试按钮 ====================
function wangBindApiTest() {
  document.querySelectorAll('.news_api_test_btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const api = btn.dataset.api;
      wang_els.apiResponse.textContent = '请求中...';
      try {
        const resp = await fetch(api);
        const data = await resp.json();
        wang_els.apiResponse.textContent = JSON.stringify(data, null, 2);
        console.log('[wang] API测试响应', api, data);
      } catch (err) {
        wang_els.apiResponse.textContent = '请求失败: ' + err.message;
        console.error('[wang] API测试失败', api, err);
      }
    });
  });
}

// ==================== 事件绑定 ====================
function wangBindEvents() {
  // 分页
  wang_els.prevBtn.addEventListener('click', () => {
    if (wang_state.page > 1) {
      wang_state.page--;
      wangLoadNews();
    }
  });
  wang_els.nextBtn.addEventListener('click', () => {
    const totalPages = Math.ceil(wang_state.total / wang_state.pageSize);
    if (wang_state.page < totalPages) {
      wang_state.page++;
      wangLoadNews();
    }
  });

  // 搜索
  wang_els.searchBtn.addEventListener('click', () => {
    wang_state.keyword = wang_els.searchInput.value.trim();
    wang_state.page = 1;
    wangLoadNews();
  });

  // 回车搜索
  wang_els.searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      wang_state.keyword = wang_els.searchInput.value.trim();
      wang_state.page = 1;
      wangLoadNews();
    }
  });

  // 重置
  wang_els.resetBtn.addEventListener('click', () => {
    wang_els.searchInput.value = '';
    wang_state.keyword = '';
    wang_state.category = '';
    wang_state.page = 1;
    wangLoadNews();
    wangLoadCategories();
  });
}

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
  console.log('[wang] 科技新闻页面加载');
  wangBindEvents();
  wangBindApiTest();
  wangLoadCategories();
  wangLoadNews();
});
