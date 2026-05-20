/**
 * comments.js
 * Sistema de comentarios por artículo.
 * Almacenamiento: localStorage (sin base de datos).
 */

import { getCurrentUser } from './auth.js';

const KEY = 'sed_comments';

function _getAll() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

function _saveAll(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addComment(articleId, content) {
  const me = getCurrentUser();
  if (!me) throw new Error('Debes identificarte para comentar');
  const trimmed = content?.trim();
  if (!trimmed) throw new Error('El comentario no puede estar vacío');

  const comment = {
    id:        String(Date.now()),
    articleId,
    userUid:   me.name,
    userName:  me.name,
    content:   trimmed,
    createdAt: new Date().toISOString(),
  };
  const list = _getAll();
  list.push(comment);
  _saveAll(list);
  return comment;
}

export function editComment(commentId, newContent) {
  const list = _getAll();
  const idx  = list.findIndex(c => c.id === commentId);
  if (idx === -1) throw new Error('Comentario no encontrado');
  list[idx].content   = newContent.trim();
  list[idx].updatedAt = new Date().toISOString();
  _saveAll(list);
}

export function deleteComment(commentId) {
  _saveAll(_getAll().filter(c => c.id !== commentId));
}

export function getComments(articleId) {
  return _getAll()
    .filter(c => c.articleId === articleId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
