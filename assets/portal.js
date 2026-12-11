let currentDomain = 'all';
let currentTag = 'all';
let currentShareUrl = '';

function setDomain(domain, btn) {
  currentDomain = domain;
  document.querySelectorAll('.domain-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const subTagsRow = document.getElementById('subTagsRow');
  const showSubTags = (domain === 'all' || domain === 'teaching');
  if (subTagsRow) subTagsRow.style.display = showSubTags ? 'flex' : 'none';

  // 離開教學相關分類時，重設子主題篩選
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

// 產生分享用完整網址與 QR Code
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
  const subTagsRow = document.getElementById('subTagsRow');
  if (subTagsRow) subTagsRow.style.display = 'flex';
  filterCards();
});
