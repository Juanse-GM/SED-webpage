/**
 * animations.js
 * Módulo de animaciones para la carpeta interactiva.
 * Maneja: apertura, cierre y reveal de assets.
 */

export const Animations = (() => {

  /**
   * Anima la apertura de la carpeta.
   * @param {HTMLElement} container - #folder-container
   * @param {HTMLImageElement} folderImg - #folder
   * @param {string} openSrc - Ruta a CarpetaAbierta.png
   * @returns {Promise} - Resuelve al terminar la animación
   */
  function openFolder(container, folderImg, openSrc) {
    return new Promise((resolve) => {
      // Fase 1: levantar y escalar
      container.style.transition = `transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)`;
      container.style.transform = `translateY(-12px) scale(1.04) rotateX(-6deg)`;

      setTimeout(() => {
        // Cambiar imagen al punto medio de la animación
        folderImg.src = openSrc;

        // Fase 2: asentar
        container.style.transform = `translateY(0) scale(1) rotateX(0deg)`;

        setTimeout(() => {
          container.style.transition = '';
          container.style.transform = '';
          resolve();
        }, 350);
      }, 300);
    });
  }

  /**
   * Anima el cierre de la carpeta.
   * @param {HTMLElement} container
   * @param {HTMLImageElement} folderImg
   * @param {string} closedSrc - Ruta a CarpetaCerrada.png
   * @returns {Promise}
   */
  function closeFolder(container, folderImg, closedSrc) {
    return new Promise((resolve) => {
      container.style.transition = `transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)`;
      container.style.transform = `scale(0.97) rotateX(4deg)`;

      setTimeout(() => {
        folderImg.src = closedSrc;
        container.style.transform = `translateY(-4px) scale(1) rotateX(0deg)`;

        setTimeout(() => {
          container.style.transition = '';
          container.style.transform = '';
          resolve();
        }, 320);
      }, 250);
    });
  }

  /**
   * Muestra los assets con animación de entrada escalonada.
   * @param {HTMLElement} assetsContainer - #assets-container
   */
  function showAssets(assetsContainer) {
    assetsContainer.classList.add('visible');

    // Limpiar la animación al terminar para que :hover pueda sobrescribir transform
    const assets = assetsContainer.querySelectorAll('.asset-item');
    assets.forEach(el => {
      const handler = () => {
        el.style.animation = 'none';
        el.removeEventListener('animationend', handler);
      };
      el.addEventListener('animationend', handler);
    });
  }

  /**
   * Oculta los assets con fade out.
   * @param {HTMLElement} assetsContainer
   * @returns {Promise}
   */
  function hideAssets(assetsContainer) {
    return new Promise((resolve) => {
      assetsContainer.classList.remove('visible');
      // Limpiar inline animation para que pueda reproducirse al reabrir
      const assets = assetsContainer.querySelectorAll('.asset-item');
      assets.forEach(el => {
        el.style.animation = '';
      });
      setTimeout(resolve, 400);
    });
  }

  /**
   * Anima un asset individual al hacer click (pequeño pulso).
   * @param {HTMLElement} assetEl
   */
  function pulseAsset(assetEl) {
    const baseTransform = window.getComputedStyle(assetEl).transform;
    assetEl.style.transition = 'transform 0.15s ease';
    assetEl.style.transform = `${assetEl.dataset.baseTransform || ''} scale(0.9)`;
    setTimeout(() => {
      assetEl.style.transform = '';
      assetEl.style.transition = '';
    }, 150);
  }

  /**
   * Animación de página inicial: fade-in suave.
   */
  function initEntrance() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.6s ease';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.style.opacity = '1';
      });
    });
  }

  return { openFolder, closeFolder, showAssets, hideAssets, pulseAsset, initEntrance };
})();
