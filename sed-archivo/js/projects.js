import { ref, get, push, set, update, remove } from "firebase/database";
import { db } from '../firebase-config.js';
import { getCurrentProfile } from './middleware/authGuard.js';

const TEAM = ['jo', 'peter', 'oliver', 'agathe', 'neha', 'annalisa', 'valentina', 'mariana', 'juanse', 'marita'];

export function getTeamMembers() {
  return [...TEAM];
}

function _personKey(name) {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}

export async function createProject({ personName, title, elements = [], published = true }) {
  const me = getCurrentProfile();
  if (!me) throw new Error('You must be logged in');
  const key = _personKey(personName);
  const projectRef = push(ref(db, `projects/${key}`));
  const id = projectRef.key;
  const now = new Date().toISOString();
  const project = {
    id,
    personName: key,
    title,
    elements,
    authorUid: me.uid,
    authorName: me.name,
    published,
    createdAt: now,
    updatedAt: now,
  };
  await set(projectRef, project);
  return id;
}

export async function updateProject(personName, projectId, updates) {
  const key = _personKey(personName);
  updates.updatedAt = new Date().toISOString();
  await update(ref(db, `projects/${key}/${projectId}`), updates);
}

export async function deleteProject(personName, projectId) {
  const key = _personKey(personName);
  await remove(ref(db, `projects/${key}/${projectId}`));
}

export async function getProjectsByPerson(personName) {
  const key = _personKey(personName);
  const snap = await get(ref(db, `projects/${key}`));
  if (!snap.exists()) return [];
  const data = snap.val();
  const me = getCurrentProfile();
  return Object.entries(data)
    .map(([id, p]) => ({ ...p, id }))
    .filter(p => me?.role === 'admin' || me?.role === 'journalist' || p.published)
    .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
}

export async function getAllProjects() {
  const snap = await get(ref(db, 'projects'));
  if (!snap.exists()) return [];
  const data = snap.val();
  const me = getCurrentProfile();
  const all = [];
  for (const [personName, projects] of Object.entries(data)) {
    for (const [id, p] of Object.entries(projects)) {
      all.push({ ...p, id, personName });
    }
  }
  return all
    .filter(p => me?.role === 'admin' || me?.role === 'journalist' || p.published)
    .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
}

export async function getProjectById(personName, projectId) {
  const key = _personKey(personName);
  const snap = await get(ref(db, `projects/${key}/${projectId}`));
  if (!snap.exists()) return null;
  return { id: projectId, ...snap.val() };
}
