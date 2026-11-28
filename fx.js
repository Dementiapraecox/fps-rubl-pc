(() => {
  if (window.__FPS_RUBL_FX_LOADED__) return;
  window.__FPS_RUBL_FX_LOADED__ = true;

  const STYLE_ID = 'fps-rubl-fx-styles';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      @keyframes fxCardIn {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes fxMetricPulse {
        0% {
          box-shadow: 0 0 0 0 rgba(0, 230, 118, 0.35);
        }
        55% {
          box-shadow: 0 0 0 6px rgba(0, 230, 118, 0);
        }
        100% {
          box-shadow: 0 0 0 0 rgba(0, 230, 118, 0);
        }
      }

      .fx-card-in {
        animation: fxCardIn 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .fx-metric-updated {
        animation: fxMetricPulse 420ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      @media (prefers-reduced-motion: reduce) {
        .fx-card-in,
        .fx-metric-updated {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function pulse(el) {
    if (!el) return;
    el.classList.remove('fx-metric-updated');
    void el.offsetWidth;
    el.classList.add('fx-metric-updated');
  }

  function animatePartsList() {
    const cards = document.querySelectorAll('#partsList .part-card');
    cards.forEach((card, idx) => {
      card.classList.remove('fx-card-in');
      card.style.animationDelay = `${Math.min(idx * 28, 200)}ms`;
      void card.offsetWidth;
      card.classList.add('fx-card-in');
    });
  }

  function bindRenderHook() {
    if (typeof window.renderBuild === 'function' && !window.renderBuild.__fxWrapped) {
      const origRender = window.renderBuild;
      const wrapped = function (...args) {
        const res = origRender.apply(this, args);
        document.querySelectorAll('.kpi, .split-card').forEach(pulse);
        animatePartsList();
        return res;
      };
      wrapped.__fxWrapped = true;
      window.renderBuild = wrapped;
    }
  }

  function init() {
    bindRenderHook();
    animatePartsList();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
