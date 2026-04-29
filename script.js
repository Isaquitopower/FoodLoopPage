// ── Cursor personalizado ──
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
const trails = [];
const glows = [];
const TRAIL_COUNT = 8;
const GLOW_COUNT = 6;

// Crear trail dots
for (let i = 0; i < TRAIL_COUNT; i++) {
  const t = document.createElement('div');
  t.className = 'trail-dot';
  t.style.opacity = (1 - i / TRAIL_COUNT) * 0.4;
  t.style.width = (4 - i * 0.3) + 'px';
  t.style.height = (4 - i * 0.3) + 'px';
  t.style.boxShadow = `0 0 ${8 - i * 0.8}px rgba(245, 124, 0, ${0.6 - i * 0.08}), 0 0 ${14 - i * 1.4}px rgba(245, 124, 0, ${0.3 - i * 0.05})`;
  document.body.appendChild(t);
  trails.push({ el: t, x: 0, y: 0 });
}

// Crear partículas de brillo dinámicas
for (let i = 0; i < GLOW_COUNT; i++) {
  const g = document.createElement('div');
  g.style.position = 'fixed';
  g.style.width = '3px';
  g.style.height = '3px';
  g.style.background = 'radial-gradient(circle, #FF9800, rgba(255, 152, 0, 0))';
  g.style.borderRadius = '50%';
  g.style.pointerEvents = 'none';
  g.style.zIndex = '9996';
  g.style.opacity = '0';
  document.body.appendChild(g);
  glows.push({ el: g, x: 0, y: 0, vx: 0, vy: 0, age: 0, lifetime: 0 });
}

let mx = 0, my = 0;
let lastMx = 0, lastMy = 0;
let trailPositions = Array(TRAIL_COUNT).fill({ x: 0, y: 0 });
let glowCounter = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  
  // Calcular velocidad del mouse
  const vx = mx - lastMx;
  const vy = my - lastMy;
  const speed = Math.sqrt(vx * vx + vy * vy);
  
  dot.style.left = mx + 'px';
  dot.style.top = my + 'px';
  ring.style.left = mx + 'px';
  ring.style.top = my + 'px';
  
  // Animar el dot con efecto pulsante basado en velocidad
  const scaleFactor = 1 + Math.min(speed * 0.01, 0.15);
  dot.style.transform = `translate(-50%, -50%) scale(${scaleFactor})`;
  
  // Aplicar animación pulsante si hay movimiento
  if (speed > 3) {
    dot.style.animation = 'cursor-pulse 0.6s ease-in-out';
  } else {
    dot.style.animation = 'none';
  }
  
  // Crear nuevas partículas de brillo si hay movimiento
  if (speed > 2 && glowCounter % 2 === 0) {
    const glow = glows[Math.floor(Math.random() * GLOW_COUNT)];
    if (glow.age <= 0) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 15 + 8;
      glow.x = mx + Math.cos(angle) * distance;
      glow.y = my + Math.sin(angle) * distance;
      glow.vx = (Math.random() - 0.5) * 1.5;
      glow.vy = (Math.random() - 0.5) * 1.5;
      glow.age = 0;
      glow.lifetime = 40 + Math.random() * 30;
    }
  }
  glowCounter++;
  
  lastMx = mx;
  lastMy = my;
});

// Interacciones con elementos
document.querySelectorAll('a, button, .service-card, .price-card, .problem-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    dot.style.width = '16px';
    dot.style.height = '16px';
    ring.style.width = '52px';
    ring.style.height = '52px';
    ring.style.borderColor = 'rgba(46,125,50,0.8)';
    ring.style.boxShadow = '0 0 20px rgba(46,125,50,0.6), 0 0 40px rgba(46,125,50,0.3)';
  });
  el.addEventListener('mouseleave', () => {
    dot.style.width = '10px';
    dot.style.height = '10px';
    ring.style.width = '36px';
    ring.style.height = '36px';
    ring.style.borderColor = 'rgba(245,124,0,0.5)';
    ring.style.boxShadow = '0 0 14px rgba(245,124,0,0.4), 0 0 28px rgba(245,124,0,0.2)';
  });
});

// Animar trail y partículas de brillo
(function animateTrail() {
  // Animar trails
  trailPositions = [{ x: mx, y: my }, ...trailPositions.slice(0, TRAIL_COUNT - 1)];
  trails.forEach((t, i) => {
    t.el.style.left = trailPositions[i].x + 'px';
    t.el.style.top = trailPositions[i].y + 'px';
  });
  
  // Animar partículas de brillo
  glows.forEach(g => {
    if (g.age < g.lifetime) {
      g.age++;
      g.x += g.vx;
      g.y += g.vy;
      g.vy += 0.1; // gravedad leve
      
      const progress = g.age / g.lifetime;
      const opacity = Math.cos(progress * Math.PI) * 0.6; // fade in/out suave
      
      g.el.style.left = g.x + 'px';
      g.el.style.top = g.y + 'px';
      g.el.style.opacity = Math.max(0, opacity);
      g.el.style.boxShadow = `0 0 ${8 * (1 - progress)}px rgba(255, 152, 0, ${0.8 * (1 - progress)})`;
    } else {
      g.el.style.opacity = '0';
      g.age = -1;
    }
  });
  
  requestAnimationFrame(animateTrail);
})();

// ── Partículas Canvas ──
const canvas = document.getElementById('particles');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['#2E7D32', '#4CAF50', '#F57C00', '#FF9800', '#81C784'];

  for (let i = 0; i < 70; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
      a: Math.random() * 0.5 + 0.15
    });
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = p.a;
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#2E7D32';
          ctx.globalAlpha = (1 - dist / 110) * 0.12;
          ctx.lineWidth = 0.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
}

// ── Scroll Reveal ──
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach(el => observer.observe(el));

// ── Smooth parallax on hero ──
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const hero = document.querySelector('.hero-content');
  if (hero && y < window.innerHeight) {
    hero.style.transform = `translateY(${y * 0.18}px)`;
    hero.style.opacity = 1 - y / (window.innerHeight * 0.7);
  }
  const bg = document.querySelector('.hero-bg');
  if (bg) bg.style.transform = `translateY(${y * 0.08}px)`;
});

// ── Form submit visual feedback ──
const submitBtn = document.querySelector('.btn-submit');
if (submitBtn) {
  submitBtn.addEventListener('click', () => {
    submitBtn.textContent = '✅ ¡Mensaje enviado!';
    submitBtn.style.background = 'var(--green)';
    submitBtn.style.boxShadow = '0 0 28px var(--green-glow)';
    setTimeout(() => {
      submitBtn.textContent = 'Enviar mensaje 🌱';
      submitBtn.style.background = 'var(--orange)';
      submitBtn.style.boxShadow = '0 0 28px var(--orange-glow)';
    }, 3000);
  });
}

// ── Navbar scroll state ──
const navEl = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navEl.style.background = 'rgba(6,10,6,0.92)';
  } else {
    navEl.style.background = 'rgba(10,15,10,0.7)';
  }
});

// ── Mobile Menu Toggle ──
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  // Cerrar menú al hacer clic en un enlace
  const menuLinks = mobileMenu.querySelectorAll('a');
  menuLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });

  // Cerrar menú al hacer scroll
  window.addEventListener('scroll', () => {
    menuToggle.classList.remove('active');
    mobileMenu.classList.remove('active');
  });
}
