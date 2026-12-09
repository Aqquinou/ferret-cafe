import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { assetUrl } from '../lib/assetUrl'

export default function ProductCard({ product }) {
  const { add } = useCart()
  const notify = useToast()

  function handleAdd() {
    if (!product.available) {
      notify('Este producto no está disponible')
      return
    }
    add(product)
    notify(`${product.name} se agregó a tu carrito`)
  }

  return (
    <article className="product-card">
      <Link to={`/menu/${product.id}`}>
        <img
          className="product-card-img"
          src={assetUrl(product.imageUrl || '/images/products/latte-vainilla.jpg')}
          alt={product.name}
          loading="lazy"
        />
      </Link>
      <div className="product-card-body">
        <span className="product-card-category">{product.categoryName}</span>
        <h3 className="product-card-title">
          <Link to={`/menu/${product.id}`} className="text-decoration-none">{product.name}</Link>
        </h3>
        <p className="product-card-desc">{product.description}</p>
        <div className="product-card-foot">
          <span className="price">${Number(product.price).toFixed(2)}</span>
          <div className="d-flex flex-column align-items-end gap-2">
            <span className="availability">
              <i className={`dot-status ${product.available ? '' : 'off'}`} />
              {product.available ? 'Disponible' : 'Agotado'}
            </span>
            <button className="btn-sm-custom" onClick={handleAdd} disabled={!product.available}>
              {product.available ? 'Agregar' : 'Agotado'}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
