/* ==========================================================================
   KRISH SHAH PORTFOLIO — Interactive Scripts
   1. Ottawa local clock
   2. Interactive kinetic hero name (hover spring + cipher tick, click wave)
   3. Scroll progress hairline + active nav highlight
   4. Scroll-velocity kinetic ticker (accelerates & reverses with scroll)
   5. Live-filling Experience timeline spine
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. OTTAWA LOCAL CLOCK
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('ottawa-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZoneName: 'short'
      });
      clockEl.textContent = fmt.format(now);
    } catch {
      clockEl.textContent = 'Ottawa, ON';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ------------------------------------------------------------------------
     2. INTERACTIVE KINETIC NAME
     ------------------------------------------------------------------------ */
  const heroName = document.getElementById('hero-name');
  const GLYPHS = '0123456789ABCDEF#$%&_/<>';

  if (heroName) {
    const words = heroName.querySelectorAll('.name-word');
    const allChars = [];

    words.forEach((wordEl) => {
      const text = wordEl.textContent || '';
      wordEl.textContent = '';
      for (const ch of text) {
        const span = document.createElement('span');
        span.className = 'name-char';
        span.textContent = ch;
        span.dataset.char = ch;
        wordEl.appendChild(span);
        allChars.push(span);
      }
    });

    function scrambleChar(span, ticks = 4, stepMs = 36) {
      if (reducedMotion) return;
      const original = span.dataset.char || '';
      if (span._timer) clearInterval(span._timer);

      let count = 0;
      span.classList.add('is-scrambling');
      span._timer = setInterval(() => {
        count += 1;
        if (count >= ticks) {
          clearInterval(span._timer);
          span._timer = null;
          span.textContent = original;
          span.classList.remove('is-scrambling');
          return;
        }
        span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }, stepMs);
    }

    function playWave() {
      if (reducedMotion) return;
      allChars.forEach((span, idx) => {
        setTimeout(() => {
          span.classList.add('is-hovered');
          scrambleChar(span, 5, 34);
          setTimeout(() => span.classList.remove('is-hovered'), 220);
        }, idx * 42);
      });
    }

    allChars.forEach((span) => {
      span.addEventListener('mouseenter', () => {
        span.classList.add('is-hovered');
        scrambleChar(span, 4, 34);
      });
      span.addEventListener('mouseleave', () => {
        span.classList.remove('is-hovered');
      });
    });

    heroName.addEventListener('click', playWave);

    if (!reducedMotion) {
      setTimeout(() => {
        allChars.forEach((span, idx) => {
          setTimeout(() => scrambleChar(span, 4, 32), idx * 38);
        });
      }, 120);
    }
  }

  /* ------------------------------------------------------------------------
     3. SCROLL PROGRESS BAR, ACTIVE NAV & EXPERIENCE TIMELINE SPINE
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress-bar');
  const expTimeline = document.getElementById('exp-timeline');
  const expSpineFill = document.getElementById('exp-spine-fill');
  const expRows = expTimeline ? Array.from(expTimeline.querySelectorAll('.exp-row')) : [];
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? { link, el: document.getElementById(id) } : null;
    })
    .filter((item) => item && item.el);

  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;

  function updateScrollDrivenUI() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    // Active nav section highlight
    const probeY = scrollY + window.innerHeight * 0.35;
    let activeLink = null;
    for (const item of sections) {
      if (item.el.offsetTop <= probeY) {
        activeLink = item.link;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link === activeLink);
    });

    // Live-filling Experience timeline spine
    if (expTimeline && expSpineFill) {
      const rect = expTimeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.62;
      const filledPx = triggerY - rect.top;
      const spineRatio = Math.min(1, Math.max(0, filledPx / Math.max(1, rect.height)));
      expSpineFill.style.transform = `scaleY(${spineRatio})`;

      expRows.forEach((row) => {
        const rowRect = row.getBoundingClientRect();
        row.classList.toggle('is-reached', rowRect.top <= triggerY);
      });
    }
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;
    // Clamp velocity impulses for smooth inertia
    scrollVelocity = Math.max(-45, Math.min(45, scrollVelocity + delta * 0.22));
    updateScrollDrivenUI();
  }, { passive: true });

  window.addEventListener('resize', updateScrollDrivenUI);
  updateScrollDrivenUI();

  /* ------------------------------------------------------------------------
     4. SCROLL-VELOCITY KINETIC TICKER
     Smooth idle drift + speeds up or reverses smoothly as you scroll
     ------------------------------------------------------------------------ */
  const tickerTrack = document.getElementById('ticker-track');
  if (tickerTrack && !reducedMotion) {
    let offset = 0;
    let direction = 1; // 1 = left, -1 = right
    const baseSpeed = 0.45; // px per frame idle drift
    let loopWidth = tickerTrack.scrollWidth / 2;

    window.addEventListener('resize', () => {
      loopWidth = tickerTrack.scrollWidth / 2;
    });

    function animateTicker() {
      if (Math.abs(scrollVelocity) > 0.15) {
        direction = scrollVelocity >= 0 ? 1 : -1;
      }

      const step = baseSpeed * direction + scrollVelocity * 0.32;
      offset -= step;

      // Smooth exponential damping back to calm idle speed
      scrollVelocity *= 0.90;
      if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

      if (loopWidth > 0) {
        if (offset <= -loopWidth) offset += loopWidth;
        if (offset > 0) offset -= loopWidth;
      }

      tickerTrack.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      requestAnimationFrame(animateTicker);
    }

    requestAnimationFrame(animateTicker);
  }
})();
