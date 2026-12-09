import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { getErrorMessage } from '../api/client'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { assetUrl } from '../lib/assetUrl'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const { add } = useCart()
  const notify = useToast()

  useEffect(() => {
    setLoading(true)
    catalogApi.product(id)
      .then(({ data }) => {
        setProduct(data)
        return catalogApi.products({ categoryId: data.categoryId })
      })
      .then(({ data }) => setRelated(data.filter((p) => p.id !== Number(id)).slice(0, 4)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading-wrap"><div className="spinner-ferret" /></div>
  if (error || !product) return <div className="container section"><div className="alert-ferret">{error || 'Producto no encontrado'}</div><Link to="/menu" className="link-underline mt-3 d-inline-block">Volver al menú</Link></div>

  return (
    <section className="section" style={{ paddingTop: '4rem' }}>
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-4 small text-muted">
          <Link to="/" className="text-muted">Inicio</Link> / <Link to="/menu" className="text-muted">Menú</Link> / {product.name}
        </nav>
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <img className="detail-img" src={assetUrl(product.imageUrl)} alt={product.name} />
          </div>
          <div className="col-lg-6">
            <span className="detail-meta">{product.categoryName}</span>
            <h1 className="display-heading mt-2" style={{ fontSize: '3.6rem', lineHeight: 1 }}>{product.name}</h1>
            <p className="text-muted mt-3" style={{ fontSize: '1.02rem' }}>{product.description}</p>
            <div className="d-flex align-items-center gap-4 my-4">
              <span className="detail-price">${Number(product.price).toFixed(2)}</span>
              <span className="availability">
                <i className={`dot-status ${product.available ? '' : 'off'}`} />
                {product.available ? 'Disponible hoy' : 'Temporalmente agotado'}
              </span>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                className="btn btn-ferret"
                disabled={!product.available}
                onClick={() => { add(product); notify(`${product.name} se agregó a tu carrito`) }}
              >
                Agregar al carrito
              </button>
              <Link to="/menu" className="btn btn-outline-ferret">Seguir explorando</Link>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-5 pt-4 border-top">
            <h2 className="section-title" style={{ fontSize: '2.4rem' }}>También te puede <em>gustar</em></h2>
            <div className="row g-4 mt-2">
              {related.map((item) => (
                <div className="col-sm-6 col-lg-3" key={item.id}><ProductCard product={item} /></div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
