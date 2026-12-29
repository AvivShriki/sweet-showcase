/**
 * Page wiring: fills the markup from the product data, drives the hero film
 * and the sticky scenes, and reveals sections as they arrive.
 */

import { product } from './product.js';

const hero = document.getElementById('hero');
const stage = document.getElementById('stage');
const video = document.getElementById('hero-video');

/* ---------- text from data ---------- */
function fillCopy() {
  document.title = `${product.name} — Product Showcase`;
  for (const el of document.querySelectorAll('.wordmark')) el.textContent = product.name;
  document.getElementById('hero-name').textContent = product.name;
  document.getElementById('hero-tagline').textContent = product.tagline;
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-description').textContent = product.description;
  document.getElementById('year').textContent = new Date().getFullYear();
}

/* ---------- card grids ---------- */
function buildGrid(gridId, countId, items, one, many) {
  const grid = document.getElementById(gridId);
  const count = items.length;
  grid.dataset.count = String(count);
  document.getElementById(countId).textContent = `${count} ${count === 1 ? one : many}`;

  grid.innerHTML = items.map(c => `
    <li class="color-card">
      <figure class="color-figure">
        <span class="fit">
          <img src="${c.image}" alt="${product.name}, ${c.name.toLowerCase()}"
               width="420" height="760" loading="lazy" decoding="async">
        </span>
      </figure>
      <div class="color-meta">
        <span class="swatch" style="background:${c.swatch}" aria-hidden="true"></span>
        <span class="color-name">${c.name}</span>
        <span class="color-note">${c.note}</span>
      </div>
    </li>
  `).join('');
}

/* ---------- scroll progress for sticky scenes ---------- */
function watchScenes() {
  const scenes = [...document.querySelectorAll('[data-scene]')];
  if (!scenes.length) return;

  function update() {
    const vh = window.innerHeight;
    for (const s of scenes) {
      const span = s.offsetHeight - vh;
      if (span <= 0) { s.style.setProperty('--p', '1'); continue; }
      const p = -s.getBoundingClientRect().top / span;
      s.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    }
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------- reveals ---------- */
function watchReveals() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -8%' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ---------- the hero film, driven by the scroll ---------- */
function heroProgress() {
  const span = hero.offsetHeight - window.innerHeight;
  if (span <= 0) return 0;
  return Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / span));
}

function watchHero() {
  const masthead = document.querySelector('.masthead');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let target = heroProgress();
  let shown = target;
  let inView = true;
  let raf = 0;

  function paint() {
    raf = 0;
    // Enough easing to bridge the gaps between scroll steps, not enough to
    // trail behind the finger. At 0.12 the film lagged far enough to read as
    // crawling after the page had already stopped moving.
    shown += (target - shown) * 0.3;
    if (Math.abs(target - shown) < 0.0015) shown = target;

    stage.style.setProperty('--hero-p', shown.toFixed(4));
    if (video && video.readyState >= 1 && video.duration) {
      const t = shown * (video.duration - 0.05);
      if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
    }
    if (shown !== target && inView) raf = requestAnimationFrame(paint);
  }

  function schedule() {
    target = heroProgress();
    if (!raf && inView) raf = requestAnimationFrame(paint);
  }

  if (reduced) {
    // No winding: one still frame, chosen a little way into the clip.
    stage.style.setProperty('--hero-p', '0');
    if (video) video.addEventListener('loadeddata', () => { video.currentTime = 0.4; }, { once: true });
  } else {
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    schedule();
  }

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    stage.classList.toggle('is-passed', !inView);
    masthead.classList.toggle('is-docked', !inView);
    if (inView) schedule();
  }, { threshold: 0 });
  io.observe(hero);
}

function startHero() {
  if (!video) { stage.classList.add('is-ready'); return; }
  video.muted = true;

  // Every scroll step decodes a fresh frame, so the phone gets the smaller
  // file: less to download and, far more importantly, less to decode.
  const small = window.matchMedia('(max-width: 820px)').matches;
  video.src = (small && product.hero.videoSmall) || product.hero.video;

  const reveal = () => stage.classList.add('is-ready');
  video.addEventListener('loadeddata', reveal, { once: true });
  if (video.readyState >= 2) reveal();

  // iOS will not paint a seeked frame from a video that has never played, so
  // it is started and stopped once to wake the decoder. Muted, so silent.
  const prime = () => {
    const p = video.play();
    if (p && p.then) p.then(() => video.pause()).catch(() => {});
    else video.pause();
  };
  if (video.readyState >= 2) prime();
  else video.addEventListener('loadeddata', prime, { once: true });
}

/* ---------- go ---------- */
fillCopy();
buildGrid('side-grid', 'side-count', product.sides, 'side', 'sides');
// The colour section stays out of the document until there are real
// variants to show; two faces of one device are not two colours.
if (product.colors.length) {
  document.getElementById('colors').hidden = false;
  buildGrid('color-grid', 'color-count', product.colors, 'finish', 'finishes');
}
watchScenes();
watchReveals();
watchHero();
startHero();
