import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminLayout() {
  const { user, isSuperAdmin, logout } = useAuth()

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/" className="brand">
          <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M15 27c0-8 7-14 17-14s17 6 17 14c0 3-1 6-3 8l4 10c1 3-2 5-4 3l-8-7c-2 1-4 1-6 1l-8 6c-2 2-5 0-4-3l3-10c-2-2-3-5-3-8z" fill="#F5F0E7" />
            <circle cx="26" cy="28" r="2.2" fill="#705343" />
            <circle cx="38" cy="28" r="2.2" fill="#705343" />
            <circle cx="32" cy="35" r="2.6" fill="#D9A9AD" />
          </svg>
          <span>Ferret Café<small>administración</small></span>
        </Link>

        <nav className="admin-nav">
          <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}>◈ &nbsp; Resumen</NavLink>
          <NavLink to="/admin/productos" className={({ isActive }) => isActive ? 'active' : ''}>☕ &nbsp; Productos</NavLink>
          <NavLink to="/admin/categorias" className={({ isActive }) => isActive ? 'active' : ''}>❧ &nbsp; Categorías</NavLink>
          <NavLink to="/admin/pedidos" className={({ isActive }) => isActive ? 'active' : ''}>▤ &nbsp; Pedidos</NavLink>
          {isSuperAdmin && <NavLink to="/admin/usuarios" className={({ isActive }) => isActive ? 'active' : ''}>♙ &nbsp; Usuarios</NavLink>}
        </nav>

        <div className="admin-sidebar-foot">
          <div className="small mb-2">{user?.name}<br /><span style={{ opacity: .7 }}>{user?.email}</span></div>
          <Link to="/" className="link-underline" style={{ color: 'var(--beige)', borderColor: 'var(--beige)' }}>Ver sitio →</Link>
          <button className="btn btn-sm-custom w-100 mt-3" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <h1>Panel administrativo</h1>
          <span className="text-muted small">Ferret Café · {new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </header>
        <div className="admin-content"><Outlet /></div>
      </div>
    </div>
  )
}
