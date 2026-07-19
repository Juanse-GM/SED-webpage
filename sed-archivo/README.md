# SED — Central Archive
### Interactive Editorial Platform · Firebase + Roles + CMS

---

## Project structure

`
sed-archivo/
├── index.html                  ← Landing page (interactive folder)
├── firestore.rules             ← Firestore security rules
├── README.md
│
├── pages/
│   ├── login.html
│   ├── register.html
│   └── profile.html
│
├── news/
│   ├── index.html              ← Article list + view + comments
│   └── editor.html             ← WYSIWYG editor (admin / journalist)
│
├── admin/
│   └── index.html              ← Admin panel (admin only)
│
├── about/index.html
├── gallery/index.html
├── manifesto/index.html
│
├── css/
│   ├── styles.css
│   ├── auth.css
│   ├── admin.css
│   └── editor.css
│
├── js/
│   ├── firebase-config.js      ← ⚙️  PUT YOUR CONFIG HERE
│   ├── auth.js
│   ├── role-manager.js
│   ├── permissions.js
│   ├── newspaper.js
│   ├── comments.js
│   ├── admin.js
│   ├── editor.js
│   ├── ui-auth.js
│   ├── animations.js
│   ├── interactions.js
│   └── main.js
│
└── assets/
    ├── CarpetaCerrada.png
    ├── CarpetaAbierta.png
    └── ...
`

---

## Step-by-step setup

### 1. Create Firebase project

1. Go to https://console.firebase.google.com
2. New project → name: sed-archivo
3. Disable Analytics if not needed

### 2. Enable Authentication

1. Build → Authentication → Get started
2. Sign-in method → Email/Password → Enable → Save

### 3. Create Firestore

1. Build → Firestore Database → Create database
2. Production mode → eur3 region → Done

### 4. Apply security rules

1. Firestore → Rules tab
2. Copy the contents of irestore.rules and paste
3. Publish

### 5. Register the web app and get config

1. Project → </> icon (Web) → name: sed-web
2. Copy the firebaseConfig object
3. Paste it in js/firebase-config.js

`js
const firebaseConfig = {
  apiKey:            "AIzaSy...",
  authDomain:        "sed-archivo.firebaseapp.com",
  projectId:         "sed-archivo",
  storageBucket:     "sed-archivo.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123...:web:abc..."
};
`

### 6. Create the first admin

1. Register at /pages/register.html
2. In Firebase Console → Firestore → users → [your uid]
3. Edit the ole field from "user" to "admin"
4. From then on you can promote users from /admin

### 7. Run locally

`ash
npx serve .
# or
python3 -m http.server 8080
# or (recommended)
npm install -g firebase-tools && firebase serve
`

### 8. Deploy to Firebase Hosting

`ash
firebase init hosting
# public directory: .
# single-page app: No
# overwrite index.html: No
firebase deploy
`

---

## Roles and permissions

| Action                        | user | journalist | admin |
|-------------------------------|:----:|:----------:|:-----:|
| View public content           |  ✅  |     ✅     |  ✅   |
| Comment on articles           |  ✅  |     ✅     |  ✅   |
| Edit/delete own comment       |  ✅  |     ✅     |  ✅   |
| Create/edit/delete articles   |  ❌  |     ✅     |  ✅   |
| Delete any comment            |  ❌  |     ❌     |  ✅   |
| Admin panel                   |  ❌  |     ❌     |  ✅   |
| Manage roles                  |  ❌  |     ❌     |  ✅   |

---

## Firestore collections

**users** — uid, name, email, role, createdAt, lastLogin
**newspaper_pages** — slug, title, summary, content, authorUid, authorName, published, createdAt, updatedAt
**comments** — articleId, userUid, userName, content, createdAt

---

*SED Collective · Social Ecological Design · IED Turin*
