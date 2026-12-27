/* ==========================================================================
   Sakamans (السكمنص) — Interactive UI Controller
   Theme toggle, Mobile drawer, Scroll progress, Reveal, FAQ, Lightbox
   ========================================================================== */
(function () {
  'use strict';

  // 1. Theme Toggle (Dark default, persisted in localStorage)
  const THEME_KEY = 'sakamans_theme';
  function applyTheme(theme) {
    const isLight = theme === 'light';
    document.documentElement.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('light-theme', isLight);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      btn.textContent = isLight ? '🌙' : '☀️';
    });
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    }
  } catch (_) {}

  document.addEventListener('DOMContentLoaded', () => {
    const current = document.documentElement.classList.contains('light-theme') ? 'light' : 'dark';
    applyTheme(current);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = document.documentElement.classList.contains('light-theme') ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
      });
    });

    // 2. Scroll Progress Bar
    const progress = document.querySelector('.scroll-progress');
    if (progress) {
      window.addEventListener('scroll', () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
        progress.style.width = pct + '%';
      }, { passive: true });
    }

    // 3. Mobile Drawer Menu
    const drawer = document.querySelector('.mobile-drawer');
    document.querySelectorAll('[data-drawer-open]').forEach((btn) => {
      btn.addEventListener('click', () => drawer && drawer.classList.add('open'));
    });
    document.querySelectorAll('[data-drawer-close]').forEach((btn) => {
      btn.addEventListener('click', () => drawer && drawer.classList.remove('open'));
    });
    if (drawer) {
      drawer.addEventListener('click', (e) => {
        if (e.target === drawer) drawer.classList.remove('open');
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => drawer.classList.remove('open'));
      });
    }

    // 4. FAQ Accordion
    document.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const answer = item.querySelector('.faq-a');
        const isOpen = item.classList.contains('open');

        // Close siblings
        item.parentElement.querySelectorAll('.faq-item.open').forEach((other) => {
          if (other !== item) {
            other.classList.remove('open');
            other.querySelector('.faq-a').style.maxHeight = null;
          }
        });

        item.classList.toggle('open', !isOpen);
        answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
      });
    });

    // 5. Screenshot Lightbox
    const lightbox = document.querySelector('.lightbox');
    if (lightbox) {
      const lbImg = lightbox.querySelector('img');
      document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
        el.addEventListener('click', () => {
          lbImg.src = el.getAttribute('data-lightbox-src');
          lbImg.alt = el.getAttribute('data-lightbox-alt') || 'Sakamans App';
          lightbox.classList.add('open');
        });
      });
      const closeLb = () => lightbox.classList.remove('open');
      lightbox.querySelector('.lightbox-close')?.addEventListener('click', closeLb);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLb();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLb();
      });
    }

    // 7. Pricing Billing Toggle (Annual / Monthly)
    const toggleBtns = document.querySelectorAll('[data-billing-cycle]');
    if (toggleBtns.length) {
      function setCycle(cycle) {
        toggleBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-billing-cycle') === cycle));
        document.querySelectorAll('[data-price-annual][data-price-monthly]').forEach((el) => {
          el.textContent = cycle === 'annual' ? el.getAttribute('data-price-annual') : el.getAttribute('data-price-monthly');
        });
        document.querySelectorAll('[data-note-annual][data-note-monthly]').forEach((el) => {
          el.textContent = cycle === 'annual' ? el.getAttribute('data-note-annual') : el.getAttribute('data-note-monthly');
        });
      }
      toggleBtns.forEach((btn) => {
        btn.addEventListener('click', () => setCycle(btn.getAttribute('data-billing-cycle')));
      });
      setCycle('annual');
    }

    // 6. Scroll Reveal Observer
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('visible'));
    }
  });
})();
