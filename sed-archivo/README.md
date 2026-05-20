# SED — Archivo Central
### Plataforma Editorial Interactiva · Firebase + Roles + CMS

---

## Estructura del proyecto

```
sed-archivo/
├── index.html                  ← Landing page (carpeta interactiva)
├── firestore.rules             ← Reglas de seguridad Firestore
├── README.md
│
├── pages/
│   ├── login.html
│   ├── register.html
│   └── profile.html
│
├── news/
│   ├── index.html              ← Lista + vista de artículos + comentarios
│   └── editor.html             ← Editor WYSIWYG (admin / journalist)
│
├── admin/
│   └── index.html              ← Panel de administración (solo admin)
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
│   ├── firebase-config.js      ← ⚙️  PON TU CONFIG AQUÍ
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
```

---

## Setup paso a paso

### 1. Crear proyecto Firebase

1. Ve a https://console.firebase.google.com
2. Nuevo proyecto → nombre: `sed-archivo`
3. Desactiva Analytics si no lo necesitas

### 2. Activar Authentication

1. Build → Authentication → Comenzar
2. Sign-in method → Email/contraseña → Habilitar → Guardar

### 3. Crear Firestore

1. Build → Firestore Database → Crear base de datos
2. Modo producción → región eur3 → Listo

### 4. Aplicar reglas de seguridad

1. Firestore → tab Reglas
2. Copia el contenido de `firestore.rules` y pégalo
3. Publicar

### 5. Registrar la app web y obtener config

1. Proyecto → ícono </> (Web) → nombre: `sed-web`
2. Copia el objeto firebaseConfig
3. Pégalo en `js/firebase-config.js`

```js
const firebaseConfig = {
  apiKey:            "AIzaSy...",
  authDomain:        "sed-archivo.firebaseapp.com",
  projectId:         "sed-archivo",
  storageBucket:     "sed-archivo.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123...:web:abc..."
};
```

### 6. Crear el primer administrador

1. Regístrate en /pages/register.html
2. En Firebase Console → Firestore → users → [tu uid]
3. Edita el campo `role` de `"user"` a `"admin"`
4. Desde ese momento puedes promover usuarios desde /admin

### 7. Correr localmente

```bash
npx serve .
# o
python3 -m http.server 8080
# o (recomendado)
npm install -g firebase-tools && firebase serve
```

### 8. Deploy a Firebase Hosting

```bash
firebase init hosting
# public directory: .
# single-page app: No
# overwrite index.html: No
firebase deploy
```

---

## Roles y permisos

| Acción                        | user | journalist | admin |
|-------------------------------|:----:|:----------:|:-----:|
| Ver contenido público         |  ✅  |     ✅     |  ✅   |
| Comentar artículos            |  ✅  |     ✅     |  ✅   |
| Editar/borrar comentario propio|  ✅  |     ✅     |  ✅   |
| Crear/editar/borrar artículos |  ❌  |     ✅     |  ✅   |
| Borrar cualquier comentario   |  ❌  |     ❌     |  ✅   |
| Panel de admin                |  ❌  |     ❌     |  ✅   |
| Gestionar roles               |  ❌  |     ❌     |  ✅   |

---

## Colecciones Firestore

**users** — uid, name, email, role, createdAt, lastLogin
**newspaper_pages** — slug, title, summary, content, authorUid, authorName, published, createdAt, updatedAt
**comments** — articleId, userUid, userName, content, createdAt

---

*SED Collective · Social Ecological Design · IED Turin*
