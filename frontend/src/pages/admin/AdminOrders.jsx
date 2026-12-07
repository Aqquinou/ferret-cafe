import { useEffect, useState } from 'react'
import { ordersApi } from '../../api/orders'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'

const STATUSES = ['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO', 'CANCELADO']
const STATUS_LABELS = {
  PENDIENTE: 'Pendiente', EN_PREPARACION: 'En preparación', LISTO: 'Listo',
  ENTREGADO: 'Entregado', CANCELADO: 'Cancelado',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const notify = useToast()

  function load() {
    ordersApi.mine()
      .then(({ data }) => setOrders(data))
      .catch((err) => setError(getErrorMessage(err)))
  }

  useEffect(() => { load() }, [])

  async function changeStatus(id, status) {
    setBusyId(id)
    try {
      await ordersApi.updateStatus(id, status)
      notify('Estado del pedido actualizado')
      load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      {error && <div className="alert-ferret mb-3">{error}</div>}
      <div className="admin-card">
        <div className="admin-card-head">
          <div><h2>Pedidos</h2><div className="text-muted small">{orders.length} pedidos registrados</div></div>
        </div>
        <div className="table-responsive-ferret">
          <table className="admin-table">
            <thead><tr><th>#</th><th>Cliente</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th><th>Cambiar estado</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{order.userName}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(order.orderDate).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>
                    <div style={{ maxWidth: '220px' }}>
                      {order.items.map((item) => `${item.quantity}× ${item.productName}`).join(', ')}
                    </div>
                  </td>
                  <td>${Number(order.total).toFixed(2)}</td>
                  <td><span className={`admin-badge ${order.status === 'CANCELADO' ? 'off' : ''}`}>{STATUS_LABELS[order.status] || order.status}</span></td>
                  <td>
                    <select
                      className="form-select-ferret"
                      style={{ width: 'auto', minWidth: '170px', padding: '.4rem .6rem' }}
                      value={order.status}
                      disabled={busyId === order.id}
                      onChange={(e) => changeStatus(order.id, e.target.value)}
                    >
                      {STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-4">Aún no hay pedidos.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
