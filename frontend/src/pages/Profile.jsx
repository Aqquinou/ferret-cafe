import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, role } = useAuth()

  if (!user) return null

  const since = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">Mi cuenta</span>
          <h1>Hola, <em>{user.name.split(' ')[0]}</em></h1>
          <p>Estos son los datos de tu cuenta de Ferret Café.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: '3.5rem' }}>
        <div className="container" style={{ maxWidth: '720px' }}>
          <div className="admin-card">
            <div className="row g-3 mb-4">
              <div className="col-sm-6">
                <div className="footer-title">Nombre</div>
                <div>{user.name}</div>
              </div>
              <div className="col-sm-6">
                <div className="footer-title">Correo</div>
                <div>{user.email}</div>
              </div>
              <div className="col-sm-6">
                <div className="footer-title">Rol</div>
                <div>{role}</div>
              </div>
              <div className="col-sm-6">
                <div className="footer-title">Miembro desde</div>
                <div>{since}</div>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2 border-top pt-4">
              <Link to="/pedidos" className="btn btn-ferret">Ver mis pedidos</Link>
              <Link to="/menu" className="btn btn-outline-ferret">Explorar el menú</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
