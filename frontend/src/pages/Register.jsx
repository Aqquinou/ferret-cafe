import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../api/client'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.name.trim().length < 2) return setError('Escribe tu nombre completo')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Ingresa un correo electrónico válido')
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    if (form.password !== form.confirm) return setError('Las contraseñas no coinciden')

    setBusy(true)
    setError('')
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      notify(`¡Bienvenido a Ferret Café, ${user.name.split(' ')[0]}!`)
      navigate('/', { replace: true })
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
          <span className="eyebrow" style={{ color: 'var(--beige)' }}>Únete a la familia</span>
          <h2>Un café, mil historias</h2>
          <p>Crea tu cuenta y empieza a disfrutar de nuestro menú desde donde estés.</p>
        </div>
      </div>
      <div className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <span className="eyebrow">Registro</span>
          <h1>Crea tu cuenta</h1>
          <p className="text-muted mb-4">Rápido, sencillo y sin complicaciones.</p>
          {error && <div className="alert-ferret mb-3">{error}</div>}
          <div className="mb-3">
            <label className="form-label-ferret" htmlFor="reg-name">Nombre completo</label>
            <input id="reg-name" className="form-control-ferret" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Tu nombre" autoComplete="name" />
          </div>
          <div className="mb-3">
            <label className="form-label-ferret" htmlFor="reg-email">Correo electrónico</label>
            <input id="reg-email" type="email" className="form-control-ferret" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="tu@correo.com" autoComplete="email" />
          </div>
          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label-ferret" htmlFor="reg-password">Contraseña</label>
              <input id="reg-password" type="password" className="form-control-ferret" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
            </div>
            <div className="col-sm-6">
              <label className="form-label-ferret" htmlFor="reg-confirm">Confirmar</label>
              <input id="reg-confirm" type="password" className="form-control-ferret" value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repite tu contraseña" autoComplete="new-password" />
            </div>
          </div>
          <div className="form-text-ferret mt-2">Los registros públicos siempre se crean como cliente.</div>
          <button className="btn btn-ferret w-100 mt-3" type="submit" disabled={busy}>
            {busy ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
          <p className="text-muted text-center mt-4 mb-0" style={{ fontSize: '.88rem' }}>
            ¿Ya tienes cuenta? <Link to="/login" className="link-underline">Ingresa aquí</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
