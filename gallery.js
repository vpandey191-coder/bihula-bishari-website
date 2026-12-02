Rewritten to be data-driven: fetches data/gallery-images/.json and data/gallery-videos/.json and renders cards dynamically, then runs filters + lightbox. Includes graceful fallback (empty state) and video-card click-to-play.
```javascript
// gallery.js — data-driven renderer + filters + lightbox
// Works with Cloudflare Pages and Vercel static hosting.
document.addEventListener('DOMContentLoaded', async () => {
/* ============================================================
1) VIDEO GALLERY — load JSON, build cards, enable filters
============================================================ /
const videoGrid = document.getElementById('video-grid');
if (videoGrid) {
const videoFiles = [
'01-bhasan-intro','02-bihula-bhasan','03-lakhindar-bhasan',
'04-manasa-vandana','05-manasa-aarti','06-boat-ritual',
'07-bihula-puja','08-legend-story'
];
try {
const records = await Promise.all(
videoFiles.map(f => fetch(`data/gallery-videos/${f}.json`).then(r => r.json()))
);
videoGrid.innerHTML = records.map(v => `
<figure class="video-card" data-category="${v.category || ''}">
<video preload="metadata" poster="${v.poster}" controls>
<source src="${v.video_file}" type="video/mp4">
</video>
<figcaption>
<h3>${v.title}</h3>
<p>${v.description}</p>
</figcaption>
</figure>`).join('');
} catch (err) {
videoGrid.innerHTML = '<p class="note">Videos are being loaded. Please refresh.</p>';
console.error('Video gallery load failed:', err);
}
}
/* ============================================================
2) IMAGE GALLERY — load JSON, build cards
============================================================ /
const imageGrid = document.getElementById('image-grid');
if (imageGrid) {
const imageFiles = [
'01-manasa-murti','02-manasa-shrine','03-manasa-snake',
'04-bihula-murti','05-lakhindar-murti','06-bihula-lakhindar-pair',
'07-puja-thali','08-diya-lamps','09-bhasan-stage',
'10-decorated-boat','11-river-ghat','12-festival-crowd','13-procession'
];
try {
const records = await Promise.all(
imageFiles.map(f => fetch(`data/gallery-images/${f}.json`).then(r => r.json()))
);
imageGrid.innerHTML = records.map(img => `
<figure class="image-card" data-category="${img.category || ''}">
<img src="${img.image}" alt="${img.alt || img.title}" loading="lazy">
<figcaption>${img.caption || img.title}</figcaption>
</figure>`).join('');
} catch (err) {
imageGrid.innerHTML = '<p class="note">Images are being loaded. Please refresh.</p>';
console.error('Image gallery load failed:', err);
}
}
/* ============================================================
3) FILTER LOGIC (shared for both galleries)
============================================================ /
document.querySelectorAll('.gallery-filters').forEach(bar => {
const grid = document.getElementById(bar.dataset.target);
if (!grid) return;
bar.querySelectorAll('button').forEach(btn => {
btn.addEventListener('click', () => {
bar.querySelectorAll('button').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
const filter = btn.dataset.filter;
grid.querySelectorAll('[data-category]').forEach(item => {
const cats = (item.dataset.category || '').split(' ');
item.classList.toggle('is-hidden', !(filter === 'all' || cats.includes(filter)));
});
});
});
});
/* ============================================================
4) LIGHTBOX (image gallery only)
============================================================ /
const lightbox = document.getElementById('lightbox');
if (!lightbox) return;
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCap = document.getElementById('lightbox-caption');
const btnClose = lightbox.querySelector('.lightbox-close');
const btnPrev = lightbox.querySelector('.lightbox-prev');
const btnNext = lightbox.querySelector('.lightbox-next');
const visibleCards = () =>
Array.from(document.querySelectorAll('.image-card'))
.filter(c => !c.classList.contains('is-hidden'));
let currentIndex = 0;
function showImage(card) {
const img = card.querySelector('img');
const cap = card.querySelector('figcaption');
lightboxImg.src = img.src;
lightboxImg.alt = img.alt;
lightboxCap.textContent = cap ? cap.textContent : '';
}
function openLightbox(card) {
const cards = visibleCards();
currentIndex = cards.indexOf(card);
showImage(cards[currentIndex]);
lightbox.classList.add('open');
lightbox.setAttribute('aria-hidden', 'false');
document.body.style.overflow = 'hidden';
}
function closeLightbox() {
lightbox.classList.remove('open');
lightbox.setAttribute('aria-hidden', 'true');
document.body.style.overflow = '';
}
function navigate(dir) {
const cards = visibleCards();
if (!cards.length) return;
currentIndex = (currentIndex + dir + cards.length) % cards.length;
showImage(cards[currentIndex]);
}
// Delegated click for dynamically-created cards
document.body.addEventListener('click', e => {
const card = e.target.closest('.image-card');
if (card) openLightbox(card);
});
btnClose.addEventListener('click', closeLightbox);
btnPrev.addEventListener('click', () => navigate(-1));
btnNext.addEventListener('click', () => navigate(1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
if (!lightbox.classList.contains('open')) return;
if (e.key === 'Escape') closeLightbox();
if (e.key === 'ArrowLeft') navigate(-1);
if (e.key === 'ArrowRight') navigate(1);
});
});
