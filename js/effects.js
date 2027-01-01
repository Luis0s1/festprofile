window.FEST_EFFECTS = (function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let particles = [];
  let activeEffect = 'none';
  let resizeBound = false;

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.getElementById('fx-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }
    ctx = canvas.getContext('2d');
    if (!resizeBound) {
      window.addEventListener('resize', resizeCanvas);
      resizeBound = true;
    }
    resizeCanvas();
    return canvas;
  }

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnParticle(effect, initial) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = Math.random() * w;
    const y = initial ? Math.random() * h : (effect === 'lanterns' ? h + 25 : -25);

    switch (effect) {
      case 'snow':
        return { x, y, r: 2 + Math.random() * 4, vx: (Math.random() - 0.5) * 0.6, vy: 0.7 + Math.random() * 1.4, wobble: Math.random() * Math.PI * 2, alpha: 0.45 + Math.random() * 0.5, color: '#FFF9F4' };
      case 'confetti': {
        const colors = ['#D68065', '#E2B072', '#7E8E68', '#C95A4E', '#FAF2EB', '#8A9CC4'];
        return { x, y, w: 6 + Math.random() * 5, h: 4 + Math.random() * 4, vx: (Math.random() - 0.5) * 1.4, vy: 1.5 + Math.random() * 2.2, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.14, alpha: 0.85, color: colors[Math.floor(Math.random() * colors.length)] };
      }
      case 'hearts': {
        const colors = ['#C95A4E', '#DF8573', '#E8A598', '#B8644B'];
        return { x, y, r: 6 + Math.random() * 7, vx: (Math.random() - 0.5) * 0.7, vy: 0.9 + Math.random() * 1.1, wobble: Math.random() * Math.PI * 2, alpha: 0.68, color: colors[Math.floor(Math.random() * colors.length)] };
      }
      case 'petals': {
        const colors = ['#F3C9BE', '#EBB19E', '#F8DFD6', '#E59B84'];
        return { x, y, r: 5 + Math.random() * 5, vx: 0.4 + Math.random() * 0.9, vy: 0.8 + Math.random() * 1.2, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.05, alpha: 0.72, color: colors[Math.floor(Math.random() * colors.length)] };
      }
      case 'lanterns': {
        const colors = ['#E69E5A', '#DF7A52', '#F2C17A', '#C95A4E'];
        return { x, y, r: 8 + Math.random() * 7, vx: (Math.random() - 0.5) * 0.45, vy: -(0.6 + Math.random() * 0.9), wobble: Math.random() * Math.PI * 2, alpha: 0.82, color: colors[Math.floor(Math.random() * colors.length)] };
      }
      case 'bats': {
        const colors = ['#3D2B24', '#6E4A36', '#B8644B', '#D49A59'];
        return { x, y, r: 6 + Math.random() * 6, vx: (Math.random() - 0.5) * 1.6, vy: 0.9 + Math.random() * 1.4, wobble: Math.random() * Math.PI * 2, alpha: 0.75, color: colors[Math.floor(Math.random() * colors.length)] };
      }
      case 'sparkles':
      default: {
        const colors = ['#F6D5A1', '#FFF9F4', '#E2B072', '#DF9982'];
        return { x: Math.random() * w, y: Math.random() * h, r: 3 + Math.random() * 5, phase: Math.random() * Math.PI * 2, speed: 0.02 + Math.random() * 0.04, alpha: 0.8, color: colors[Math.floor(Math.random() * colors.length)] };
      }
    }
  }

  function drawHeart(c, x, y, size) {
    c.beginPath();
    c.moveTo(x, y + size * 0.35);
    c.bezierCurveTo(x - size, y - size * 0.4, x - size * 0.5, y - size, x, y - size * 0.3);
    c.bezierCurveTo(x + size * 0.5, y - size, x + size, y - size * 0.4, x, y + size * 0.35);
    c.fill();
  }

  function drawStar(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.3, y - r * 0.3);
    c.lineTo(x + r, y);
    c.lineTo(x + r * 0.3, y + r * 0.3);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.3, y + r * 0.3);
    c.lineTo(x - r, y);
    c.lineTo(x - r * 0.3, y - r * 0.3);
    c.closePath();
    c.fill();
  }

  function drawLantern(c, x, y, r, color) {
    c.save();
    c.shadowColor = '#F4C983';
    c.shadowBlur = 12;
    c.fillStyle = color;
    c.beginPath();
    if (c.roundRect) {
      c.roundRect(x - r * 0.72, y - r, r * 1.44, r * 1.85, r * 0.45);
    } else {
      c.rect(x - r * 0.72, y - r, r * 1.44, r * 1.85);
    }
    c.fill();
    c.fillStyle = '#FFF3D6';
    c.globalAlpha *= 0.85;
    c.beginPath();
    c.arc(x, y + r * 0.1, r * 0.32, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawBatOrLeaf(c, x, y, r, color, idx) {
    c.fillStyle = color;
    if (idx % 3 === 0) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x - r * 0.8, y - r * 0.8, x - r * 1.5, y + r * 0.2);
      c.quadraticCurveTo(x - r * 0.7, y + r * 0.1, x, y + r * 0.5);
      c.quadraticCurveTo(x + r * 0.7, y + r * 0.1, x + r * 1.5, y + r * 0.2);
      c.quadraticCurveTo(x + r * 0.8, y - r * 0.8, x, y);
      c.fill();
    } else {
      c.save();
      c.translate(x, y);
      c.rotate(r * 0.2 + Math.sin(y * 0.02));
      c.beginPath();
      c.ellipse(0, 0, r * 0.9, r * 0.5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;

    particles.forEach((p, idx) => {
      ctx.save();
      if (activeEffect === 'snow') {
        p.wobble += 0.02;
        p.x += p.vx + Math.sin(p.wobble) * 0.45;
        p.y += p.vy;
        if (p.y > h + 15) particles[idx] = spawnParticle('snow', false);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeEffect === 'confetti') {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h + 20) particles[idx] = spawnParticle('confetti', false);
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (activeEffect === 'hearts') {
        p.wobble += 0.025;
        p.x += p.vx + Math.sin(p.wobble) * 0.45;
        p.y += p.vy;
        if (p.y > h + 25) particles[idx] = spawnParticle('hearts', false);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        drawHeart(ctx, p.x, p.y, p.r);
      } else if (activeEffect === 'petals') {
        p.x += p.vx + Math.sin(p.rot) * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h + 20 || p.x > w + 25) particles[idx] = spawnParticle('petals', false);
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.15, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeEffect === 'lanterns') {
        p.wobble += 0.015;
        p.x += p.vx + Math.sin(p.wobble) * 0.35;
        p.y += p.vy;
        if (p.y < -35) particles[idx] = spawnParticle('lanterns', false);
        ctx.globalAlpha = p.alpha;
        drawLantern(ctx, p.x, p.y, p.r, p.color);
      } else if (activeEffect === 'bats') {
        p.wobble += 0.03;
        p.x += p.vx + Math.sin(p.wobble) * 0.5;
        p.y += p.vy;
        if (p.y > h + 25) particles[idx] = spawnParticle('bats', false);
        ctx.globalAlpha = p.alpha;
        drawBatOrLeaf(ctx, p.x, p.y, p.r, p.color, idx);
      } else if (activeEffect === 'sparkles') {
        p.phase += p.speed;
        const pulse = (Math.sin(p.phase) + 1) / 2;
        ctx.globalAlpha = 0.15 + pulse * 0.72;
        ctx.fillStyle = p.color;
        drawStar(ctx, p.x, p.y, p.r * (0.6 + pulse * 0.5));
      }
      ctx.restore();
    });

    rafId = requestAnimationFrame(tick);
  }

  function start(effect) {
    stop();
    if (!effect || effect === 'none' || prefersReduced()) {
      activeEffect = 'none';
      return;
    }
    activeEffect = effect;
    ensureCanvas();
    const count = window.innerWidth < 640 ? 22 : (effect === 'lanterns' ? 18 : 34);
    particles = Array.from({ length: count }, () => spawnParticle(effect, true));
    canvas.style.display = 'block';
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    activeEffect = 'none';
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = 'none';
    }
  }

  function current() {
    return activeEffect;
  }

  const HATS_SVG = {
    none: '',
    santa: `
      <g>
        <path d="M 33 56 Q 36 28 60 32 Q 66 33 67 47 Z" fill="#C44536"/>
        <path d="M 34 55 Q 25 46 21 38" fill="none" stroke="#C44536" stroke-width="9" stroke-linecap="round"/>
        <rect x="30" y="47" width="38" height="10" rx="5" fill="#FFF9F4" transform="rotate(-11 49 52)"/>
        <circle cx="21" cy="36" r="6" fill="#FFF9F4"/>
      </g>
    `,
    party: `
      <g transform="rotate(-16 49 48)">
        <polygon points="36,52 50,17 64,52" fill="#D49A59"/>
        <path d="M 41 42 L 58 37 M 44 33 L 55 29" stroke="#FFF9F4" stroke-width="3" stroke-linecap="round"/>
        <circle cx="50" cy="16" r="5" fill="#C44536"/>
      </g>
    `,
    bunny: `
      <g>
        <ellipse cx="44" cy="37" rx="7.5" ry="18" fill="#FFF9F4" transform="rotate(-16 44 37)"/>
        <ellipse cx="44" cy="39" rx="3.8" ry="11" fill="#EBA695" transform="rotate(-16 44 39)"/>
        <ellipse cx="64" cy="34" rx="7" ry="16" fill="#FFF9F4" transform="rotate(10 64 34)"/>
        <ellipse cx="64" cy="36" rx="3.4" ry="10" fill="#EBA695" transform="rotate(10 64 36)"/>
      </g>
    `,
    crown: `
      <g transform="rotate(-8 54 44)">
        <path d="M 38 51 L 36 31 L 47 40 L 54 27 L 61 40 L 70 32 L 68 51 Z" fill="#E8B866" stroke="#B9822D" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="54" cy="27" r="2.8" fill="#C44536"/>
      </g>
    `,
    straw: `
      <g transform="rotate(-12 50 48)">
        <ellipse cx="50" cy="49" rx="28" ry="8" fill="#E9C46A" stroke="#C59D42" stroke-width="2"/>
        <path d="M 33 48 Q 35 28 50 28 Q 65 28 67 48 Z" fill="#E9C46A" stroke="#C59D42" stroke-width="2"/>
        <path d="M 34 44 Q 50 49 66 44" fill="none" stroke="#C44536" stroke-width="4" stroke-linecap="round"/>
      </g>
    `,
    witch: `
      <g transform="rotate(-14 49 48)">
        <ellipse cx="49" cy="51" rx="26" ry="7" fill="#32211C"/>
        <path d="M 34 50 L 49 18 L 63 50 Z" fill="#32211C"/>
        <path d="M 37 44 Q 49 48 61 44" fill="none" stroke="#D49A59" stroke-width="3.6"/>
      </g>
    `,
    heart: `
      <g fill="#C95A4E">
        <path d="M 38 40 C 31 32 35 24 41 29 C 47 24 51 32 38 40 Z"/>
        <path d="M 59 32 C 55 27 57 22 61 25 C 65 22 67 27 59 32 Z" fill="#E59B84"/>
      </g>
    `,
    carnival: `
      <g>
        <path d="M 48 48 Q 28 32 30 18 Q 42 28 50 46 Z" fill="#C95A4E"/>
        <path d="M 52 48 Q 46 26 52 15 Q 60 28 56 47 Z" fill="#E8B866"/>
        <path d="M 56 48 Q 62 30 68 20 Q 67 36 58 49 Z" fill="#7E8E68"/>
        <rect x="38" y="45" width="28" height="7" rx="3.5" fill="#D49A59" transform="rotate(-10 52 48)"/>
      </g>
    `
  };

  function applyLogoHat(hatId) {
    const key = HATS_SVG[hatId] !== undefined ? hatId : 'none';
    document.querySelectorAll('.adaptive-logo-slot').forEach((slot) => {
      slot.innerHTML = HATS_SVG[key] || '';
    });
  }

  return { start, stop, current, applyLogoHat, HATS_SVG };
})();
