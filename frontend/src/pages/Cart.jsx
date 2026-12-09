import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { ordersApi } from '../api/orders'
import { getErrorMessage } from '../api/client'
import { assetUrl } from '../lib/assetUrl'

export default function Cart() {
  const { items, total, setQuantity, remove, clear } = useCart()
  const { isAuthenticated } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function checkout() {
    if (!isAuthenticated) {
      notify('Ingresa a tu cuenta para confirmar el pedido')
      navigate('/login', { state: { from: '/carrito' } })
      return
    }
    if (items.some((item) => item.available === false)) {
      setError('Uno de los productos ya no está disponible. Elimínalo para continuar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await ordersApi.create(items.map((item) => ({ productId: item.productId, quantity: item.quantity })))
      clear()
      notify('¡Pedido confirmado! Revisa el estado en Mis pedidos')
      navigate('/pedidos')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">Tu selección</span>
          <h1>Mi <em>carrito</em></h1>
          <p>Revisa tus productos y confirma tu pedido. El total final se calcula al confirmar.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: '3.5rem' }}>
        <div className="container">
          {error && <div className="alert-ferret mb-4">{error}</div>}
          {items.length === 0 ? (
            <div className="empty-state">
              <h3>Tu carrito está esperando</h3>
              <p>Explora el menú y elige algo delicioso.</p>
              <Link to="/menu" className="btn btn-ferret mt-3">Ver el menú</Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="admin-card">
                  {items.map((item) => (
                    <div className="cart-item" key={item.productId}>
                      <img src={assetUrl(item.imageUrl || '/images/products/latte-vainilla.jpg')} alt={item.name} />
                      <div>
                        <Link to={`/menu/${item.productId}`} className="product-card-title d-block" style={{ fontSize: '1.35rem' }}>{item.name}</Link>
                        <div className="text-muted small">${item.price.toFixed(2)} c/u</div>
                        {item.available === false && <span className="admin-badge off mt-1">No disponible</span>}
                      </div>
                      <div className="cart-item-actions d-flex flex-column align-items-end gap-2">
                        <div className="qty-control">
                          <button onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="Disminuir">−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="Aumentar">+</button>
                        </div>
                        <div className="d-flex align-items-center gap-3">
                          <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                          <button className="btn-sm-custom danger" onClick={() => remove(item.productId)}>Quitar</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="mt-3"><Link to="/menu" className="link-underline">← Seguir comprando</Link></div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="summary-box">
                  <div className="footer-title">Resumen</div>
                  <div className="summary-row"><span>Productos</span><span>{items.length}</span></div>
                  <div className="summary-row"><span>Subtotal estimado</span><span>${total.toFixed(2)}</span></div>
                  <div className="summary-row text-muted small"><span>Entrega</span><span>En cafetería</span></div>
                  <div className="summary-total d-flex justify-content-between"><span>Total</span><span>${total.toFixed(2)}</span></div>
                  <p className="form-text-ferret mt-3">
                    El precio final se valida contra el catálogo al confirmar el pedido. No se realizan pagos en línea.
                  </p>
                  <button className="btn btn-ferret w-100 mt-2" onClick={checkout} disabled={busy}>
                    {busy ? 'Confirmando…' : 'Confirmar pedido'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
