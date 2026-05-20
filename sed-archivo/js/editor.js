/**
 * editor.js
 * Inicializa Quill.js y gestiona el formulario del editor de artículos.
 */

import { createArticle, updateArticle, getArticleById } from './newspaper.js';
import { waitForAuth } from './auth.js';
import { canEditNews } from './permissions.js';

let quill = null;

/**
 * Inicializa el editor Quill en el elemento dado.
 * @param {string} selector - CSS selector del contenedor
 */
export function initQuill(selector = '#editor-container') {
  quill = new Quill(selector, {
    theme: 'snow',
    placeholder: 'Escribe el contenido del artículo...',
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link', 'image', 'blockquote'],
        ['clean'],
      ],
    },
  });
  return quill;
}

/**
 * Obtiene el contenido HTML del editor.
 */
export function getEditorContent() {
  return quill ? quill.root.innerHTML : '';
}

/**
 * Carga contenido existente en el editor (para edición).
 * @param {string} html
 */
export function setEditorContent(html) {
  if (quill) quill.root.innerHTML = html || '';
}

/**
 * Maneja el submit del formulario del editor.
 * Detecta si es creación o edición por parámetro ?id= en la URL.
 */
export async function handleEditorSubmit(e) {
  e.preventDefault();

  const profile = await waitForAuth();
  if (!profile || !canEditNews()) {
    showMsg('Sin permiso para publicar artículos', true);
    return;
  }

  const title     = document.getElementById('article-title')?.value.trim();
  const summary   = document.getElementById('article-summary')?.value.trim();
  const published = document.getElementById('article-published')?.checked ?? false;
  const content   = getEditorContent();

  if (!title || !summary || !content) {
    showMsg('Completa todos los campos', true);
    return;
  }

  const btn = document.getElementById('btn-publish');
  if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }

  try {
    const params     = new URLSearchParams(window.location.search);
    const editId     = params.get('id');

    if (editId) {
      await updateArticle(editId, { title, summary, content, published });
      showMsg('Artículo actualizado');
    } else {
      const id = await createArticle({ title, summary, content, published });
      showMsg('Artículo publicado');
      // Redirigir al artículo nuevo
      setTimeout(() => { window.location.href = `/news/index.html`; }, 1200);
    }
  } catch (err) {
    showMsg(err.message, true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Publicar'; }
  }
}

/**
 * Carga un artículo existente para editar.
 * Lee ?id= de la URL.
 */
export async function loadArticleForEdit() {
  const params = new URLSearchParams(window.location.search);
  const id     = params.get('id');
  if (!id) return;

  const article = await getArticleById(id);
  if (!article) return;

  const titleInput    = document.getElementById('article-title');
  const summaryInput  = document.getElementById('article-summary');
  const publishedChk  = document.getElementById('article-published');

  if (titleInput)   titleInput.value      = article.title;
  if (summaryInput) summaryInput.value    = article.summary;
  if (publishedChk) publishedChk.checked = article.published;

  setEditorContent(article.content);

  const heading = document.getElementById('editor-heading');
  if (heading) heading.textContent = 'Editar Artículo';
}

function showMsg(text, isError = false) {
  const el = document.getElementById('editor-message');
  if (!el) return;
  el.textContent  = text;
  el.className    = `editor-message ${isError ? 'error' : 'success'}`;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}
