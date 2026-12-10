let currentDomain = 'all';
let currentTag = 'all';
let currentShareUrl = '';

function setDomain(domain, btn) {
  currentDomain = domain;
  document.querySelectorAll('.domain-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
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
    const domain = card.getAttribute('data-domain');
    const tags = (card.getAttribute('data-tags') || '').split(',').map(t => t.trim());
    const text = card.innerText.toLowerCase();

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
    statusEl.textContent = `共顯示 ${visibleCount} 份簡報資源`;
  }

  const emptyEl = document.getElementById('emptyState');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

// 動態產生完整網址與 QR Code
function openShareModal(title, relativePath) {
  const fullUrl = new URL(relativePath, window.location.href).href;
  currentShareUrl = fullUrl;

  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalUrl').textContent = fullUrl;
  document.getElementById('qrImage').src =
    'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(fullUrl);
  document.getElementById('btnCopy').textContent = '複製網址';
  document.getElementById('shareModal').classList.add('open');
}

function closeShareModal(e) {
  if (!e || e.target.id === 'shareModal') {
    document.getElementById('shareModal').classList.remove('open');
  }
}

function copyShareUrl() {
  navigator.clipboard.writeText(currentShareUrl).then(() => {
    const btn = document.getElementById('btnCopy');
    btn.textContent = '✅ 已複製！';
    setTimeout(() => { btn.textContent = '複製網址'; }, 2000);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  filterCards();
});
