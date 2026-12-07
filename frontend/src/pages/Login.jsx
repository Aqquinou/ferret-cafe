import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../api/client'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(event) {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Ingresa un correo electrónico válido')
      return
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setBusy(true)
    setError('')
    try {
      const user = await login(form)
      notify(`¡Bienvenido de nuevo, ${user.name.split(' ')[0]}!`)
      if (user.role === 'ADMIN' || user.role === 'SUPERADMIN') navigate('/admin', { replace: true })
      else navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <span className="eyebrow" style={{ color: 'var(--beige)' }}>Nos alegra verte</span>
          <h2>Tu mesa te espera</h2>
          <p>Ingresa para hacer pedidos, guardar tus favoritos y conocer tus órdenes.</p>
        </div>
      </div>
      <div className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <span className="eyebrow">Bienvenido</span>
          <h1>Iniciar sesión</h1>
          <p className="text-muted mb-4">Accede a tu cuenta de Ferret Café.</p>
          {error && <div className="alert-ferret mb-3">{error}</div>}
          <div className="mb-3">
            <label className="form-label-ferret" htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              type="email"
              className="form-control-ferret"
              placeholder="tu@correo.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>
          <div className="mb-3">
            <label className="form-label-ferret" htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              className="form-control-ferret"
              placeholder="Tu contraseña"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
            />
          </div>
          <button className="btn btn-ferret w-100 mt-2" type="submit" disabled={busy}>
            {busy ? 'Ingresando…' : 'Ingresar'}
          </button>
          <p className="text-muted text-center mt-4 mb-0" style={{ fontSize: '.88rem' }}>
            ¿Aún no tienes cuenta? <Link to="/register" className="link-underline">Regístrate</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
