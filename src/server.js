require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express()
app.use(
  cors({
    origin: (origin, callback) => {
      const ok =
        !origin ||
        origin === process.env.FRONTEND_URL ||
        /^https:\/\/t3react-[a-z0-9-]+\.vercel\.app$/.test(origin)
      callback(null, ok)
    },
  })
)
app.use(express.json())

// ---------- VALIDACIONES (devuelven el mensaje de error, o '' si está bien) ----------
const validarNombre = (n = '') => {
  n = String(n).trim()
  if (n.length < 3) return 'El nombre debe tener al menos 3 caracteres.'
  if (n.length > 80) return 'El nombre es demasiado largo'
  if (!/^[\p{L}\s'.-]+$/u.test(n)) return 'El nombre solo puede tener letras y espacios.'
  return ''
}

const validarCorreo = (c = '') => {
  c = String(c).trim()
  if (!c) return 'Ingresa tu correo'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return 'Ingresa un correo válido'
  return ''
}

const validarPassword = (p = '') => {
  p = String(p)
  if (p.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
  if (p.length > 72) return 'La contraseña es demasiado larga'
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'La contraseña debe incluir letras y números'
  return ''
}

// ---------- RUTAS ----------
app.get('/', (req, res) => res.send('API funcionando correctamente'))

// Registro: siempre entra como cliente (no tiene asignación de admin)
app.post('/api/register', async (req, res) => {
  const { name, email, password, confirm } = req.body
  const error =
    validarNombre(name) ||
    validarCorreo(email) ||
    validarPassword(password) ||
    (password !== confirm ? 'Las contraseñas no coinciden' : '')
  if (error) return res.status(400).json({ error })

  try {
    await pool.query(
      "INSERT INTO usuarios (nombre_usuario, correo, password) VALUES ($1, $2, crypt($3, gen_salt('bf')))",
      [name.trim(), email.trim().toLowerCase(), password]
    )
    res.status(201).json({ ok: true })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Este correo ya está registrado. Inicia sesión.' })
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

// Login: es admin solo si el usuario tiene el rol 1 (admin) en la tabla asignacion
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body
  const error = validarCorreo(email) || (password ? '' : 'Ingresa tu contraseña')
  if (error) return res.status(400).json({ error })

  try {
    const { rows } = await pool.query(
      `SELECT u.nombre_usuario, u.correo,
              u.password = crypt($2, u.password) AS clave_ok,
              EXISTS (SELECT 1 FROM asignacion a WHERE a.id_usuario = u.id_usuario AND a.id_rol = 1) AS es_admin
       FROM usuarios u WHERE u.correo = $1`,
      [email.trim().toLowerCase(), password]
    )
    if (rows.length === 0) return res.status(404).json({ code: 'not_found', error: 'No encontramos una cuenta con ese correo' })
    if (!rows[0].clave_ok) return res.status(401).json({ code: 'wrong_password', error: 'La contraseña es incorrecta' })

    res.json({
      user: { name: rows[0].nombre_usuario, email: rows[0].correo, role: rows[0].es_admin ? 'admin' : 'cliente' },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error del servidor' })
  }
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log('API escuchando en el puerto ' + port))