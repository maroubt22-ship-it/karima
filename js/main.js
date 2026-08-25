// ============================================
// KARIMA — Site Anniversaire — Interactions
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Hero particles ---------- */
  const particleContainer = document.querySelector('.hero-particles');
  if (particleContainer) {
    const count = window.innerWidth < 600 ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'hero-particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (12 + Math.random() * 10) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      p.style.opacity = 0.2 + Math.random() * 0.4;
      particleContainer.appendChild(p);
    }
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => io.observe(el));

  /* ---------- Progress bar ---------- */
  const progressBar = document.querySelector('.progress-bar');
  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Back to top ---------- */
  const backTop = document.querySelector('.back-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > window.innerHeight * 1.2) {
      backTop.classList.add('visible');
    } else {
      backTop.classList.remove('visible');
    }
  }, { passive: true });

  backTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Smooth scroll for hero CTA ---------- */
  document.querySelectorAll('[data-scroll-to]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.scrollTo);
      target?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- Music ---------- */
  const audio = document.getElementById('bg-music');
  const musicToggle = document.querySelector('.music-toggle');
  let musicPlaying = false;
  let userInteracted = false;

  function playMusic() {
    audio.play().then(() => {
      musicPlaying = true;
      musicToggle.classList.remove('paused');
    }).catch(() => {
      // autoplay blocked — wait for interaction
      musicPlaying = false;
      musicToggle.classList.add('paused');
    });
  }

  function pauseMusic() {
    audio.pause();
    musicPlaying = false;
    musicToggle.classList.add('paused');
  }

  // Try autoplay on load (muted trick not needed since it's soft & user-toggleable)
  musicToggle.classList.add('paused');

  musicToggle.addEventListener('click', () => {
    userInteracted = true;
    if (musicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  // Attempt gentle autoplay on first scroll/click anywhere, once
  function tryAutoplayOnce() {
    if (!userInteracted && !musicPlaying) {
      playMusic();
    }
    window.removeEventListener('click', tryAutoplayOnce);
    window.removeEventListener('scroll', tryAutoplayOnce);
  }
  window.addEventListener('click', tryAutoplayOnce, { once: true });
  window.addEventListener('scroll', tryAutoplayOnce, { once: true });

  /* ---------- Letter modal ---------- */
  const openLetterBtn = document.querySelector('.envelope-btn');
  const letterOverlay = document.querySelector('.letter-overlay');
  const closeLetterBtn = document.querySelector('.letter-close');

  function openLetter() {
    letterOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLetter() {
    letterOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  openLetterBtn?.addEventListener('click', openLetter);
  closeLetterBtn?.addEventListener('click', closeLetter);
  letterOverlay?.addEventListener('click', (e) => {
    if (e.target === letterOverlay) closeLetter();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLetter();
  });

  /* ---------- Confetti (premium, subtle) ---------- */
  const canvas = document.getElementById('confetti-canvas');
  const celebrationSection = document.querySelector('.celebration');
  let confettiFired = false;

  if (canvas && celebrationSection) {
    const ctx = canvas.getContext('2d');
    const colors = ['#C9A876', '#DDC8A0', '#E8D2CA', '#A8B49A', '#FAF6EF'];
    let particles = [];
    let animId = null;

    function resizeCanvas() {
      canvas.width = celebrationSection.offsetWidth;
      canvas.height = celebrationSection.offsetHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: -20,
        w: 5 + Math.random() * 5,
        h: 8 + Math.random() * 6,
        speedY: 1 + Math.random() * 1.8,
        speedX: (Math.random() - 0.5) * 1.2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0.7 + Math.random() * 0.3
      };
    }

    function animateConfetti() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      particles = particles.filter(p => p.y < canvas.height + 20);

      if (particles.length > 0) {
        animId = requestAnimationFrame(animateConfetti);
      }
    }

    function fireConfetti() {
      resizeCanvas();
      const isMobile = window.innerWidth < 600;
      const total = isMobile ? 45 : 80;
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          particles.push(createParticle());
          if (!animId) animateConfetti();
        }, i * 30);
      }
    }

    const confettiObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !confettiFired) {
          confettiFired = true;
          fireConfetti();
        }
      });
    }, { threshold: 0.4 });

    confettiObserver.observe(celebrationSection);
    window.addEventListener('resize', resizeCanvas);
  }

});
