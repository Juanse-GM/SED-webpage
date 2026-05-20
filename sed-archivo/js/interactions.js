/**
 * interactions.js
 * Módulo de interacciones: clicks, navegación, tooltips de assets.
 */

export const Interactions = (() => {

  // Mapa de assets → rutas de navegación
  const ASSET_ROUTES = {
    'newspaper': './news/index.html',
    'polaroid':  './gallery/index.html',
    'mapa':      './manifesto/index.html',
    'tarjeta':   './about/index.html',
  };

  /**
   * Registra todos los eventos de los assets internos.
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

        // Pulso visual
        el.style.transform = (el.dataset.baseTransform || '') + ' scale(0.9)';
        setTimeout(() => {
          el.style.transform = '';
          if (onNavigate) {
            onNavigate(route, el.dataset.label || key);
          } else {
            showNavFeedback(el.dataset.label || key, route);
          }
        }, 140);
      });

      // Guardar transform base para rotaciones
      el.dataset.baseTransform = window.getComputedStyle(el).transform === 'none'
        ? '' : window.getComputedStyle(el).transform;
    });
  }

  /**
   * Feedback visual de navegación.
   * Navega a la ruta real con window.location.href.
   */
  function showNavFeedback(label, route) {
    // Navegación real a la página
    window.location.href = route;
  }

  /**
   * Bind al contenedor de la carpeta (toggle abierto/cerrado).
   * @param {HTMLElement} container
   * @param {Function} onToggle - Callback() al hacer click
   */
  function bindFolderToggle(container, onToggle) {
    container.addEventListener('click', () => {
      onToggle();
    });

    // Accesibilidad: teclado
    container.setAttribute('tabindex', '0');
    container.setAttribute('role', 'button');
    container.setAttribute('aria-label', 'Abrir archivo');
    container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onToggle();
      }
    });
  }

  /**
   * Actualiza aria-label de la carpeta según estado.
   * @param {HTMLElement} container
   * @param {boolean} isOpen
   */
  function updateFolderAria(container, isOpen) {
    container.setAttribute('aria-label', isOpen ? 'Cerrar archivo' : 'Abrir archivo');
  }

  return { bindAssets, bindFolderToggle, updateFolderAria, showNavFeedback };
})();
