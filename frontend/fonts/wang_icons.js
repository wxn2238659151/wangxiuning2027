/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 本地图标精灵（SVG symbol sprite）。
 * 全部图标内联注入，不发起任何外部文件请求。
 * 用法：
 *   1. 手动渲染：WangIcons.render('home', 'wang_nav_icon')
 *   2. 标签替换：<span data-wang-icon="home"></span>（mount 时自动替换）
 */

(function (wang_window, wang_document) {
  'use strict';

  var wang_shapes = {
    home:
      '<path d="M3.5 10.5 12 3.8l8.5 6.7"/>' +
      '<path d="M5.5 9.6V20h13V9.6"/>' +
      '<path d="M9.8 20v-5.2h4.4V20"/>',
    list:
      '<path d="M8.6 6h11.2"/>' +
      '<path d="M8.6 12h11.2"/>' +
      '<path d="M8.6 18h11.2"/>' +
      '<circle cx="4.4" cy="6" r="1.1"/>' +
      '<circle cx="4.4" cy="12" r="1.1"/>' +
      '<circle cx="4.4" cy="18" r="1.1"/>',
    search:
      '<circle cx="10.8" cy="10.8" r="6.3"/>' +
      '<path d="M15.5 15.5 20.5 20.5"/>',
    user:
      '<circle cx="12" cy="8" r="3.8"/>' +
      '<path d="M4.8 20.2c.6-3.6 3.6-5.6 7.2-5.6s6.6 2 7.2 5.6"/>',
    location:
      '<path d="M12 21s6.8-5.6 6.8-11a6.8 6.8 0 1 0-13.6 0C5.2 15.4 12 21 12 21z"/>' +
      '<circle cx="12" cy="10" r="2.6"/>',
    star:
      '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.7l5.8-.8z"/>',
    clock:
      '<circle cx="12" cy="12" r="8.2"/>' +
      '<path d="M12 7.2V12l3.3 2"/>',
    ticket:
      '<path d="M3.6 8.4a1.8 1.8 0 0 1 1.8-1.8h13.2a1.8 1.8 0 0 1 1.8 1.8v1.7a1.9 1.9 0 0 0 0 3.8v1.7a1.8 1.8 0 0 1-1.8 1.8H5.4a1.8 1.8 0 0 1-1.8-1.8v-1.7a1.9 1.9 0 0 0 0-3.8z"/>' +
      '<path d="M14.8 7.5v9" stroke-dasharray="2 2.2"/>',
    arrow:
      '<path d="M4.5 12h14"/>' +
      '<path d="M13.5 6.6 18.9 12l-5.4 5.4"/>',
    back:
      '<path d="M19.5 12h-14"/>' +
      '<path d="M10.5 6.6 5.1 12l5.4 5.4"/>',
    heart:
      '<path d="M12 20.2S4.2 15.6 4.2 9.9a4.1 4.1 0 0 1 7.3-2.6l.5.6.5-.6a4.1 4.1 0 0 1 7.3 2.6c0 5.7-7.8 10.3-7.8 10.3z"/>',
    calendar:
      '<rect x="3.8" y="5.6" width="16.4" height="14.6" rx="2.2"/>' +
      '<path d="M8 3.4v4.2"/>' +
      '<path d="M16 3.4v4.2"/>' +
      '<path d="M3.8 10h16.4"/>',
    logout:
      '<path d="M14 4.6H6.4a1.8 1.8 0 0 0-1.8 1.8v11.2a1.8 1.8 0 0 0 1.8 1.8H14"/>' +
      '<path d="M16.4 8.3 20.4 12l-4 3.7"/>' +
      '<path d="M9.8 12h10.4"/>',
    admin:
      '<path d="M12 3.6 19.4 7v5c0 4.3-3 7.3-7.4 8.4C7.6 19.3 4.6 16.3 4.6 12V7z"/>' +
      '<path d="M9.6 12.2l1.8 1.8 3.4-3.6"/>',
    plus:
      '<path d="M12 5v14"/>' +
      '<path d="M5 12h14"/>',
    trash:
      '<path d="M4.8 7.2h14.4"/>' +
      '<path d="M9.4 7.2V4.9h5.2v2.3"/>' +
      '<path d="M6.6 7.2l.9 12.1h9l.9-12.1"/>' +
      '<path d="M10.4 11v5"/>' +
      '<path d="M13.6 11v5"/>',
    edit:
      '<path d="M4.2 19.8h4l10.2-10.2a2.2 2.2 0 0 0-3.1-3.1L5.1 16.7z"/>' +
      '<path d="M13.9 7.7l3.1 3.1"/>'
  };

  var wang_sprite_id = 'wang_icon_sprite';

  /**
   * 渲染单个图标。
   * @param {string} wang_name 图标名，如 'home'
   * @param {string} [wang_class] 追加的 class
   * @returns {string} SVG 字符串
   */
  function wang_render(wang_name, wang_class) {
    var wang_extra = wang_class ? ' ' + wang_class : '';
    if (!wang_shapes[wang_name]) {
      console.warn('[wang] 未知图标', wang_name);
    }
    return (
      '<svg class="wang_icon' + wang_extra + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<use href="#wang-icon-' + wang_name + '"></use>' +
      '</svg>'
    );
  }

  function wang_buildSprite() {
    var wang_html =
      '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      Object.keys(wang_shapes)
        .map(function (wang_name) {
          return (
            '<symbol id="wang-icon-' + wang_name + '" viewBox="0 0 24 24" ' +
            'fill="none" stroke="currentColor" stroke-width="1.8" ' +
            'stroke-linecap="round" stroke-linejoin="round">' +
            wang_shapes[wang_name] +
            '</symbol>'
          );
        })
        .join('') +
      '</svg>';
    return wang_html;
  }

  /**
   * 把 sprite 注入 body，并把所有 [data-wang-icon] 占位替换为图标。
   */
  function wang_mount() {
    if (!wang_document.body) {
      return false;
    }

    if (!wang_document.getElementById(wang_sprite_id)) {
      var wang_holder = wang_document.createElement('div');
      wang_holder.id = wang_sprite_id;
      wang_holder.setAttribute('aria-hidden', 'true');
      wang_holder.style.cssText =
        'position:absolute;width:0;height:0;overflow:hidden;left:-9999px;';
      wang_holder.innerHTML = wang_buildSprite();
      wang_document.body.insertBefore(wang_holder, wang_document.body.firstChild);
    }

    var wang_nodes = wang_document.querySelectorAll('[data-wang-icon]');
    Array.prototype.forEach.call(wang_nodes, function (wang_node) {
      var wang_name = wang_node.getAttribute('data-wang-icon');
      var wang_cls = wang_node.getAttribute('data-wang-icon-class') || '';
      wang_node.innerHTML = wang_render(wang_name, wang_cls);
      wang_node.removeAttribute('data-wang-icon');
    });

    return true;
  }

  wang_window.WangIcons = {
    render: wang_render,
    mount: wang_mount,
    names: Object.keys(wang_shapes)
  };

  if (wang_document.readyState === 'loading') {
    wang_document.addEventListener('DOMContentLoaded', wang_mount);
  } else {
    wang_mount();
  }
})(window, document);
