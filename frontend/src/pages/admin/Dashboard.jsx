import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../../api/catalog'
import { ordersApi } from '../../api/orders'
import { usersApi } from '../../api/users'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../api/client'

export default function Dashboard() {
  const { isSuperAdmin } = useAuth()
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, users: 0, revenue: 0 })
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const requests = [
      catalogApi.products(),
      catalogApi.categories(),
      ordersApi.mine(),
    ]
    if (isSuperAdmin) requests.push(usersApi.all())

    Promise.all(requests)
      .then(([products, categories, orders, users]) => {
        const activeOrders = orders.data.filter((o) => o.status !== 'CANCELADO')
        setStats({
          products: products.data.length,
          categories: categories.data.length,
          orders: orders.data.length,
          users: users ? users.data.length : 0,
          revenue: activeOrders.reduce((sum, o) => sum + Number(o.total), 0),
        })
        setRecent(orders.data.slice(0, 5))
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [isSuperAdmin])

  if (loading) return <div className="loading-wrap"><div className="spinner-ferret" /></div>

  return (
    <>
      {error && <div className="alert-ferret mb-4">{error}</div>}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card d-flex justify-content-between align-items-start">
            <div><div className="stat-label">Productos</div><div className="stat-value">{stats.products}</div></div>
            <div className="stat-icon">☕</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card d-flex justify-content-between align-items-start">
            <div><div className="stat-label">Pedidos</div><div className="stat-value">{stats.orders}</div></div>
            <div className="stat-icon">▤</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card d-flex justify-content-between align-items-start">
            <div><div className="stat-label">Categorías</div><div className="stat-value">{stats.categories}</div></div>
            <div className="stat-icon">❧</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card d-flex justify-content-between align-items-start">
            <div><div className="stat-label">{isSuperAdmin ? 'Usuarios' : 'Ventas'}</div><div className="stat-value">{isSuperAdmin ? stats.users : `$${stats.revenue.toFixed(0)}`}</div></div>
            <div className="stat-icon">{isSuperAdmin ? '♙' : '$'}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="admin-card h-100">
            <div className="admin-card-head">
              <h2>Últimos pedidos</h2>
              <Link to="/admin/pedidos" className="link-underline">Ver todos →</Link>
            </div>
            {recent.length === 0 ? <p className="text-muted mb-0">Aún no hay pedidos registrados.</p> : (
              <div className="table-responsive-ferret">
                <table className="admin-table">
                  <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
                  <tbody>
                    {recent.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{order.userName}</td>
                        <td>{new Date(order.orderDate).toLocaleDateString('es-MX')}</td>
                        <td>${Number(order.total).toFixed(2)}</td>
                        <td><span className="admin-badge">{order.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="admin-card h-100">
            <div className="admin-card-head"><h2>Accesos rápidos</h2></div>
            <div className="d-grid gap-2">
              <Link className="btn btn-sm-custom text-start" to="/admin/productos">Gestionar productos →</Link>
              <Link className="btn btn-sm-custom text-start" to="/admin/categorias">Gestionar categorías →</Link>
              <Link className="btn btn-sm-custom text-start" to="/admin/pedidos">Revisar pedidos →</Link>
              {isSuperAdmin && <Link className="btn btn-sm-custom text-start" to="/admin/usuarios">Gestionar usuarios →</Link>}
              <Link className="btn btn-sm-custom text-start" to="/menu">Ver cartelía pública →</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
