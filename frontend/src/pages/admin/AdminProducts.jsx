import { useEffect, useState } from 'react'
import AdminModal from '../../components/AdminModal'
import { catalogApi } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { assetUrl } from '../../lib/assetUrl'

const EMPTY_FORM = { name: '', description: '', price: '', imageUrl: '', categoryId: '', available: true }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const notify = useToast()

  function load() {
    Promise.all([catalogApi.products(), catalogApi.categories()])
      .then(([productsResponse, categoriesResponse]) => {
        setProducts(productsResponse.data)
        setCategories(categoriesResponse.data)
      })
      .catch((err) => setError(getErrorMessage(err)))
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || '' })
    setEditingId(null)
    setError('')
    setShowModal(true)
  }

  function openEdit(product) {
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId,
      available: product.available,
    })
    setEditingId(product.id)
    setError('')
    setShowModal(true)
  }

  async function save(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.price || !form.categoryId) {
      setError('Nombre, precio y categoría son obligatorios')
      return
    }
    setBusy(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || '/images/products/latte-vainilla.jpg',
      categoryId: Number(form.categoryId),
      available: Boolean(form.available),
    }
    try {
      if (editingId) await catalogApi.updateProduct(editingId, payload)
      else await catalogApi.createProduct(payload)
      notify(editingId ? 'Producto actualizado' : 'Producto creado')
      setShowModal(false)
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove(product) {
    if (!window.confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return
    try {
      await catalogApi.deleteProduct(product.id)
      notify('Producto eliminado')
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
          <div><h2>Productos</h2><div className="text-muted small">{products.length} productos en el catálogo</div></div>
          <button className="btn btn-ferret" onClick={openCreate}>+ Nuevo producto</button>
        </div>
        <div className="table-responsive-ferret">
          <table className="admin-table">
            <thead>
              <tr><th>Imagen</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th><th className="text-end">Acciones</th></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td><img src={assetUrl(product.imageUrl)} alt={product.name} loading="lazy" /></td>
                  <td><strong>{product.name}</strong><div className="text-muted small" style={{ maxWidth: '260px' }}>{product.description}</div></td>
                  <td>{product.categoryName}</td>
                  <td>${Number(product.price).toFixed(2)}</td>
                  <td><span className={`admin-badge ${product.available ? '' : 'off'}`}>{product.available ? 'Disponible' : 'Agotado'}</span></td>
                  <td>
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn-sm-custom" onClick={() => openEdit(product)}>Editar</button>
                      <button className="btn-sm-custom danger" onClick={() => remove(product)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No hay productos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AdminModal title={editingId ? 'Editar producto' : 'Nuevo producto'} onClose={() => setShowModal(false)} wide>
          <form onSubmit={save}>
            <div className="modal-body">
              {error && <div className="alert-ferret mb-3">{error}</div>}
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label-ferret">Nombre</label>
                  <input className="form-control-ferret" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label-ferret">Precio (MXN)</label>
                  <input type="number" step="0.01" min="0.01" className="form-control-ferret" value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="form-label-ferret">Descripción</label>
                  <textarea rows="2" className="form-control-ferret" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="col-md-7">
                  <label className="form-label-ferret">URL de imagen</label>
                  <input className="form-control-ferret" value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="/images/products/…" />
                </div>
                <div className="col-md-5">
                  <label className="form-label-ferret">Categoría</label>
                  <select className="form-select-ferret" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">Selecciona una categoría</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="product-available" checked={form.available}
                      onChange={(e) => setForm({ ...form, available: e.target.checked })} />
                    <label className="form-check-label small" htmlFor="product-available">Producto disponible para pedidos</label>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer border-top-0">
              <button type="button" className="btn btn-sm-custom" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-ferret" disabled={busy}>{busy ? 'Guardando…' : 'Guardar producto'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  )
}
