import { useEffect, useState } from 'react'
import AdminModal from '../../components/AdminModal'
import { catalogApi } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { assetUrl } from '../../lib/assetUrl'

const EMPTY_FORM = { name: '', description: '', imageUrl: '', active: true }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const notify = useToast()

  function load() {
    catalogApi.categories()
      .then(({ data }) => setCategories(data))
      .catch((err) => setError(getErrorMessage(err)))
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setError('')
    setShowModal(true)
  }

  function openEdit(category) {
    setForm({
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      active: category.active,
    })
    setEditingId(category.id)
    setError('')
    setShowModal(true)
  }

  async function save(event) {
    event.preventDefault()
    if (!form.name.trim()) return setError('El nombre es obligatorio')
    setBusy(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || '/images/categories/cafes.jpg',
      active: Boolean(form.active),
    }
    try {
      if (editingId) await catalogApi.updateCategory(editingId, payload)
      else await catalogApi.createCategory(payload)
      notify(editingId ? 'Categoría actualizada' : 'Categoría creada')
      setShowModal(false)
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return
    try {
      await catalogApi.deleteCategory(category.id)
      notify('Categoría eliminada')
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
          <div><h2>Categorías</h2><div className="text-muted small">Organiza el catálogo del menú</div></div>
          <button className="btn btn-ferret" onClick={openCreate}>+ Nueva categoría</button>
        </div>
        <div className="table-responsive-ferret">
          <table className="admin-table">
            <thead><tr><th>Imagen</th><th>Nombre</th><th>Descripción</th><th>Estado</th><th className="text-end">Acciones</th></tr></thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td><img src={assetUrl(category.imageUrl)} alt={category.name} loading="lazy" /></td>
                  <td><strong>{category.name}</strong></td>
                  <td className="text-muted">{category.description}</td>
                  <td><span className={`admin-badge ${category.active ? '' : 'off'}`}>{category.active ? 'Activa' : 'Inactiva'}</span></td>
                  <td>
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn-sm-custom" onClick={() => openEdit(category)}>Editar</button>
                      <button className="btn-sm-custom danger" onClick={() => remove(category)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">No hay categorías registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AdminModal title={editingId ? 'Editar categoría' : 'Nueva categoría'} onClose={() => setShowModal(false)}>
          <form onSubmit={save}>
            <div className="modal-body">
              {error && <div className="alert-ferret mb-3">{error}</div>}
              <div className="mb-3">
                <label className="form-label-ferret">Nombre</label>
                <input className="form-control-ferret" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label-ferret">Descripción</label>
                <textarea rows="2" className="form-control-ferret" value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label-ferret">URL de imagen</label>
                <input className="form-control-ferret" value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="/images/categories/…" />
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="category-active" checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <label className="form-check-label small" htmlFor="category-active">Categoría activa</label>
              </div>
            </div>
            <div className="modal-footer border-top-0">
              <button type="button" className="btn btn-sm-custom" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-ferret" disabled={busy}>{busy ? 'Guardando…' : 'Guardar categoría'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  )
}
