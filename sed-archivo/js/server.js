/**
 * server.js — Backend Node.js + Express
 * =======================================
 * Endpoints:
 *   POST /api/auth/login
 *   POST /api/auth/register
 *   GET  /api/newspaper
 *   PUT  /api/edit-newspaper   (admin | journalist)
 *   GET  /api/users            (admin only)
 *   PUT  /api/users/:id/role   (admin only)
 *
 * Setup:
 *   npm install express bcryptjs jsonwebtoken cors dotenv
 *   node server.js
 */

require('dotenv').config();
const express    = require('express');
const bcrypt     = require('bcryptjs');
const jwt        = require('jsonwebtoken');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'sed_secret_change_in_production';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));  // Sirve el frontend

// ── In-memory DB (reemplaza con MongoDB/PostgreSQL) ─────────────
let users = [
  {
    id: '1',
    name: 'Director',
    email: 'admin@sed.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
  },
  {
    id: '2',
    name: 'Redacción',
    email: 'editor@sed.com',
    password: bcrypt.hashSync('editor123', 10),
    role: 'journalist',
  },
  {
    id: '3',
    name: 'Lector',
    email: 'lector@sed.com',
    password: bcrypt.hashSync('lector123', 10),
    role: 'user',
  },
];

let newspaper = {
  id: '1',
  title: 'SED DAILY — Edición Inaugural',
  content: 'La ciudad despertó esta mañana con una quietud inusual...',
  lastEditedBy: 'Sistema',
  date: new Date().toISOString(),
};

// ── Helpers ─────────────────────────────────────────────────────
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function safeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

// ── Middleware: autenticación ────────────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ message: 'Token requerido' });

  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}

// ── Middleware: verificar rol ────────────────────────────────────
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Sin permiso para esta acción' });
    }
    next();
  };
}

// ══════════════════════════════════════════════════════════════
// RUTAS
// ══════════════════════════════════════════════════════════════

// ── POST /api/auth/login ─────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: 'Email y contraseña requeridos' });

  const user = users.find(u => u.email === email.toLowerCase());
  if (!user)
    return res.status(401).json({ message: 'Credenciales inválidas' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid)
    return res.status(401).json({ message: 'Credenciales inválidas' });

  const token = generateToken(user);
  res.json({ user: safeUser(user), token });
});

// ── POST /api/auth/register ──────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name)
    return res.status(400).json({ message: 'Todos los campos son requeridos' });

  if (password.length < 6)
    return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });

  if (users.find(u => u.email === email.toLowerCase()))
    return res.status(409).json({ message: 'Email ya registrado' });

  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: String(Date.now()),
    name,
    email: email.toLowerCase(),
    password: hashed,
    role: 'user',  // Registro público siempre user
  };

  users.push(newUser);
  const token = generateToken(newUser);
  res.status(201).json({ user: safeUser(newUser), token });
});

// ── GET /api/newspaper ───────────────────────────────────────
// Público — cualquiera puede ver
app.get('/api/newspaper', (req, res) => {
  res.json(newspaper);
});

// ── PUT /api/edit-newspaper ──────────────────────────────────
// Solo admin y journalist
app.put('/api/edit-newspaper',
  authMiddleware,
  requireRole('admin', 'journalist'),
  (req, res) => {
    const { title, content } = req.body;

    if (!title || !content)
      return res.status(400).json({ message: 'Título y contenido requeridos' });

    newspaper = {
      ...newspaper,
      title,
      content,
      lastEditedBy: req.user.email,
      date: new Date().toISOString(),
    };

    res.json({ success: true, newspaper });
  }
);

// ── GET /api/users ────────────────────────────────────────────
// Solo admin
app.get('/api/users',
  authMiddleware,
  requireRole('admin'),
  (req, res) => {
    res.json(users.map(safeUser));
  }
);

// ── PUT /api/users/:id/role ────────────────────────────────────
// Solo admin puede cambiar roles
app.put('/api/users/:id/role',
  authMiddleware,
  requireRole('admin'),
  (req, res) => {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['admin', 'journalist', 'user'];
    if (!validRoles.includes(role))
      return res.status(400).json({ message: 'Rol inválido' });

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1)
      return res.status(404).json({ message: 'Usuario no encontrado' });

    users[userIndex].role = role;
    res.json({ success: true, user: safeUser(users[userIndex]) });
  }
);

// ── GET /api/me ────────────────────────────────────────────────
app.get('/api/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
  res.json(safeUser(user));
});

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  🗂  SED Archive Server`);
  console.log(`  ─────────────────────────────────────`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Modo:    ${process.env.NODE_ENV || 'development'}`);
  console.log(`  ─────────────────────────────────────\n`);
});

module.exports = app;
