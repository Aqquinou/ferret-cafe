import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { catalogApi } from '../api/catalog'
import { getErrorMessage } from '../api/client'

export default function Menu() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [categoryId, setCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    catalogApi.categories()
      .then(({ data }) => setCategories(data.filter((c) => c.active)))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (categoryId) params.categoryId = categoryId
    if (search.trim()) params.search = search.trim()
    catalogApi.products(params)
      .then(({ data }) => setProducts(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [categoryId, search])

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">Carta de la casa</span>
          <h1>Nuestro <em>menú</em></h1>
          <p>Ingredientes honestos, preparación artesanal y el tiempo que cada taza merece.</p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: '3.5rem' }}>
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div className="filter-bar mb-0 flex-wrap">
              <button className={`filter-pill ${!categoryId ? 'active' : ''}`} onClick={() => setCategoryId('')}>Todo</button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`filter-pill ${String(categoryId) === String(category.id) ? 'active' : ''}`}
                  onClick={() => setCategoryId(category.id)}
                >
                  {category.name}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="form-control-ferret"
              style={{ maxWidth: '260px' }}
              placeholder="Buscar en el menú…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar productos"
            />
          </div>

          {error && <div className="alert-ferret mb-4">{error}</div>}

          {loading ? (
            <div className="loading-wrap"><div className="spinner-ferret" /></div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <h3>No encontramos productos</h3>
              <p>Prueba con otra categoría o cambia tu búsqueda.</p>
            </div>
          ) : (
            <div className="row g-4">
              {products.map((product) => (
                <div className="col-sm-6 col-lg-4 col-xl-3" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
