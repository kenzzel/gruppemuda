// Global Smooth Scroll (Inertial Wheel + Smooth Anchor Offset)
(() => {
  const HEADER_OFFSET = 88;
  const EASE = 0.11; // Makin kecil makin lembut (0.08 - 0.15)
  const WHEEL_MULTIPLIER = 1.0;

  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let rafId = null;
  let isAnimating = false;

  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const isOverlayOpen = () => {
    const profileModal = document.getElementById("global-member-profile");
    const introOverlay = document.getElementById("site-intro-overlay");
    const mobileNav = document.querySelector(".topbar nav.is-open");
    return (
      (profileModal && !profileModal.classList.contains("hidden")) ||
      Boolean(introOverlay) ||
      Boolean(mobileNav)
    );
  };

  // Cek apakah kursor berada di dalam elemen yang punya scroll sendiri (chat, tabel, menu)
  const hasScrollableParent = el => {
    let node = el;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = window.getComputedStyle(node);
      const overflowY = style.overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        node.scrollHeight > node.clientHeight
      ) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  };

  const stopAnimation = () => {
    isAnimating = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    currentY = window.scrollY;
    targetY = window.scrollY;
  };

  const step = () => {
    const maxScroll = getMaxScroll();
    targetY = Math.max(0, Math.min(targetY, maxScroll));
    const diff = targetY - currentY;

    if (Math.abs(diff) < 0.4) {
      currentY = targetY;
      window.scrollTo(0, Math.round(currentY));
      isAnimating = false;
      rafId = null;
      return;
    }

    currentY += diff * EASE;
    window.scrollTo(0, currentY);
    rafId = requestAnimationFrame(step);
  };

  const startAnimation = () => {
    if (!isAnimating) {
      currentY = window.scrollY;
      isAnimating = true;
      rafId = requestAnimationFrame(step);
    }
  };

  // Smooth mouse-wheel / trackpad scroll
  window.addEventListener(
    "wheel",
    e => {
      if (e.ctrlKey || isOverlayOpen() || hasScrollableParent(e.target)) return;
      e.preventDefault();
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY += e.deltaY * WHEEL_MULTIPLIER;
      targetY = Math.max(0, Math.min(targetY, getMaxScroll()));
      startAnimation();
    },
    { passive: false }
  );

  // Sinkronkan posisi jika user pakai touch screen, scrollbar manual, atau keyboard
  window.addEventListener("touchstart", stopAnimation, { passive: true });
  window.addEventListener("mousedown", e => {
    if (e.clientX >= document.documentElement.clientWidth) stopAnimation();
  });
  window.addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
      stopAnimation();
    }
  });
  window.addEventListener(
    "scroll",
    () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    },
    { passive: true }
  );

  // Smooth jump untuk semua tautan #anchor (misal #shop, #missions, #gifts, #history)
  document.addEventListener("click", e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;

    e.preventDefault();
    const top = targetEl.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    targetY = Math.max(0, Math.min(top, getMaxScroll()));
    history.pushState(null, "", hash);
    startAnimation();
  });
})();
