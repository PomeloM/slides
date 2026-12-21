﻿let currentDomain = 'all';
let currentTag = 'all';
let currentShareUrl = '';

function setDomain(domain, btn) {
  currentDomain = domain;
  document.querySelectorAll('.domain-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const subTagsRow = document.getElementById('subTagsRow');
  const showSubTags = (domain === 'all' || domain === 'teaching');
  if (subTagsRow) subTagsRow.style.display = showSubTags ? 'flex' : 'none';

  // 切換非教學分類時，重設子主題篩選
  if (!showSubTags && currentTag !== 'all') {
    currentTag = 'all';
    document.querySelectorAll('.tag-pill').forEach(t => t.classList.toggle('active', t.dataset.tag === 'all'));
  }

  filterCards();
}

function setTag(tag, btn) {
  currentTag = tag;
  document.querySelectorAll('.tag-pill').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  filterCards();
}

function filterCards() {
  const searchInput = document.getElementById('searchInput');
  const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const cards = document.querySelectorAll('.slide-card');
  let visibleCount = 0;

  cards.forEach(card => {
    const domain = card.getAttribute('data-domain') || '';
    const tags = (card.getAttribute('data-tags') || '').split(',').map(t => t.trim()).filter(Boolean);
    const text = (card.innerText || '').toLowerCase();

    const matchDomain = (currentDomain === 'all') || (domain === currentDomain);
    const matchTag = (currentTag === 'all') || tags.includes(currentTag);
    const matchText = !keyword || text.includes(keyword);

    if (matchDomain && matchTag && matchText) {
      card.classList.remove('hidden');
      visibleCount++;
    } else {
      card.classList.add('hidden');
    }
  });

  const statusEl = document.getElementById('sectionStatus');
  if (statusEl) {
    const domainLabel = {
      all: '全部資源',
      teaching: '課堂教學簡報',
      admin: '行政教學宣導',
      template: '模板母版'
    }[currentDomain] || '資源';
    const tagLabel = currentTag === 'all' ? '' : ` / ${currentTag}`;
    const keywordLabel = keyword ? ` / 搜尋「${searchInput.value.trim()}」` : '';
    statusEl.textContent = `顯示 ${visibleCount} 份簡報（${domainLabel}${tagLabel}${keywordLabel}）`;
  }

  const emptyEl = document.getElementById('emptyState');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function normalizeSlides(data) {
  if (!Array.isArray(data)) return [];
  return data.map((item) => {
    const tags = Array.isArray(item.tags)
      ? item.tags.map(t => String(t).trim()).filter(Boolean)
      : String(item.tags || '').split(',').map(t => t.trim()).filter(Boolean);
    const badgeClass = item.badgeClass || (item.badge && item.badge.class) || (item.domain === 'teaching' ? 'teaching' : item.domain === 'admin' ? 'admin' : 'slate');
    const badgeText = item.badgeText || (item.badge && item.badge.text) || '';
    const href = item.href || item.path || '';
    return {
      domain: item.domain || 'teaching',
      tags,
      badgeClass,
      badgeText,
      meta: item.meta || '',
      title: item.title || '',
      descHtml: item.descHtml || item.desc || '',
      href,
      cta: item.cta || (item.domain === 'admin' ? '進入操作指南 →' : item.domain === 'template' ? '開啟模板 →' : '進入課堂簡報 →'),
      shareTitle: item.shareTitle || item.title || '',
      sharePath: item.sharePath || href
    };
  }).filter(item => item.title && item.href);
}

function renderSlides(slides) {
  const grid = document.getElementById('slidesGrid');
  if (!grid) return;

  grid.innerHTML = '';
  const fragment = document.createDocumentFragment();

  slides.forEach((slide) => {
    const card = document.createElement('article');
    card.className = 'slide-card';
    card.setAttribute('data-domain', slide.domain);
    card.setAttribute('data-tags', slide.tags.join(','));

    const content = document.createElement('div');

    const top = document.createElement('div');
    top.className = 'card-top';

    const badge = document.createElement('span');
    badge.className = `cat-badge ${slide.badgeClass}`.trim();
    badge.textContent = slide.badgeText;
    top.appendChild(badge);

    if (slide.meta) {
      const meta = document.createElement('span');
      meta.className = 'card-meta';
      meta.textContent = slide.meta;
      top.appendChild(meta);
    }

    const title = document.createElement('h2');
    title.className = 'card-title';
    title.textContent = slide.title;

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    // descHtml 來自 repo 內維護的資料（可含 <code>）；請勿放入不可信外部內容
    desc.innerHTML = slide.descHtml || '';

    content.appendChild(top);
    content.appendChild(title);
    content.appendChild(desc);

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const open = document.createElement('a');
    open.className = `btn-open${slide.domain === 'teaching' ? ' teach-btn' : ''}`;
    open.href = slide.href;
    open.textContent = slide.cta;
    actions.appendChild(open);

    const qr = document.createElement('button');
    qr.className = 'btn-qr';
    qr.type = 'button';
    qr.textContent = '📱 分享';
    qr.addEventListener('click', () => openShareModal(slide.shareTitle, slide.sharePath));
    actions.appendChild(qr);

    card.appendChild(content);
    card.appendChild(actions);
    fragment.appendChild(card);
  });

  grid.appendChild(fragment);
}

async function loadPortalSlides() {
  // 優先讀取 JSON（後續異動只需更新 assets/slides.json）
  // 若在 file:// 直接開啟被瀏覽器擋住，則回退到 assets/portal-slides.js 的 window.PORTAL_SLIDES
  try {
    const res = await fetch('assets/slides.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const slides = normalizeSlides(json);
    if (slides.length) return slides;
  } catch (_) {
    // fallback below
  }

  if (Array.isArray(window.PORTAL_SLIDES)) {
    return normalizeSlides(window.PORTAL_SLIDES);
  }
  return [];
}

async function initPortal() {
  const subTagsRow = document.getElementById('subTagsRow');
  if (subTagsRow) subTagsRow.style.display = 'flex';

  const slides = await loadPortalSlides();
  renderSlides(slides);

  const emptyEl = document.getElementById('emptyState');
  if (!slides.length && emptyEl) {
    emptyEl.style.display = 'block';
    emptyEl.textContent = '無法載入簡報清單。請確認 assets/slides.json 或 assets/portal-slides.js 是否存在。';
  }

  filterCards();
}

// 產生分享用網址與 QR Code
function openShareModal(title, relativePath) {
  const fullUrl = new URL(relativePath, window.location.href).href;
  currentShareUrl = fullUrl;

  const titleEl = document.getElementById('modalTitle');
  const urlEl = document.getElementById('modalUrl');
  const qrEl = document.getElementById('qrImage');
  const copyBtn = document.getElementById('btnCopy');
  const modal = document.getElementById('shareModal');

  if (titleEl) titleEl.textContent = title;
  if (urlEl) urlEl.textContent = fullUrl;
  if (qrEl) qrEl.src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(fullUrl);
  if (copyBtn) copyBtn.textContent = '複製網址';
  if (modal) modal.classList.add('open');
}

function closeShareModal(e) {
  if (!e || e.target.id === 'shareModal') {
    const modal = document.getElementById('shareModal');
    if (modal) modal.classList.remove('open');
  }
}

async function copyShareUrl() {
  const btn = document.getElementById('btnCopy');
  try {
    await navigator.clipboard.writeText(currentShareUrl);
    if (btn) {
      btn.textContent = '已複製！';
      setTimeout(() => { btn.textContent = '複製網址'; }, 2000);
    }
  } catch (_) {
    // Fallback for non-secure contexts
    const textarea = document.createElement('textarea');
    textarea.value = currentShareUrl;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      if (btn) {
        btn.textContent = '已複製！';
        setTimeout(() => { btn.textContent = '複製網址'; }, 2000);
      }
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initPortal();
});
