# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Project overview

SED Archivo Central is a vanilla JS + Firebase editorial platform with role-based access. It uses ES modules with import maps (no build step). Firebase SDK v10.12.0 is resolved via import map in each HTML page's `<head>`.

## Running locally

```bash
npx serve .
# or
python3 -m http.server 8080
# or (recommended, requires firebase-tools)
firebase serve
```

There is no build step, no npm install, and no bundler.

## Firebase setup

Credentials are in [firebase-config.js](firebase-config.js) (root). Uses Realtime Database (not Firestore). First admin must be bootstrapped manually: register normally, then set `role: "admin"` directly in Firebase Realtime Database Console → `users/{uid}`.

## Architecture

The app is a multi-page static site. Each HTML page loads scripts via `<script type="module">`. There is no SPA router.

**Module dependency flow:**

```
firebase-config.js          ← exports: auth, db
    └── services/authService.js  ← Firebase Auth wrapper, onAuthChange
    └── services/userService.js  ← RTDB user CRUD
    └── middleware/authGuard.js  ← auth guard, role checks, waitForAuth
    └── auth.js             ← barrel: exports convenience wrappers
    └── role-manager.js     ← setUserRole, getAllUsers
    └── newspaper.js        ← article CRUD (localStorage fallback)
    └── comments.js         ← comment CRUD (localStorage fallback)
    └── admin.js            ← admin panel: stats, user management
```

**Landing page** ([index.html](index.html)) orchestrated by [js/main.js](js/main.js), which imports [js/animations.js](js/animations.js) and [js/interactions.js](js/interactions.js). The folder open/close animation drives navigation to sub-sections.

**Auth state** flows through `services/authService.js` → `middleware/authGuard.js`. All modules call `waitForAuth()` (returns Promise) to wait for profile resolution. `requireRole()` handles redirect on insufficient access.

**Page protection** is done client-side via `requireRole()` in `middleware/authGuard.js` — RTDB security rules are the real enforcement layer.

## RTDB paths

| Path | Key fields |
|---|---|
| `users/{uid}` | uid, name, email, role (`user`/`journalist`/`admin`), createdAt, lastLogin |
| `newspaper_pages/{id}` | slug, title, summary, content, authorUid, authorName, published, createdAt, updatedAt |
| `comments/{id}` | articleId, userUid, userName, content, createdAt |

## Role system

Three roles: `user`, `journalist`, `admin`. Helpers live in [js/middleware/authGuard.js](js/middleware/authGuard.js). Role changes go through [js/role-manager.js](js/role-manager.js) and are enforced by RTDB security rules server-side.

## Article editor

[news/editor.html](news/editor.html) uses Quill.js (loaded from CDN). Its inline module initializes Quill, handles form submit, and reads `?id=` from the URL to distinguish create vs. edit mode.

## Import map

Every HTML page that loads modules includes this import map in `<head>`:

```html
<script type="importmap">
{
  "imports": {
    "firebase/app": "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js",
    "firebase/auth": "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js",
    "firebase/database": "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js"
  }
}
</script>
```

This allows all JS files to use `import { ... } from "firebase/..."` (npm-style imports) while still loading from CDN at runtime.

## Key auth flow

1. Page loads → `<script type="module">` runs
2. `authGuard.js` registers `onAuthChange` callback (from `authService.js`)
3. `authService.js` calls `onAuthStateChanged(auth, ...)` — waits for Firebase to determine session
4. When session resolves, `onAuthChange` fires with profile (or null)
5. `authGuard.js` resolves `waitForAuth()` promise with the profile value
6. Pages that called `await requireRole(['admin'])` now get the profile and proceed or redirect
