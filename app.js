/* ============================================================
   GREETING APP — app.js
   Three canvas animations:
     0 → Confetti shower
     1 → Party popper burst
     2 → Glowing radial burst
   Only ONE runs at a time; canvas is cleared before each start.
   ============================================================ */

(function () {
  'use strict';

  /* ── DOM elements ── */
  const nameInput      = document.getElementById('nameInput');
  const greetBtn       = document.getElementById('greetBtn');
  const greetingOutput = document.getElementById('greetingOutput');
  const canvas         = document.getElementById('animationCanvas');
  const ctx            = canvas.getContext('2d');

  /* ── Resize canvas to viewport ── */
  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  /* ── Animation state ── */
  let animFrameId   = null;   // current rAF id
  let particles     = [];     // particle pool

  /* ── Utility helpers ── */
  const rand   = (min, max) => Math.random() * (max - min) + min;
  const randInt= (min, max) => Math.floor(rand(min, max + 1));
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const CONFETTI_COLORS = [
    '#f59e0b','#ec4899','#a855f7','#3b82f6','#10b981',
    '#f43f5e','#6366f1','#facc15','#34d399','#fb923c'
  ];

  const POPPER_COLORS = [
    '#ff6b6b','#feca57','#48dbfb','#ff9ff3','#54a0ff',
    '#5f27cd','#00d2d3','#ff9f43','#10ac84','#ee5a24'
  ];

  const BURST_COLORS = [
    '#7c3aed','#a855f7','#ec4899','#f59e0b','#ef4444',
    '#06b6d4','#84cc16'
  ];

  /* ────────────────────────────────────────────────────────────
     STOP any running animation and clear canvas
  ──────────────────────────────────────────────────────────── */
  function stopAnimation() {
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    particles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ────────────────────────────────────────────────────────────
     ANIMATION 0 — Confetti Shower
     Pieces fall from the top with rotation and slight drift
  ──────────────────────────────────────────────────────────── */
  function startConfetti() {
    const TOTAL   = 180;
    const GRAVITY = 0.35;
    const WIND    = 0.05;

    for (let i = 0; i < TOTAL; i++) {
      particles.push({
        x:        rand(0, canvas.width),
        y:        rand(-canvas.height * 0.5, -10),
        vx:       rand(-2, 2),
        vy:       rand(2, 6),
        w:        rand(8, 18),
        h:        rand(4, 9),
        color:    choice(CONFETTI_COLORS),
        angle:    rand(0, Math.PI * 2),
        spin:     rand(-0.12, 0.12),
        opacity:  1,
        shape:    choice(['rect','circle','strip']),
        life:     1,
        decay:    rand(0.004, 0.009),
      });
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles = particles.filter(p => p.life > 0);

      particles.forEach(p => {
        p.vy   += GRAVITY;
        p.vx   += (Math.random() - 0.5) * WIND;
        p.x    += p.vx;
        p.y    += p.vy;
        p.angle+= p.spin;
        p.life -= p.decay;
        p.opacity = Math.max(0, p.life);

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.h, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 4, p.w, p.h / 2);
        }
        ctx.restore();
      });

      if (particles.length > 0) {
        animFrameId = requestAnimationFrame(loop);
      } else {
        stopAnimation();
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  /* ────────────────────────────────────────────────────────────
     ANIMATION 1 — Party Popper Burst
     Multiple poppers shoot star/streak bursts from random points
  ──────────────────────────────────────────────────────────── */
  function startPartyPopper() {
    const NUM_POPPERS = 5;
    const PER_POPPER  = 40;

    for (let p = 0; p < NUM_POPPERS; p++) {
      const ox = rand(canvas.width * 0.1, canvas.width  * 0.9);
      const oy = rand(canvas.height * 0.1, canvas.height * 0.8);

      for (let i = 0; i < PER_POPPER; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(4, 14);
        particles.push({
          x: ox, y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color:   choice(POPPER_COLORS),
          size:    rand(3, 8),
          life:    1,
          decay:   rand(0.012, 0.022),
          gravity: 0.28,
          shape:   choice(['star','circle','ring']),
          trail:   [],
          maxTrail: 6,
        });
      }
    }

    function drawStar(cx, cy, r, points = 5) {
      const step = Math.PI / points;
      ctx.beginPath();
      for (let i = 0; i < 2 * points + 1; i++) {
        const a = i * step - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.44;
        i === 0
          ? ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad)
          : ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles = particles.filter(p => p.life > 0);

      particles.forEach(p => {
        // Store trail
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();

        p.vy   += p.gravity;
        p.x    += p.vx;
        p.y    += p.vy;
        p.vx   *= 0.97;
        p.life -= p.decay;

        const alpha = Math.max(0, p.life);

        // Draw trail
        if (p.trail.length > 1) {
          for (let t = 1; t < p.trail.length; t++) {
            const ta = (t / p.trail.length) * alpha * 0.55;
            ctx.save();
            ctx.globalAlpha = ta;
            ctx.strokeStyle = p.color;
            ctx.lineWidth   = p.size * 0.4;
            ctx.beginPath();
            ctx.moveTo(p.trail[t-1].x, p.trail[t-1].y);
            ctx.lineTo(p.trail[t].x,   p.trail[t].y);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = p.color;

        if (p.shape === 'star') {
          drawStar(p.x, p.y, p.size);
        } else if (p.shape === 'ring') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth   = 2;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (particles.length > 0) {
        animFrameId = requestAnimationFrame(loop);
      } else {
        stopAnimation();
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  /* ────────────────────────────────────────────────────────────
     ANIMATION 2 — Glowing Radial Burst
     Expanding rings + glowing beams from canvas center
  ──────────────────────────────────────────────────────────── */
  function startGlowBurst() {
    const cx = canvas.width  / 2;
    const cy = canvas.height / 2;
    const NUM_BEAMS = 24;
    const NUM_RINGS = 5;

    // Beams
    for (let i = 0; i < NUM_BEAMS; i++) {
      const angle = (i / NUM_BEAMS) * Math.PI * 2;
      particles.push({
        type:  'beam',
        angle,
        len:   0,
        maxLen: rand(canvas.width * 0.3, canvas.width * 0.65),
        speed: rand(10, 20),
        color: choice(BURST_COLORS),
        width: rand(1.5, 4),
        life:  1,
        decay: rand(0.007, 0.013),
      });
    }

    // Rings
    for (let i = 0; i < NUM_RINGS; i++) {
      particles.push({
        type:    'ring',
        radius:  0,
        maxR:    rand(180, Math.min(canvas.width, canvas.height) * 0.55),
        speed:   rand(6, 14),
        color:   choice(BURST_COLORS),
        lineW:   rand(2, 6),
        life:    1,
        decay:   rand(0.008, 0.016),
        delay:   i * 4,
      });
    }

    // Sparkles
    for (let s = 0; s < 60; s++) {
      const angle = rand(0, Math.PI * 2);
      const dist  = rand(30, Math.min(canvas.width, canvas.height) * 0.45);
      particles.push({
        type:    'sparkle',
        x:       cx + Math.cos(angle) * dist,
        y:       cy + Math.sin(angle) * dist,
        size:    rand(2, 6),
        color:   choice(BURST_COLORS),
        life:    1,
        decay:   rand(0.015, 0.03),
        blinkRate: rand(0.05, 0.15),
        blink:   0,
      });
    }

    let tick = 0;

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tick++;

      particles = particles.filter(p => p.life > 0);

      particles.forEach(p => {
        if (p.type === 'beam') {
          p.len   = Math.min(p.len + p.speed, p.maxLen);
          p.life -= p.decay;
          const alpha = Math.max(0, p.life);

          const grad = ctx.createLinearGradient(cx, cy,
            cx + Math.cos(p.angle) * p.len,
            cy + Math.sin(p.angle) * p.len
          );
          grad.addColorStop(0, p.color + 'ff');
          grad.addColorStop(1, p.color + '00');

          ctx.save();
          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = grad;
          ctx.lineWidth   = p.width;
          ctx.shadowColor = p.color;
          ctx.shadowBlur  = 18;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(p.angle) * p.len, cy + Math.sin(p.angle) * p.len);
          ctx.stroke();
          ctx.restore();
        }
        else if (p.type === 'ring') {
          if (p.delay > 0) { p.delay--; return; }
          p.radius += p.speed;
          p.life   -= p.decay;
          const alpha = Math.max(0, p.life);

          ctx.save();
          ctx.globalAlpha = alpha * 0.75;
          ctx.strokeStyle = p.color;
          ctx.lineWidth   = p.lineW;
          ctx.shadowColor = p.color;
          ctx.shadowBlur  = 22;
          ctx.beginPath();
          ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        else if (p.type === 'sparkle') {
          p.blink += p.blinkRate;
          p.life  -= p.decay;
          const alpha = Math.max(0, p.life) * (0.5 + 0.5 * Math.sin(p.blink));

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle   = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur  = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      if (particles.length > 0) {
        animFrameId = requestAnimationFrame(loop);
      } else {
        stopAnimation();
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  /* ────────────────────────────────────────────────────────────
     Animation dispatcher
  ──────────────────────────────────────────────────────────── */
  const ANIMATIONS = [startConfetti, startPartyPopper, startGlowBurst];

  function triggerRandomAnimation() {
    stopAnimation();                          // clear previous
    const fn = ANIMATIONS[randInt(0, 2)];
    fn();
  }

  /* ────────────────────────────────────────────────────────────
     Greet button handler
  ──────────────────────────────────────────────────────────── */
  greetBtn.addEventListener('click', () => {
    const rawName = nameInput.value.trim();
    const name    = rawName.length > 0 ? rawName : 'Friend';

    /* Update greeting with re-trigger animation */
    greetingOutput.innerHTML = '';            // reset so animation re-fires
    const span = document.createElement('span');
    span.classList.add('greeting-text');
    span.textContent = `Hello ${name} 🎉`;
    greetingOutput.appendChild(span);

    /* Trigger one random animation */
    triggerRandomAnimation();

    /* Button micro-feedback */
    greetBtn.classList.add('pressed');
    setTimeout(() => greetBtn.classList.remove('pressed'), 200);
  });

  /* Allow Enter key to trigger greet */
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') greetBtn.click();
  });

})();
