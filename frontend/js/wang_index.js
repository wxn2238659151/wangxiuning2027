/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 *
 * 首页交互：Canvas 粒子动画 + 实时时钟 + API 检测
 */

(function () {
  'use strict';

  /* ==================== 1. Canvas 粒子背景 ==================== */
  const canvas = document.getElementById('wang_canvas_bg');
  const ctx = canvas.getContext('2d');
  let wang_particles = [];
  let wang_mouse = { x: null, y: null };

  function wangResizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function wangCreateParticles() {
    wang_particles = [];
    const count = Math.min(120, Math.floor((canvas.width * canvas.height) / 14000));
    for (let i = 0; i < count; i++) {
      wang_particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.5 + 0.5
      });
    }
  }

  function wangDrawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 粒子连线
    for (let i = 0; i < wang_particles.length; i++) {
      const p = wang_particles[i];
      p.x += p.vx;
      p.y += p.vy;

      // 边界反弹
      if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      // 鼠标吸引
      if (wang_mouse.x !== null) {
        const dx = wang_mouse.x - p.x;
        const dy = wang_mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          p.vx += (dx / dist) * 0.02;
          p.vy += (dy / dist) * 0.02;
        }
      }

      // 速度衰减
      p.vx *= 0.99;
      p.vy *= 0.99;

      // 画点
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(165, 180, 252, 0.7)';
      ctx.fill();
    }

    // 连线
    const maxDist = 130;
    for (let i = 0; i < wang_particles.length; i++) {
      for (let j = i + 1; j < wang_particles.length; j++) {
        const a = wang_particles[i], b = wang_particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.25;
          ctx.strokeStyle = `rgba(165, 180, 252, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(wangDrawParticles);
  }

  // 初始化 canvas
  wangResizeCanvas();
  wangCreateParticles();
  wangDrawParticles();

  window.addEventListener('resize', () => {
    wangResizeCanvas();
    wangCreateParticles();
  });
  window.addEventListener('mousemove', (e) => {
    wang_mouse.x = e.clientX;
    wang_mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    wang_mouse.x = null;
    wang_mouse.y = null;
  });

  /* ==================== 2. 实时时钟 ==================== */
  const datetimeEl = document.getElementById('wang_datetime');
  function wangTick() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    datetimeEl.textContent =
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
      `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  wangTick();
  setInterval(wangTick, 1000);

  /* ==================== 3. API 健康检测 ==================== */
  const statusText = document.getElementById('wang_status_text');
  fetch('/api/health')
    .then((r) => r.json())
    .then((data) => {
      console.log('[wang] 后端健康检测:', data);
      if (data && data.code === 0) {
        statusText.textContent = '后端服务运行中 ✅';
        statusText.style.color = '#4ade80';
      } else {
        throw new Error('code != 0');
      }
    })
    .catch((err) => {
      console.error('[wang] 后端不可用:', err);
      statusText.textContent = '后端未启动 ⚠️  (node backend/server.js)';
      statusText.style.color = '#f87171';
      // 去掉徽章的绿色脉动
      const badgeDot = document.querySelector('.wang_hero_badge_dot');
      if (badgeDot) { badgeDot.style.background = '#f87171'; badgeDot.style.animation = 'none'; }
    });

  /* ==================== 4. API 调试按钮 ==================== */
  window.wangTest = function (url) {
    const respEl = document.getElementById('wang_api_resp');
    respEl.textContent = '请求中...';
    console.log('[wang] 请求:', url);
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        console.log('[wang] 响应:', data);
        respEl.textContent = JSON.stringify(data, null, 2);
      })
      .catch((err) => {
        console.error('[wang] 请求失败:', err);
        respEl.textContent = '请求失败: ' + err.message + '\n(请确认后端已启动: node backend/server.js)';
      });
  };
})();
