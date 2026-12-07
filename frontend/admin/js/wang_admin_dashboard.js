/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台仪表盘：核心统计卡片 + 分类饼图 + 近 7 天行程折线图。
 * 图表优先使用本地 ECharts（../js/echarts.min.js），
 * 若本地文件缺失则退化为纯 Canvas 绘制的柱状图 / 折线图。
 */

(function (wang_window, wang_document) {
  'use strict';

  if (!wang_window.WangAdmin || !WangAdmin.wang_init({ wang_file: 'index.html', wang_title: '仪表盘' })) {
    return;
  }

  var wang_stat_url = '/api/admin/stat/overview';
  var wang_chart_instances = [];
  var wang_chart_state = {
    wang_categories: [],
    wang_trip_labels: [],
    wang_trip_counts: []
  };
  var wang_canvas_mode = false;

  var wang_color_list = ['#1a7f9e', '#ff7a45', '#2f9e73', '#7c5cff', '#e59a12', '#d9534f'];

  /* ==================== 1. 数据加载 ==================== */

  function wang_setStatValue(wang_id, wang_value) {
    var wang_el = wang_document.getElementById(wang_id);
    if (wang_el) {
      wang_el.textContent = wang_value === undefined || wang_value === null ? '0' : String(wang_value);
    }
  }

  function wang_fillRecentDays(wang_recentTrips) {
    var wang_map = {};
    (wang_recentTrips || []).forEach(function (wang_item) {
      wang_map[wang_item.date] = Number(wang_item.count) || 0;
    });

    var wang_labels = [];
    var wang_counts = [];
    var wang_now = new Date();
    for (var wang_i = 6; wang_i >= 0; wang_i--) {
      var wang_day = new Date(wang_now.getTime() - wang_i * 24 * 60 * 60 * 1000);
      var wang_month = wang_day.getMonth() + 1;
      var wang_date = wang_day.getDate();
      var wang_key =
        (wang_month < 10 ? '0' + wang_month : String(wang_month)) + '-' +
        (wang_date < 10 ? '0' + wang_date : String(wang_date));
      wang_labels.push(wang_key);
      wang_counts.push(wang_map[wang_key] || 0);
    }
    return { wang_labels: wang_labels, wang_counts: wang_counts };
  }

  function wang_renderCategoryChart(wang_stats) {
    var wang_box = wang_document.getElementById('wang_admin_chart_category');
    if (!wang_box) {
      return;
    }

    if (wang_canvas_mode) {
      wang_drawCanvas(
        wang_box,
        wang_stats.map(function (wang_item) {
          return { wang_label: wang_item.name, wang_value: Number(wang_item.value) || 0 };
        })
      );
      return;
    }

    var wang_chart = wang_window.echarts.init(wang_box);
    wang_chart_instances.push(wang_chart);
    wang_chart.setOption({
      color: wang_color_list,
      tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
      legend: { bottom: 0, icon: 'circle', itemWidth: 9, itemHeight: 9, textStyle: { fontSize: 12 } },
      series: [
        {
          name: '景点数量',
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#ffffff', borderWidth: 2, borderRadius: 6 },
          label: { formatter: '{b}\n{c} 个', fontSize: 12, color: '#4c6570' },
          labelLine: { length: 10, length2: 8 },
          data: wang_stats.map(function (wang_item) {
            return { name: wang_item.name, value: Number(wang_item.value) || 0 };
          })
        }
      ]
    });
  }

  function wang_renderTripChart(wang_labels, wang_counts) {
    var wang_box = wang_document.getElementById('wang_admin_chart_trips');
    if (!wang_box) {
      return;
    }

    if (wang_canvas_mode) {
      wang_drawCanvas(
        wang_box,
        wang_labels.map(function (wang_label, wang_index) {
          return { wang_label: wang_label, wang_value: wang_counts[wang_index] || 0 };
        }),
        true
      );
      return;
    }

    var wang_chart = wang_window.echarts.init(wang_box);
    wang_chart_instances.push(wang_chart);
    wang_chart.setOption({
      color: ['#1a7f9e'],
      grid: { top: 26, right: 20, bottom: 34, left: 42 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: wang_labels,
        axisLine: { lineStyle: { color: '#dbe4e9' } },
        axisLabel: { color: '#6b8490', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#6b8490', fontSize: 11 },
        splitLine: { lineStyle: { color: '#eef3f6' } }
      },
      series: [
        {
          name: '行程数量',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          lineStyle: { width: 3 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(26,127,158,0.28)' },
                { offset: 1, color: 'rgba(26,127,158,0.02)' }
              ]
            }
          },
          data: wang_counts
        }
      ]
    });
  }

  function wang_loadOverview() {
    WangAdmin.wang_fetch(wang_stat_url)
      .then(function (wang_body) {
        var wang_data = wang_body.data || {};
        var wang_categories = wang_data.categoryStats || [];
        var wang_recent = wang_fillRecentDays(wang_data.recentTrips || []);

        wang_setStatValue('wang_admin_stat_attractions', wang_data.attractionCount);
        wang_setStatValue('wang_admin_stat_users', wang_data.userCount);
        wang_setStatValue('wang_admin_stat_trips', wang_data.tripCount);
        wang_setStatValue('wang_admin_stat_categories', wang_categories.length);

        wang_chart_state.wang_categories = wang_categories;
        wang_chart_state.wang_trip_labels = wang_recent.wang_labels;
        wang_chart_state.wang_trip_counts = wang_recent.wang_counts;

        wang_disposeCharts();
        wang_renderCategoryChart(wang_categories);
        wang_renderTripChart(wang_recent.wang_labels, wang_recent.wang_counts);
      })
      .catch(function (wang_err) {
        console.error('[wang-admin] 获取概览数据失败', wang_err);
        WangApp.wang_toast(wang_err.message || '数据加载失败', 'error');
      });
  }

  /* ==================== 2. Canvas 降级方案 ==================== */

  function wang_drawCanvas(wang_box, wang_items, wang_isLine) {
    wang_box.innerHTML = '';
    var wang_canvas = wang_document.createElement('canvas');
    wang_canvas.style.width = '100%';
    wang_canvas.style.height = '100%';
    wang_canvas.style.display = 'block';
    wang_box.appendChild(wang_canvas);

    var wang_width = wang_box.clientWidth || 400;
    var wang_height = wang_box.clientHeight || 300;
    var wang_ratio = wang_window.devicePixelRatio || 1;
    wang_canvas.width = wang_width * wang_ratio;
    wang_canvas.height = wang_height * wang_ratio;

    var wang_ctx = wang_canvas.getContext('2d');
    wang_ctx.scale(wang_ratio, wang_ratio);
    wang_ctx.clearRect(0, 0, wang_width, wang_height);

    var wang_padLeft = 44;
    var wang_padRight = 18;
    var wang_padTop = 20;
    var wang_padBottom = 36;
    var wang_plotWidth = wang_width - wang_padLeft - wang_padRight;
    var wang_plotHeight = wang_height - wang_padTop - wang_padBottom;

    var wang_values = wang_items.map(function (wang_item) {
      return wang_item.wang_value;
    });
    var wang_max = Math.max.apply(null, wang_values.concat([1]));
    var wang_ticks = 4;

    wang_ctx.font = '11px sans-serif';
    wang_ctx.strokeStyle = '#eef3f6';
    wang_ctx.fillStyle = '#6b8490';
    wang_ctx.textAlign = 'right';
    wang_ctx.textBaseline = 'middle';
    for (var wang_t = 0; wang_t <= wang_ticks; wang_t++) {
      var wang_y = wang_padTop + wang_plotHeight - (wang_plotHeight * wang_t) / wang_ticks;
      wang_ctx.beginPath();
      wang_ctx.moveTo(wang_padLeft, wang_y);
      wang_ctx.lineTo(wang_width - wang_padRight, wang_y);
      wang_ctx.stroke();
      wang_ctx.fillText(String(Math.round((wang_max * wang_t) / wang_ticks)), wang_padLeft - 8, wang_y);
    }

    if (wang_isLine) {
      var wang_step = wang_items.length > 1 ? wang_plotWidth / (wang_items.length - 1) : wang_plotWidth;
      var wang_points = wang_items.map(function (wang_item, wang_index) {
        return {
          wang_x: wang_padLeft + wang_step * wang_index,
          wang_y: wang_padTop + wang_plotHeight - (wang_item.wang_value / wang_max) * wang_plotHeight
        };
      });

      wang_ctx.beginPath();
      wang_ctx.moveTo(wang_points[0].wang_x, wang_padTop + wang_plotHeight);
      wang_points.forEach(function (wang_point) {
        wang_ctx.lineTo(wang_point.wang_x, wang_point.wang_y);
      });
      wang_ctx.lineTo(wang_points[wang_points.length - 1].wang_x, wang_padTop + wang_plotHeight);
      wang_ctx.closePath();
      wang_ctx.fillStyle = 'rgba(26,127,158,0.14)';
      wang_ctx.fill();

      wang_ctx.beginPath();
      wang_ctx.strokeStyle = '#1a7f9e';
      wang_ctx.lineWidth = 2.4;
      wang_points.forEach(function (wang_point, wang_index) {
        if (wang_index === 0) {
          wang_ctx.moveTo(wang_point.wang_x, wang_point.wang_y);
        } else {
          wang_ctx.lineTo(wang_point.wang_x, wang_point.wang_y);
        }
      });
      wang_ctx.stroke();

      wang_points.forEach(function (wang_point, wang_index) {
        wang_ctx.beginPath();
        wang_ctx.arc(wang_point.wang_x, wang_point.wang_y, 4, 0, Math.PI * 2);
        wang_ctx.fillStyle = '#ffffff';
        wang_ctx.fill();
        wang_ctx.strokeStyle = '#1a7f9e';
        wang_ctx.lineWidth = 2;
        wang_ctx.stroke();

        wang_ctx.fillStyle = '#6b8490';
        wang_ctx.textAlign = 'center';
        wang_ctx.textBaseline = 'top';
        wang_ctx.fillText(wang_items[wang_index].wang_label, wang_point.wang_x, wang_padTop + wang_plotHeight + 8);
      });
      return;
    }

    var wang_count = wang_items.length || 1;
    var wang_slot = wang_plotWidth / wang_count;
    var wang_barWidth = Math.min(46, wang_slot * 0.52);

    wang_items.forEach(function (wang_item, wang_index) {
      var wang_barHeight = (wang_item.wang_value / wang_max) * wang_plotHeight;
      var wang_x = wang_padLeft + wang_slot * wang_index + (wang_slot - wang_barWidth) / 2;
      var wang_y = wang_padTop + wang_plotHeight - wang_barHeight;

      wang_ctx.fillStyle = wang_color_list[wang_index % wang_color_list.length];
      wang_ctx.fillRect(wang_x, wang_y, wang_barWidth, wang_barHeight);

      wang_ctx.fillStyle = '#4c6570';
      wang_ctx.textAlign = 'center';
      wang_ctx.textBaseline = 'bottom';
      wang_ctx.fillText(String(wang_item.wang_value), wang_x + wang_barWidth / 2, wang_y - 4);

      wang_ctx.fillStyle = '#6b8490';
      wang_ctx.textBaseline = 'top';
      wang_ctx.fillText(wang_item.wang_label, wang_x + wang_barWidth / 2, wang_padTop + wang_plotHeight + 8);
    });
  }

  /* ==================== 3. 图表管理 ==================== */

  function wang_disposeCharts() {
    wang_chart_instances.forEach(function (wang_chart) {
      if (wang_chart && typeof wang_chart.dispose === 'function') {
        wang_chart.dispose();
      }
    });
    wang_chart_instances = [];
  }

  function wang_redraw() {
    wang_disposeCharts();
    var wang_categoryBox = wang_document.getElementById('wang_admin_chart_category');
    var wang_tripBox = wang_document.getElementById('wang_admin_chart_trips');
    if (wang_categoryBox) {
      wang_categoryBox.innerHTML = '';
    }
    if (wang_tripBox) {
      wang_tripBox.innerHTML = '';
    }
    wang_renderCategoryChart(wang_chart_state.wang_categories);
    wang_renderTripChart(wang_chart_state.wang_trip_labels, wang_chart_state.wang_trip_counts);
  }

  /* ==================== 4. 启动 ==================== */

  wang_canvas_mode = !(wang_window.echarts && typeof wang_window.echarts.init === 'function');
  if (wang_canvas_mode) {
    console.warn('[wang-admin] 未检测到本地 ECharts，已切换为 Canvas 图表');
    Array.prototype.forEach.call(
      wang_document.querySelectorAll('.wang_admin_chart_box'),
      function (wang_box) {
        wang_box.style.height = '300px';
      }
    );
  }

  var wang_refresh = wang_document.getElementById('wang_admin_refresh');
  if (wang_refresh) {
    wang_refresh.addEventListener('click', function () {
      wang_loadOverview();
      wang_window.WangApp.wang_toast('正在刷新数据');
    });
  }

  wang_window.addEventListener(
    'resize',
    WangApp.wang_debounce(function () {
      if (wang_canvas_mode) {
        wang_redraw();
      } else {
        wang_chart_instances.forEach(function (wang_chart) {
          wang_chart.resize();
        });
      }
    }, 260)
  );

  wang_loadOverview();
})(window, document);
