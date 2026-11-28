(() => {
  if (window.__FPS_RUBL_FX_LOADED__) return;
  window.__FPS_RUBL_FX_LOADED__ = true;

  const STYLE_ID = 'fps-rubl-fx-styles';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      @keyframes fxFadeSlideIn {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.99);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes fxPulseMetric {
        0% {
          box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.35);
          transform: translateY(0);
        }
        45% {
          box-shadow: 0 0 0 6px rgba(74, 222, 128, 0);
          transform: translateY(-1px);
        }
        100% {
          box-shadow: 0 0 0 0 rgba(74, 222, 128, 0);
          transform: translateY(0);
        }
      }

      button,
      [role="button"],
      .btn {
        transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
                    box-shadow 180ms ease,
                    background-color 180ms ease,
                    border-color 180ms ease,
                    opacity 180ms ease;
        will-change: transform;
      }

      button:active,
      [role="button"]:active,
      .btn:active {
        transform: scale(0.96);
      }

      .fx-metric-updated {
        animation: fxPulseMetric 420ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .fx-reveal {
        animation: fxFadeSlideIn 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function pulseContainer(el) {
    const card = el?.closest?.('section, article, .card, .panel, .box, [class*="card"], [class*="stat"], [class*="result"]') || el;
    if (!card || card === document.body || card === document.documentElement) return;
    card.classList.remove('fx-metric-updated');
    void card.offsetWidth;
    card.classList.add('fx-metric-updated');
  }

  function observeMetrics() {
    const targets = Array.from(document.querySelectorAll('*')).filter((el) => {
      if (el.children.length > 0) return false;
      const t = (el.textContent || '').trim();
      return /FPS|₽|Остаток|Цена сборки|Платформа|Баланс/i.test(t) || t === '—';
    });

    const watchedParents = new Set();
    targets.forEach((leaf) => {
      const container = leaf.closest('div, section, article, li, tr') || leaf.parentElement;
      if (container && !watchedParents.has(container) && container !== document.body) {
        watchedParents.add(container);
      }
    });

    if (watchedParents.size === 0) return;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData' || m.type === 'childList') {
          const targetEl = m.target.nodeType === Node.TEXT_NODE ? m.target.parentElement : m.target;
          pulseContainer(targetEl);
        }
      }
    });

    watchedParents.forEach((node) => {
      observer.observe(node, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    });
  }

  function init() {
    document.body?.classList.add('fx-reveal');
    observeMetrics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
