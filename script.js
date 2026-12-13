/* ============================================================
   جشن تولد ستیا — اسکریپت اصلی (بدون دکمه موسیقی)
   موسیقی: تلاش خودکار + پخش با اولین تعامل کاربر (بدون دکمه)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- عناصر DOM ---------- */
  const balloonContainer = document.getElementById('balloonContainer');
  const heartContainer   = document.getElementById('heartContainer');
  const confettiCanvas   = document.getElementById('confettiCanvas');
  const bgMusic          = document.getElementById('bgMusic');

  /* ---------- تنظیمات ---------- */
  const isMobile = window.matchMedia('(max-width: 600px)').matches;
  const BALLOON_COUNT = isMobile ? 12 : 20;
  const HEART_COUNT   = isMobile ? 10 : 18;

  /* ============================================================
     ۱. ساخت بادکنک‌ها
     ============================================================ */
  function createBalloons() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < BALLOON_COUNT; i++) {
      const balloon = document.createElement('div');
      balloon.classList.add('balloon');

      const size = Math.random() * 60 + 50;
      balloon.style.width  = size + 'px';
      balloon.style.height = size * 1.18 + 'px';
      balloon.style.left = Math.random() * 100 + '%';

      const duration = Math.random() * 12 + 10;
      const delay    = Math.random() * 18;
      balloon.style.animationDuration = duration + 's';
      balloon.style.animationDelay    = -delay + 's';

      const hueShift = Math.random() * 8 - 4;
      balloon.style.filter = `hue-rotate(${hueShift}deg)`;

      fragment.appendChild(balloon);
    }
    balloonContainer.appendChild(fragment);
  }

  /* ============================================================
     ۲. قلب‌های شناور
     ============================================================ */
  const heartChars = ['❤️', '💖', '💕', '💗', '🤍', '💓'];

  function createHearts() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < HEART_COUNT; i++) {
      const heart = document.createElement('div');
      heart.classList.add('floating-heart');
      heart.textContent = heartChars[Math.floor(Math.random() * heartChars.length)];

      heart.style.left = Math.random() * 100 + '%';
      heart.style.fontSize = (Math.random() * 14 + 12) + 'px';

      const duration = Math.random() * 8 + 9;
      const delay    = Math.random() * 16;
      heart.style.animationDuration = duration + 's';
      heart.style.animationDelay    = -delay + 's';

      heart.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
      heart.style.setProperty('--rot', (Math.random() * 40 - 20) + 'deg');

      fragment.appendChild(heart);
    }
    heartContainer.appendChild(fragment);
  }

  /* ============================================================
     ۳. کاغذرنگی (Confetti)
     ============================================================ */
  const ctx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiAnimId = null;
  let lastTime = 0;
  const COLORS = ['#e63946', '#ff6b8a', '#ff8fa3', '#ffb3c1', '#ffd700', '#ffffff', '#ff4d6d', '#c9184a'];

  function resizeCanvas() {
    confettiCanvas.width  = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function createConfettiPiece() {
    const w = window.innerWidth;
    return {
      x: Math.random() * w,
      y: -20 - Math.random() * 80,
      w: Math.random() * 8 + 5,
      h: Math.random() * 6 + 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 1.8,
      vy: Math.random() * 2.2 + 1.8,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.18,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.03 + 0.015,
      swayAmp: Math.random() * 1.2 + 0.4,
      opacity: Math.random() * 0.5 + 0.5
    };
  }

  function spawnConfetti(amount) {
    for (let i = 0; i < amount; i++) {
      confettiPieces.push(createConfettiPiece());
    }
    if (!confettiAnimId) {
      lastTime = performance.now();
      confettiAnimId = requestAnimationFrame(updateConfetti);
    }
  }

  function updateConfetti(now) {
    const dt = Math.min(now - lastTime, 50) / 16.67;
    lastTime = now;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.sway += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.sway) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;

      if (p.y > confettiCanvas.height + 30) {
        confettiPieces.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(updateConfetti);
    } else {
      confettiAnimId = null;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ============================================================
     ۴. موسیقی — پخش بدون دکمه، قطع‌نشدنی
     ============================================================ */
  let musicStarted = false;

  function startMusic() {
    if (musicStarted) return;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => { musicStarted = true; })
        .catch(() => { musicStarted = false; });
    }
  }

  // تلاش برای پخش خودکار (اکثر مرورگرها مسدود می‌کنن)
  // سپس با اولین تعامل کاربر، پخش می‌شه
  function initMusicUnlock() {
    bgMusic.volume = 0.55;
    startMusic();

    const unlock = () => {
      startMusic();
      // بعد از شروع موفق، لیسنرها رو پاک کن
      if (musicStarted) {
        document.removeEventListener('click', unlock);
        document.removeEventListener('touchstart', unlock);
        document.removeEventListener('keydown', unlock);
        document.removeEventListener('scroll', unlock);
      }
    };

    document.addEventListener('click', unlock, { passive: true });
    document.addEventListener('touchstart', unlock, { passive: true });
    document.addEventListener('keydown', unlock, { passive: true });
    document.addEventListener('scroll', unlock, { passive: true });
  }

  /* ============================================================
     ۵. راه‌اندازی جشن
     ============================================================ */
  function startCelebration() {
    spawnConfetti(160);
    setTimeout(() => spawnConfetti(90), 700);
    setTimeout(() => spawnConfetti(70), 1500);
    setTimeout(() => spawnConfetti(50), 2600);

    setInterval(() => {
      if (confettiPieces.length < 60) spawnConfetti(8);
    }, 3500);
  }

  /* ============================================================
     ۶. مقداردهی اولیه
     ============================================================ */
  function init() {
    resizeCanvas();
    createBalloons();
    createHearts();
    initMusicUnlock();
    startCelebration();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 200);
    });

    bgMusic.addEventListener('error', () => {
      console.warn('فایل موسیقی assets/birthday.mp3 یافت نشد یا قابل پخش نیست.');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();