# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Project overview

SED Archivo Central is a vanilla JS + Firebase editorial platform with role-based access. It uses ES modules loaded directly from CDN (no build step). Firebase SDK v10.12.0 is imported via `https://www.gstatic.com/firebasejs/...` URLs.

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

Before the app works, put real credentials in [js/firebase-config.js](js/firebase-config.js) (currently has placeholder strings). First admin must be bootstrapped manually: register normally, then set `role: "admin"` directly in Firestore Console → `users/{uid}`.

## Architecture

The app is a multi-page static site. Each HTML page loads scripts via `<script type="module">`. There is no SPA router.

**Module dependency flow:**

```
firebase-config.js          ← exports: auth, db, storage
    └── auth.js             ← exports: registerUser, loginUser, logoutUser,
    │                                  getCurrentUser, onAuthChange, waitForAuth
    └── permissions.js      ← exports: isAdmin, isJournalist, canEditNews, requireRole
         └── role-manager.js ← exports: getUserRole, setUserRole, getAllUsers
         └── newspaper.js    ← CRUD for newspaper_pages collection
         └── comments.js     ← CRUD for comments collection
         └── admin.js        ← loads users + stats for admin panel
         └── ui-auth.js      ← DOM sync: initAuthUI, protectPage, bindLogout
```

**Landing page** ([index.html](index.html)) orchestrated by [js/main.js](js/main.js), which imports [js/animations.js](js/animations.js) and [js/interactions.js](js/interactions.js). The folder open/close animation drives navigation to sub-sections.

**Auth state** lives in `auth.js` as module-level `_currentUser`/`_currentProfile`. All other modules call `getCurrentUser()` synchronously; pages that need to wait for Firebase Auth resolution call `waitForAuth()` (returns a promise).

**Page protection** is done client-side via `protectPage(roles)` in `ui-auth.js` — Firestore security rules are the real enforcement layer.

## Firestore collections

| Collection | Key fields |
|---|---|
| `users` | uid, name, email, role (`user`/`journalist`/`admin`), createdAt, lastLogin |
| `newspaper_pages` | slug, title, summary, content, authorUid, authorName, published, createdAt, updatedAt |
| `comments` | articleId, userUid, userName, content, createdAt |

## Role system

Three roles: `user`, `journalist`, `admin`. Helpers live in [js/permissions.js](js/permissions.js). Role changes go through [js/role-manager.js](js/role-manager.js) and are enforced by Firestore security rules server-side.

## Article editor

[news/editor.html](news/editor.html) uses Quill.js (loaded from CDN). [js/editor.js](js/editor.js) initializes Quill, handles form submit, and reads `?id=` from the URL to distinguish create vs. edit mode.
