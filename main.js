// Tyler McDonald — portfolio interactions
// 1) scroll reveal  2) typing code window  3) progress bar
// 4) cards that lift as they pass  5) sticky nav state + active link
(() => {
  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Scroll reveal ---------- */
  const reveals = document.querySelectorAll('.reveal');
  // stagger siblings that reveal together
  reveals.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.setProperty('--delay', `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- 2. Typing code window ---------- */
  // Each line is a list of [text, class] pieces.
  const lines = [
    [['1  ', 't-num'], ['const', 't-kw'], [' tyler = {', '']],
    [['2  ', 't-num'], ['  school: ', ''], ['"University of Tennessee"', 't-str'], [',', '']],
    [['3  ', 't-num'], ['  major: ', ''], ['"Computer Science"', 't-str'], [',', '']],
    [['4  ', 't-num'], ['  languages: [', ''], ['"Python"', 't-str'], [', ', ''], ['"Java"', 't-str'], [', ', ''], ['"C++"', 't-str'], ['],', '']],
    [['5  ', 't-num'], ['  building: [', '']],
    [['6  ', 't-num'], ['    ', ''], ['"Wafted"', 't-str'], [',', '']],
    [['7  ', 't-num'], ['    ', ''], ['"FastFood Health Tracker"', 't-str'], [',', '']],
    [['8  ', 't-num'], ['  ],', '']],
    [['9  ', 't-num'], ['  lookingFor: ', ''], ['"internships"', 't-str'], [',', '']],
    [['10 ', 't-num'], ['};', '']],
    [['11 ', 't-num'], ['// currently shipping, always learning', 't-com']],
  ];
  const target = document.getElementById('typed');
  const makeSpan = (cls) => { const s = document.createElement('span'); if (cls) s.className = cls; target.appendChild(s); return s; };

  if (target) {
    if (reduceMotion) {
      lines.forEach((line, i) => {
        line.forEach(([text, cls]) => { makeSpan(cls).textContent = text; });
        if (i < lines.length - 1) target.appendChild(document.createTextNode('\n'));
      });
    } else {
      let li = 0, pi = 0, ci = 0, span = null;
      const tick = () => {
        if (li >= lines.length) return;
        const piece = lines[li][pi];
        if (!span) span = makeSpan(piece[1]);
        // line numbers appear instantly; code is typed
        if (piece[1] === 't-num') { span.textContent = piece[0]; ci = piece[0].length; }
        else { span.textContent += piece[0][ci]; ci += 1; }
        if (ci >= piece[0].length) {
          pi += 1; ci = 0; span = null;
          if (pi >= lines[li].length) {
            li += 1; pi = 0;
            if (li < lines.length) target.appendChild(document.createTextNode('\n'));
            return setTimeout(tick, 140);
          }
        }
        setTimeout(tick, 18 + Math.random() * 30);
      };
      setTimeout(tick, 600);
    }
  }

  /* ---------- 6. Phone slideshows ---------- */
  // Auto-advances while on screen; pauses on hover/focus. Dots jump to a slide.
  // With reduce motion on, it never auto-advances (dots still work).
  document.querySelectorAll('[data-slideshow]').forEach((show) => {
    const slides = [...show.querySelectorAll('.slide')];
    const dotsWrap = show.querySelector('.slideshow__dots');
    if (slides.length < 2 || !dotsWrap) return;

    let index = 0, timer = null, paused = false, visible = false;
    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show screen ${i + 1} of ${slides.length}`);
      b.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, j) => {
        s.classList.toggle('is-active', j === index);
        s.setAttribute('aria-hidden', j === index ? 'false' : 'true');
      });
      dots.forEach((d, j) => d.setAttribute('aria-current', j === index ? 'true' : 'false'));
    }
    function stop() { clearInterval(timer); timer = null; }
    function restart() {
      stop();
      if (!reduceMotion && visible && !paused) timer = setInterval(() => go(index + 1), 3500);
    }

    show.addEventListener('mouseenter', () => { paused = true; stop(); });
    show.addEventListener('mouseleave', () => { paused = false; restart(); });
    show.addEventListener('focusin', () => { paused = true; stop(); });
    show.addEventListener('focusout', () => { paused = false; restart(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }, { threshold: 0.3 }).observe(show);
    } else { visible = true; }

    go(0);
    restart();
  });

  /* ---------- 3–5. Scroll-linked effects ---------- */
  const bar = document.querySelector('.progress__bar');
  const nav = document.querySelector('.nav');
  const cards = [...document.querySelectorAll('.lift')];
  const navLinks = [...document.querySelectorAll('.nav__links > a[href^="#"]')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    // progress bar
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    // nav border once scrolled
    if (nav) nav.classList.toggle('is-scrolled', y > 8);

    // active nav link
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s; });
    navLinks.forEach((a) => a.classList.toggle('is-active', current && a.getAttribute('href') === `#${current.id}`));

    // cards: lift and grow their orange shadow as they cross the middle of the screen
    if (!reduceMotion) {
      const mid = window.innerHeight / 2;
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const t = Math.max(0, 1 - Math.abs(center - mid) / (window.innerHeight * 0.6)); // 0..1
        card.style.setProperty('--lift', `${(-6 * t).toFixed(2)}px`);
        card.style.setProperty('--shadow', `${(8 * t).toFixed(2)}px`);
      });
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
