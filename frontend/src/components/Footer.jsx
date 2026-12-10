import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="footer-brand">Ferret Café</div>
            <p className="small text-muted mt-3" style={{ maxWidth: '320px' }}>
              Un rincón para el café caliente, los postres caseros y la compañía de nuestros lindos.
            </p>
            <div className="social-links mt-3">
              <a href="https://www.instagram.com/aqu.tsx?lqvp=MTdkMzg2bnQ2dmFwYg%3D%3D&utm_source=qr" target="_blank" rel="noreferrer" aria-label="Instagram">ig</a>
            </div>
          </div>
          <div className="col-md-4 col-sm-6">
            <div className="footer-title">Explora</div>
            <Link className="footer-link" to="/">Inicio</Link>
            <Link className="footer-link" to="/menu">Nuestro menú</Link>
            <Link className="footer-link" to="/carrito">Mi carrito</Link>
            <Link className="footer-link" to="/pedidos">Mis pedidos</Link>
          </div>
          <div className="col-md-4 col-sm-6">
            <div className="footer-title">Visítanos</div>
            <p className="footer-link mb-1">Calle de los sauces #42, colonia Centro</p>
            <p className="footer-link mb-1">Cuernavaca, morelos</p>
            <p className="footer-link mb-1">Lunes a domingo · 7:00 a 21:00</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Ferret Café. Hecho con cariño y café.</span>
          <span>Café de especialidad · Postres caseros · Hurones</span>
        </div>
      </div>
    </footer>
  )
}
