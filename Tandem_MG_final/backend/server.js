require('dotenv').config();
const express = require('express');
const pool = require('./db');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// Simple CORS dev helper (permite requests desde Apache/XAMPP)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Endpoint de prueba para verificar conexión
app.get('/ping', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.json({ ok: true, db: rows[0].result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Registro: guarda usuario en la tabla 'usuarios' con hash seguro (pbkdf2)
app.post('/api/register', async (req, res) => {
  console.log('POST /api/register body:', req.body);
  const { name, email, password, role = 'cliente' } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Faltan campos' });
  try {
    const [existing] = await pool.query('SELECT id FROM usuarios WHERE correo = ?', [email]);
    console.log('existing rows length:', existing.length);
    if (existing.length) return res.status(409).json({ success: false, message: 'Correo ya registrado' });

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 310000, 32, 'sha256').toString('hex');
    const contrasena_hash = `${salt}$${hash}`;

    const [result] = await pool.query('INSERT INTO usuarios (nombre, correo, contrasena_hash, rol) VALUES (?, ?, ?, ?)', [name, email, contrasena_hash, role]);
    console.log('insert result:', result);
    const userId = result.insertId;
    return res.json({ success: true, user: { id: userId, name, email, role } });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Login: compara hash pbkdf2 y devuelve datos de usuario (sin contraseña)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ success: false, message: 'Faltan campos' });
  try {
    const [rows] = await pool.query('SELECT id, nombre, correo, contrasena_hash, rol FROM usuarios WHERE correo = ?', [email]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    const u = rows[0];
    const [salt, storedHash] = (u.contrasena_hash || '').split('$');
    if (!salt || !storedHash) return res.status(500).json({ success: false, message: 'Hash de contraseña inválido' });
    const hash = crypto.pbkdf2Sync(password, salt, 310000, 32, 'sha256').toString('hex');
    if (hash !== storedHash) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    res.json({ success: true, user: { id: u.id, name: u.nombre, email: u.correo, role: u.rol } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});