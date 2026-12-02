/* ───────────────────────────────────────
   Preloader
─────────────────────────────────────── */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  setTimeout(() => {
    preloader.classList.add('hidden');
  }, 1500);
}

/* ───────────────────────────────────────
   Custom Cursor
─────────────────────────────────────── */
function initCursor() {
  const cursor = document.getElementById('cursor-glow');
  if (!cursor || window.matchMedia('(hover: none)').matches) return;

  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    curX += (mouseX - curX) * 0.14;
    curY += (mouseY - curY) * 0.14;
    cursor.style.left = curX + 'px';
    cursor.style.top  = curY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  const hoverTargets = 'a, button, .skill-card, .project-card, .contact-link, .overlay-btn';
  document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
  });
}

/* ───────────────────────────────────────
   Scroll Progress Bar
─────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ───────────────────────────────────────
   Particle Background
─────────────────────────────────────── */
class ParticleBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight / 2;
    this.time = 0;

    this.resize();
    this.init();
    this.animate();

    window.addEventListener('resize', () => { this.resize(); this.init(); });
    window.addEventListener('mousemove', e => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.particles = [];
    const count = Math.min(Math.floor((this.canvas.width * this.canvas.height) / 18000), 80);

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x:       Math.random() * this.canvas.width,
        y:       Math.random() * this.canvas.height,
        size:    Math.random() * 1.8 + 0.3,
        speedX:  (Math.random() - 0.5) * 0.4,
        speedY:  (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.5 + 0.15,
        color:   Math.random() > 0.6 ? '0, 245, 255' : '168, 85, 247',
        phase:   Math.random() * Math.PI * 2
      });
    }
  }

  animate() {
    this.time += 0.005;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach((p, i) => {
      p.x += p.speedX + Math.sin(this.time + p.phase) * 0.08;
      p.y += p.speedY + Math.cos(this.time + p.phase * 1.3) * 0.08;

      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;

      const dx = p.x - this.mouseX;
      const dy = p.y - this.mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const angle = Math.atan2(dy, dx);
        const force = (120 - dist) / 120 * 0.3;
        p.speedX += Math.cos(angle) * force;
        p.speedY += Math.sin(angle) * force;
      }

      const spd = Math.sqrt(p.speedX * p.speedX + p.speedY * p.speedY);
      if (spd > 1.5) {
        p.speedX = (p.speedX / spd) * 1.5;
        p.speedY = (p.speedY / spd) * 1.5;
      }

      const opacity = p.opacity * (0.75 + Math.sin(this.time * 2 + p.phase) * 0.25);

      this.ctx.fillStyle = 'rgba(' + p.color + ', ' + opacity + ')';
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();

      for (let j = i + 1; j < this.particles.length; j++) {
        const q = this.particles[j];
        const dx2 = q.x - p.x;
        const dy2 = q.y - p.y;
        const d2  = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        if (d2 < 110) {
          const alpha = 0.12 * (1 - d2 / 110);
          this.ctx.strokeStyle = 'rgba(0, 245, 255, ' + alpha + ')';
          this.ctx.lineWidth = 0.5;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(q.x, q.y);
          this.ctx.stroke();
        }
      }
    });

    requestAnimationFrame(() => this.animate());
  }
}

/* ───────────────────────────────────────
   Scroll Reveal
─────────────────────────────────────── */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-right');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => obs.observe(el));
}

/* ───────────────────────────────────────
   Counter Animation
─────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const target = parseInt(entry.target.dataset.target);
        const duration = 1600;
        const start = Date.now();

        const tick = () => {
          const t = Math.min((Date.now() - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          entry.target.textContent = Math.floor(eased * target);
          if (t < 1) requestAnimationFrame(tick);
        };
        tick();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
}

/* ───────────────────────────────────────
   Navbar
─────────────────────────────────────���─ */
function initNavbar() {
  const nav = document.getElementById('nav');
  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;

    if (y > 100) {
      nav.style.transform = y > lastY ? 'translateY(-100%)' : 'translateY(0)';
    } else {
      nav.style.transform = 'translateY(0)';
    }
    nav.style.transition = 'transform 0.4s cubic-bezier(0.4,0,0.2,1)';

    nav.classList.toggle('scrolled', y > 50);

    const sections = document.querySelectorAll('section[id]');
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 100 && rect.bottom >= 100) {
        document.querySelectorAll('.nav-links a').forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + sec.id);
        });
      }
    });

    lastY = y;
  }, { passive: true });
}

/* ───────────────────────────────────────
   Skill Bars
─────────────────────────────────────── */
function initSkillBars() {
  const cards = document.querySelectorAll('.skill-card');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.skill-fill');
        const w    = fill.dataset.width;
        fill.style.width = w + '%';
        entry.target.classList.add('animated');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  cards.forEach(c => obs.observe(c));

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1) + '%';
      const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1) + '%';
      card.style.setProperty('--mx', x);
      card.style.setProperty('--my', y);
    });
  });
}

/* ───────────────────────────────────────
   Project cards — smoothed 3-D tilt
─────────────────────────────────────── */
function initCardTilt() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.project-card').forEach(card => {
    let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
    let raf = null;
    let hovering = false;

    function loop() {
      curRX += (targetRX - curRX) * 0.12;
      curRY += (targetRY - curRY) * 0.12;
      const lift = hovering ? -16 : 0;
      card.style.transform =
        'perspective(700px) rotateY(' + curRY.toFixed(2) + 'deg) rotateX(' +
        curRX.toFixed(2) + 'deg) translateY(' + lift + 'px)';
      if (Math.abs(targetRX - curRX) > 0.05 || Math.abs(targetRY - curRY) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    card.addEventListener('mouseenter', () => {
      hovering = true;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width  / 2)) / (rect.width  / 2);
      const dy = (e.clientY - (rect.top  + rect.height / 2)) / (rect.height / 2);
      targetRY = dx * 7;
      targetRX = -dy * 5;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    card.addEventListener('mouseleave', () => {
      hovering = false;
      targetRX = 0; targetRY = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  });
}

/* ───────────────────────────────────────
   Magnetic buttons
─────────────────────────────────────── */
function initMagneticButtons() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.btn').forEach(btn => {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;

    function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      btn.style.transform = 'translate(' + cx.toFixed(2) + 'px, ' + cy.toFixed(2) + 'px)';
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
      const dy = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);
      tx = dx * 9;
      ty = dy * 6;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    btn.addEventListener('mouseleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  });
}

/* ───────────────────────────────────────
   Scroll-linked parallax
─────────────────────────────────────── */
function initParallax() {
  const layers = [
    { el: document.querySelector('.blob-1'),          factor:  0.14 },
    { el: document.querySelector('.blob-2'),          factor: -0.10 },
    { el: document.querySelector('.blob-3'),          factor:  0.20 }
  ].filter(l => l.el);

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        layers.forEach(l => {
          l.el.style.transform = l.el.style.transform.replace(/ translateY\([^)]*\)/, '') +
            ' translateY(' + (y * l.factor) + 'px)';
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Hero depth-fade on scroll
  const heroContent = document.querySelector('.hero-content');
  const heroVisual  = document.querySelector('.hero-visual');
  const heroSection = document.querySelector('#hero');

  if (heroSection) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const h = window.innerHeight;
      if (y > h) return;
      const p = y / h;
      if (heroContent) {
        heroContent.style.transform  = 'translateY(' + (p * -50) + 'px)';
        heroContent.style.opacity    = String(1 - p * 1.2);
      }
      if (heroVisual) {
        heroVisual.style.transform   = 'translateY(' + (p * 30) + 'px)';
        heroVisual.style.opacity     = String(1 - p * 1.5);
      }
    }, { passive: true });
  }
}

/* ───────────────────────────────────────
   Section entrance: word-by-word for headings
─────────────────────────────────────── */
function initWordReveal() {
  document.querySelectorAll('.section-title').forEach(el => {
    // Skip if already processed
    if (el.dataset.wordReveal) return;
    el.dataset.wordReveal = 'true';

    // Wrap each word in a span, preserve HTML children (gradient-text spans)
    el.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const words = node.textContent.split(/\s+/).filter(w => w);
        const frag = document.createDocumentFragment();
        words.forEach((w, i) => {
          const span = document.createElement('span');
          span.className = 'word-reveal';
          span.textContent = w;
          span.style.transitionDelay = (i * 60) + 'ms';
          frag.appendChild(span);
          frag.appendChild(document.createTextNode(' '));
        });
        node.replaceWith(frag);
      }
    });
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.word-reveal').forEach(w => w.classList.add('visible'));
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.section-title').forEach(el => obs.observe(el));
}

/* ───────────────────────────────────────
   Contact Form
─────────────────────────────────────── */
function initForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;

    btn.innerHTML = '<span>✓ Отправлено!</span>';
    btn.style.opacity = '0.75';
    btn.disabled = true;

    setTimeout(() => {
      form.reset();
      btn.innerHTML = originalHTML;
      btn.style.opacity = '1';
      btn.disabled = false;
    }, 2500);
  });
}

/* ───────────────────────────────────────
   Mobile Menu
─────────────────────────────────────── */
function initMobileMenu() {
  const burger = document.getElementById('burger');
  const links  = document.querySelector('.nav-links');
  if (!burger || !links) return;

  burger.addEventListener('click', () => {
    links.classList.toggle('open');
    const spans = burger.querySelectorAll('span');
    if (links.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
}

/* ───────────────────────────────────────
   Smooth Scroll
─────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ───────────────────────────────────────
   Stagger reveal delays
─────────────────────────────────────── */
function assignRevealDelays() {
  document.querySelectorAll('.section').forEach(sec => {
    sec.querySelectorAll('.reveal, .reveal-right').forEach((el, i) => {
      if (!el.dataset.delay) el.dataset.delay = i * 80;
    });
  });
}

/* ───────────────────────────────────────
   Boot
─────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initScrollProgress();
  assignRevealDelays();
  initScrollReveal();
  initCounters();
  initNavbar();
  initSkillBars();
  initCardTilt();
  initMagneticButtons();
  initParallax();
  initWordReveal();
  initForm();
  initMobileMenu();
  initSmoothScroll();

  const canvas = document.getElementById('bg-canvas');
  if (canvas) new ParticleBackground(canvas);
});
