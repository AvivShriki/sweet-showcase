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

/* ---------- the hero film ---------- */
function watchHero() {
  const masthead = document.querySelector('.masthead');

  function progress() {
    const span = hero.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    const p = -hero.getBoundingClientRect().top / span;
    return Math.min(1, Math.max(0, p));
  }

  function update() {
    stage.style.setProperty('--hero-p', progress().toFixed(4));
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  // Below the hero the film is both invisible and expensive, so it stops.
  const io = new IntersectionObserver(([entry]) => {
    const past = !entry.isIntersecting;
    stage.classList.toggle('is-passed', past);
    masthead.classList.toggle('is-docked', past);
    if (!video) return;
    if (past) video.pause();
    else video.play().catch(() => {});
  }, { threshold: 0 });
  io.observe(hero);
}

function startHero() {
  if (!video) { stage.classList.add('is-ready'); return; }
  // Autoplay is only allowed muted, and some browsers ignore the attribute
  // unless the property is set before play() is called.
  video.muted = true;
  const reveal = () => stage.classList.add('is-ready');
  video.addEventListener('loadeddata', reveal, { once: true });
  if (video.readyState >= 2) reveal();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('loop');
    return;                       // the poster frame is enough
  }
  video.play().catch(reveal);     // blocked autoplay still shows the poster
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
