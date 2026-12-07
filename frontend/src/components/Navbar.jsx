import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const [expanded, setExpanded] = useState(false)
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const close = () => setExpanded(false)

  return (
    <header className="site-nav">
      <nav className="navbar navbar-expand-lg container">
        <Link to="/" className="brand" onClick={close}>
          <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M15 27c0-8 7-14 17-14s17 6 17 14c0 3-1 6-3 8l4 10c1 3-2 5-4 3l-8-7c-2 1-4 1-6 1l-8 6c-2 2-5 0-4-3l3-10c-2-2-3-5-3-8z" fill="#705343" />
            <circle cx="26" cy="28" r="2.2" fill="#F5F0E7" />
            <circle cx="38" cy="28" r="2.2" fill="#F5F0E7" />
            <circle cx="32" cy="35" r="2.6" fill="#D9A9AD" />
          </svg>
          <span>Ferret Café<small>café & compañía</small></span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-label="Abrir menú"
          aria-expanded={expanded}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${expanded ? 'show' : ''}`} id="ferretNav">
          <ul className="navbar-nav mx-auto align-items-lg-center">
            <li className="nav-item"><NavLink to="/" end className={({ isActive }) => `nav-link nav-link-custom ${isActive ? 'active' : ''}`} onClick={close}>Inicio</NavLink></li>
            <li className="nav-item"><NavLink to="/menu" className={({ isActive }) => `nav-link nav-link-custom ${isActive ? 'active' : ''}`} onClick={close}>Menú</NavLink></li>
            <li className="nav-item"><Link to="/#historia" className="nav-link nav-link-custom" onClick={close}>Nuestra historia</Link></li>
            {isAuthenticated && <li className="nav-item"><NavLink to="/pedidos" className={({ isActive }) => `nav-link nav-link-custom ${isActive ? 'active' : ''}`} onClick={close}>Mis pedidos</NavLink></li>}
            {isAdmin && <li className="nav-item"><NavLink to="/admin" className={({ isActive }) => `nav-link nav-link-custom ${isActive ? 'active' : ''}`} onClick={close}>Panel</NavLink></li>}
          </ul>

          <div className="d-flex align-items-center gap-3">
            <Link to="/carrito" className="cart-button" aria-label="Ver carrito" onClick={close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6" />
                <circle cx="10" cy="20" r="1.2" fill="currentColor" />
                <circle cx="18" cy="20" r="1.2" fill="currentColor" />
              </svg>
              {count > 0 && <span className="cart-badge">{count}</span>}
            </Link>
            {isAuthenticated ? (
              <div className="dropdown">
                <button className="btn btn-sm-custom dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                  {user?.name?.split(' ')[0]}
                </button>
                <ul className="dropdown-menu dropdown-menu-end border-0 shadow-sm">
                  <li><Link className="dropdown-item small" to="/perfil" onClick={close}>Mi perfil</Link></li>
                  {isAdmin && <li><Link className="dropdown-item small" to="/admin" onClick={close}>Panel administrativo</Link></li>}
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item small" onClick={() => { logout(); close(); navigate('/') }}>Cerrar sesión</button></li>
                </ul>
              </div>
            ) : (
              <Link to="/login" className="btn btn-sm-custom" onClick={close}>Ingresar</Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
