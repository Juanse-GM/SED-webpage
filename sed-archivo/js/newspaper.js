import { getCurrentProfile } from './middleware/authGuard.js';

const KEY = 'sed_articles';

function _getAll() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

function _saveAll(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function _slugify(title) {
  return title.toLowerCase()
    .replace(/[áàä]/g,'a').replace(/[éèë]/g,'e')
    .replace(/[íìï]/g,'i').replace(/[óòö]/g,'o')
    .replace(/[úùü]/g,'u').replace(/ñ/g,'n')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

export function createArticle({ title, summary, content, images = [], published = true }) {
  const me = getCurrentProfile();
  const article = {
    id:         String(Date.now()),
    slug:       _slugify(title),
    title,
    summary,
    content,
    images,
    authorName: me?.name || 'Anonymous',
    published,
    createdAt:  new Date().toISOString(),
    updatedAt:  new Date().toISOString(),
  };
  const list = _getAll();
  list.unshift(article);
  _saveAll(list);
  return article.id;
}

export function updateArticle(id, updates) {
  const list = _getAll();
  const idx  = list.findIndex(a => a.id === id);
  if (idx === -1) throw new Error('Article not found');
  if (updates.title) updates.slug = _slugify(updates.title);
  list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
  _saveAll(list);
}

export function deleteArticle(id) {
  _saveAll(_getAll().filter(a => a.id !== id));
}

export function getArticles() {
  const me   = getCurrentProfile();
  const list = _getAll();
  if (me?.role === 'admin') return list;
  return list.filter(a => a.published);
}

export function getArticleById(id) {
  return _getAll().find(a => a.id === id) || null;
}


