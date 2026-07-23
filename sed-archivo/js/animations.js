/**
 * animations.js
 * Modulo de animaciones para la carpeta interactiva.
 * Handles: opening, closing, and revealing assets.
 */

export const Animations = (() => {

  /**
   * Animates the folder opening.
   * @param {HTMLElement} container - #folder-container
   * @param {HTMLImageElement} folderImg - #folder
   * @param {string} openSrc - Path to CarpetaAbierta.png
   * @returns {Promise} - Resuelve al terminar la animacion
   */
  function openFolder(container, folderImg, openSrc) {
    return new Promise((resolve) => {
      container.style.transition = `transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)`;
      container.style.transform = `translateY(-12px) scale(1.04) rotateX(-6deg)`;

      setTimeout(() => {
        folderImg.src = openSrc;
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
   * Animates the folder closing.
   * @param {HTMLElement} container
   * @param {HTMLImageElement} folderImg
   * @param {string} closedSrc - Path to CarpetaCerrada.png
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
   * Muestra los assets con animacion de entrada escalonada.
   * @param {HTMLElement} assetsContainer - #assets-container
   */
  function showAssets(assetsContainer) {
    assetsContainer.classList.add('visible');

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
      const assets = assetsContainer.querySelectorAll('.asset-item');
      assets.forEach(el => {
        el.style.animation = '';
      });
      setTimeout(resolve, 400);
    });
  }

  /**
   * Animacion de pagina inicial: fade-in suave.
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

  return { openFolder, closeFolder, showAssets, hideAssets, initEntrance };
})();
