/**
 * interactions.js
 * Modulo de interacciones: clicks, navegacion, tooltips de assets.
 */

export const Interactions = (() => {

  const ASSET_ROUTES = {
    'newspaper': './news/index.html',
    'projects':  './projects/index.html',
    'polaroid':  './gallery/index.html',
    'mapa':      './manifesto/index.html',
    'tarjeta':   './about/index.html',
  };

  /**
   * Registers all events for inner assets.
   * @param {NodeList|Array} assetEls - Elementos .asset-item
   * @param {Function} onNavigate - Callback(route) para navegar
   */
  function bindAssets(assetEls, onNavigate) {
    assetEls.forEach(el => {
      const key = el.dataset.asset;
      if (key === 'sobre') return;
      const route = ASSET_ROUTES[key];

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!route) return;

        el.style.transform = (el.dataset.baseTransform || '') + ' scale(0.9)';
        setTimeout(() => {
          el.style.transform = '';
          if (onNavigate) {
            onNavigate(route, el.dataset.label || key);
          } else {
            window.location.href = route;
          }
        }, 140);
      });

      el.dataset.baseTransform = window.getComputedStyle(el).transform === 'none'
        ? '' : window.getComputedStyle(el).transform;
    });
  }

  /**
   * Binds to the folder container (open/close toggle).
   * @param {HTMLElement} container
   * @param {Function} onToggle - Callback() al hacer click
   */
  function bindFolderToggle(container, onToggle) {
    container.addEventListener('click', () => {
      onToggle();
    });

    container.setAttribute('tabindex', '0');
    container.setAttribute('role', 'button');
    container.setAttribute('aria-label', 'Open archive');
    container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onToggle();
      }
    });
  }

  /**
   * Actualiza aria-label de la carpeta segun estado.
   * @param {HTMLElement} container
   * @param {boolean} isOpen
   */
  function updateFolderAria(container, isOpen) {
    container.setAttribute('aria-label', isOpen ? 'Close archive' : 'Open archive');
  }

  return { bindAssets, bindFolderToggle, updateFolderAria };
})();
