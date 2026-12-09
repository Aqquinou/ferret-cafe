import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ordersApi } from '../api/orders'
import { getErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { assetUrl } from '../lib/assetUrl'

const STATUS_LABELS = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const notify = useToast()
  const { isAdmin } = useAuth()

  function load() {
    setLoading(true)
    ordersApi.mine()
      .then(({ data }) => setOrders(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function cancel(id) {
    if (!window.confirm('¿Cancelar este pedido?')) return
    try {
      await ordersApi.cancel(id)
      notify('Pedido cancelado')
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">Historial</span>
          <h1>Mis <em>pedidos</em></h1>
          <p>{isAdmin ? 'Pedidos registrados en Ferret Café.' : 'Tus pedidos y su estado, en un solo lugar.'}</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: '3.5rem' }}>
        <div className="container" style={{ maxWidth: '920px' }}>
          {error && <div className="alert-ferret mb-4">{error}</div>}
          {loading ? (
            <div className="loading-wrap"><div className="spinner-ferret" /></div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <h3>Aún no hay pedidos</h3>
              <p>Cuando hagas tu primera orden, aparecerá aquí.</p>
              <Link to="/menu" className="btn btn-ferret mt-3">Explorar el menú</Link>
            </div>
          ) : orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                <div>
                  <h3 className="mb-1" style={{ fontSize: '1.7rem' }}>Pedido #{order.id}</h3>
                  <div className="order-meta">
                    <span>{formatDate(order.orderDate)}</span>
                    <span>{order.items.length} {order.items.length === 1 ? 'producto' : 'productos'}</span>
                    {isAdmin && <span>{order.userName}</span>}
                  </div>
                </div>
                <div className="text-end">
                  <span className={`status-pill ${order.status === 'CANCELADO' || order.status === 'PENDIENTE' ? order.status.toLowerCase() : ''}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <div className="detail-price mt-2" style={{ fontSize: '1.9rem' }}>${Number(order.total).toFixed(2)}</div>
                </div>
              </div>
              <div className="border-top mt-3 pt-3">
                {order.items.map((item) => (
                  <div className="d-flex align-items-center gap-3 mb-2" key={item.id}>
                    <img src={assetUrl(item.imageUrl || '/images/products/latte-vainilla.jpg')} alt={item.productName}
                      width="42" height="42" style={{ objectFit: 'cover', borderRadius: 2 }} />
                    <span className="flex-grow-1 small">{item.productName}</span>
                    <span className="text-muted small">×{item.quantity}</span>
                    <span className="small">${Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              {order.status === 'PENDIENTE' && (
                <div className="mt-3"><button className="btn-sm-custom danger" onClick={() => cancel(order.id)}>Cancelar pedido</button></div>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
