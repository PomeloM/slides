const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let currentIndex = 0;

const progressFill = document.getElementById('progressFill');
const pageCounter = document.getElementById('pageCounter');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const dotsContainer = document.getElementById('dotsContainer');

// 自動填入頁碼（支援 .footer-page 原位寫入）並建立底部導覽圓點
slides.forEach((slide, i) => {
    const pageLabel = slide.querySelector('.footer-page');
  if (pageLabel) {
    pageLabel.textContent = `第 ${i + 1} 頁 / 共 ${totalSlides} 頁`;
  }

  if (dotsContainer) {
    const dot = document.createElement('button');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `前往第 ${i + 1} 頁`);
    dot.onclick = () => goToSlide(i);
    dotsContainer.appendChild(dot);
  }
});

function updateUI() {
  slides.forEach((s, idx) => s.classList.toggle('active', idx === currentIndex));
  document.querySelectorAll('.nav-dot').forEach((d, idx) => d.classList.toggle('active', idx === currentIndex));
  if (progressFill) progressFill.style.width = (((currentIndex + 1) / totalSlides) * 100) + '%';
  if (pageCounter) pageCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
  if (btnPrev) btnPrev.disabled = currentIndex === 0;
  if (btnNext) btnNext.disabled = currentIndex === totalSlides - 1;

  // 同步更新網址 Hash（支援分享指定頁數網址，如 #page=3）
  if (history.replaceState) {
    history.replaceState(null, null, `#page=${currentIndex + 1}`);
  }
}

function goToSlide(index) {
  if (index < 0 || index >= totalSlides) return;
  currentIndex = index;
  if (document.body.classList.contains('overview-mode')) toggleOverview();
  updateUI();
}

function nextSlide() {
  if (currentIndex < totalSlides - 1) {
    currentIndex++;
    updateUI();
  }
}

function prevSlide() {
  if (currentIndex > 0) {
    currentIndex--;
    updateUI();
  }
}

// 總覽模式下點擊任意投影片直接跳轉
slides.forEach((slide, idx) => {
  slide.addEventListener('click', () => {
    if (document.body.classList.contains('overview-mode')) goToSlide(idx);
  });
});

function toggleOverview() {
  document.body.classList.toggle('overview-mode');
  const btn = document.getElementById('btnOverview');
  if (btn) btn.classList.toggle('active');
}

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
}

// =========================================================
// 【教學簡報功能】主題色切換、程式碼複製、步驟切換、測驗、計時器
// =========================================================
const themeLabels = {
  'theme-cpp': 'C++ 程式設計基礎',
  'theme-algo': '進階程式設計｜資料結構與演算法',
  'theme-game': '數位遊戲實作專題',
  'theme-darts': '基礎軟式飛鏢'
};

function switchTheme(themeClass) {
  document.body.classList.remove('theme-admin', 'theme-cpp', 'theme-algo', 'theme-game', 'theme-darts');
  document.body.classList.add(themeClass);
  const badge = document.getElementById('courseBadge');
  if (badge) badge.textContent = themeLabels[themeClass] || '課程講義';
}

function copyCodeBlock(btn) {
  const codeText = btn.closest('.code-window').querySelector('pre code').innerText;
  navigator.clipboard.writeText(codeText).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✅ 已複製！';
    setTimeout(() => { btn.textContent = orig; }, 1800);
  });
}

function showStep(stepIndex, btn) {
  const container = btn.closest('.slide');
  container.querySelectorAll('.step-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  container.querySelectorAll('.stepper-panel').forEach((p, idx) => {
    p.classList.toggle('active', idx === stepIndex);
  });
}

function answerQuiz(btn, isCorrect) {
  const parent = btn.closest('.quiz-box');
  parent.querySelectorAll('.quiz-opt').forEach(opt => opt.classList.remove('correct', 'wrong'));
  btn.classList.add(isCorrect ? 'correct' : 'wrong');

  const fb = parent.querySelector('.quiz-feedback');
  if (!fb) return;
  fb.style.display = 'block';
  fb.style.background = isCorrect ? '#dcfce7' : '#fee2e2';
  fb.style.color = isCorrect ? '#14532d' : '#7f1d1d';

  if (btn.dataset.feedback) {
    fb.innerHTML = btn.dataset.feedback;
  } else if (!isCorrect) {
    fb.innerHTML = '❌ <strong>再想一下喔！</strong>請重新檢視題目條件與關鍵細節。';
  } else {
    fb.innerHTML = fb.dataset.defaultCorrect || '✅ <strong>答對了！</strong>觀念非常正確！';
  }
}

let timerSeconds = 300;
let timerInterval = null;

function toggleTimer() {
  const widget = document.getElementById('timerWidget');
  if (widget) widget.classList.toggle('open');
}

function renderTimer() {
  const display = document.getElementById('timerDisplay');
  if (!display) return;
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const s = String(timerSeconds % 60).padStart(2, '0');
  display.textContent = `${m}:${s}`;
}

function setTimer(sec) {
  clearInterval(timerInterval);
  timerInterval = null;
  const toggleBtn = document.getElementById('timerToggleBtn');
  if (toggleBtn) toggleBtn.textContent = '開始';
  timerSeconds = sec;
  renderTimer();
}

function startStopTimer() {
  const btn = document.getElementById('timerToggleBtn');
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    if (btn) btn.textContent = '繼續';
  } else {
    if (btn) btn.textContent = '暫停';
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        renderTimer();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        if (btn) btn.textContent = '時間到！';
        const display = document.getElementById('timerDisplay');
        if (display) display.style.color = '#ef4444';
      }
    }, 1000);
  }
}

function resetTimer() {
  const display = document.getElementById('timerDisplay');
  if (display) display.style.color = '#38bdf8';
  setTimer(300);
}

// =========================================================
// 【行政簡報功能】互動式多角色流程圖說明切換
// 支援頁面內定義 window.flowDescriptions，或在節點直接寫 data-detail
// =========================================================
function selectFlow(groupKey, stepIdx, el) {
  const container = el.closest('.flow-container');
  container.querySelectorAll('.flow-step').forEach(s => s.classList.remove('active-step'));
  el.classList.add('active-step');

  const detailBox = document.getElementById(`detail-${groupKey}`);
  if (!detailBox) return;

  if (el.dataset.detail) {
    detailBox.innerHTML = el.dataset.detail;
  } else if (window.flowDescriptions && window.flowDescriptions[groupKey]) {
    detailBox.innerHTML = window.flowDescriptions[groupKey][stepIdx] || '';
  }
}

// =========================================================
// 【共用互動】Lightbox 圖片放大、鍵盤快捷鍵、行動裝置滑動手勢
// =========================================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
document.querySelectorAll('.screenshot-img').forEach(img => {
  img.addEventListener('click', (e) => {
    if (document.body.classList.contains('overview-mode')) return;
    e.stopPropagation();
    if (lightboxImg && lightbox) {
      lightboxImg.src = img.src;
      lightbox.classList.add('open');
    }
  });
});

function closeLightbox() {
  if (lightbox) lightbox.classList.remove('open');
}

document.addEventListener('keydown', (e) => {
  if (lightbox && lightbox.classList.contains('open')) {
    if (e.key === 'Escape') closeLightbox();
    return;
  }
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
    if (!document.body.classList.contains('overview-mode')) { e.preventDefault(); nextSlide(); }
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    if (!document.body.classList.contains('overview-mode')) { e.preventDefault(); prevSlide(); }
  } else if (e.key.toLowerCase() === 'o') {
    toggleOverview();
  } else if (e.key.toLowerCase() === 'f') {
    toggleFullscreen();
  } else if (e.key.toLowerCase() === 't') {
    toggleTimer();
  }
});

let touchStartX = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  if (document.body.classList.contains('overview-mode')) return;
  const diff = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(diff) > 50) {
    if (diff < 0) nextSlide();
    else prevSlide();
  }
}, { passive: true });

// 初始化：支援從網址 #page=N 直接開啟指定頁數
(function init() {
  const match = window.location.hash.match(/page=(\d+)/);
  if (match) {
    const targetPage = parseInt(match[1], 10) - 1;
    if (targetPage >= 0 && targetPage < totalSlides) {
      currentIndex = targetPage;
    }
  }
  updateUI();
})();
