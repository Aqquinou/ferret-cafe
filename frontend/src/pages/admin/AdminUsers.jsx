import { useEffect, useState } from 'react'
import AdminModal from '../../components/AdminModal'
import { usersApi } from '../../api/users'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'

const EMPTY_FORM = { name: '', email: '', password: '', role: 'CLIENTE' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const notify = useToast()
  const { user: currentUser } = useAuth()

  function load() {
    usersApi.all()
      .then(({ data }) => setUsers(data))
      .catch((err) => setError(getErrorMessage(err)))
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setError('')
    setShowModal(true)
  }

  function openEdit(user) {
    setForm({ name: user.name, email: user.email, password: '', role: user.role })
    setEditingId(user.id)
    setError('')
    setShowModal(true)
  }

  async function save(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || (!editingId && !form.password)) {
      return setError('Nombre, correo y contraseña son obligatorios al crear')
    }
    setBusy(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      ...(form.password ? { password: form.password } : {}),
    }
    try {
      if (editingId) await usersApi.update(editingId, payload)
      else await usersApi.create(payload)
      notify(editingId ? 'Usuario actualizado' : 'Usuario creado')
      setShowModal(false)
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove(user) {
    if (!window.confirm(`¿Eliminar al usuario "${user.name}"?`)) return
    try {
      await usersApi.delete(user.id)
      notify('Usuario eliminado')
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <>
      {error && !showModal && <div className="alert-ferret mb-3">{error}</div>}
      <div className="admin-card">
        <div className="admin-card-head">
          <div><h2>Usuarios</h2><div className="text-muted small">Solo el SuperAdmin puede gestionar cuentas</div></div>
          <button className="btn btn-ferret" onClick={openCreate}>+ Nuevo usuario</button>
        </div>
        <div className="table-responsive-ferret">
          <table className="admin-table">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Alta</th><th className="text-end">Acciones</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.email}</td>
                  <td><span className="admin-badge">{user.role}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-MX') : '—'}</td>
                  <td>
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn-sm-custom" onClick={() => openEdit(user)}>Editar</button>
                      <button
                        className="btn-sm-custom danger"
                        disabled={user.id === currentUser?.id || user.role === 'SUPERADMIN'}
                        onClick={() => remove(user)}
                      >Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AdminModal title={editingId ? 'Editar usuario' : 'Nuevo usuario'} onClose={() => setShowModal(false)}>
          <form onSubmit={save}>
            <div className="modal-body">
              {error && <div className="alert-ferret mb-3">{error}</div>}
              <div className="mb-3">
                <label className="form-label-ferret">Nombre</label>
                <input className="form-control-ferret" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label-ferret">Correo electrónico</label>
                <input type="email" className="form-control-ferret" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label-ferret">Rol</label>
                <select className="form-select-ferret" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="CLIENTE">CLIENTE</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <div className="form-text-ferret">No se puede otorgar el rol SUPERADMIN desde el panel.</div>
              </div>
              <div className="mb-3">
                <label className="form-label-ferret">{editingId ? 'Nueva contraseña (opcional)' : 'Contraseña'}</label>
                <input type="password" className="form-control-ferret" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mínimo 6 caracteres" />
              </div>
            </div>
            <div className="modal-footer border-top-0">
              <button type="button" className="btn btn-sm-custom" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-ferret" disabled={busy}>{busy ? 'Guardando…' : 'Guardar usuario'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  )
}
