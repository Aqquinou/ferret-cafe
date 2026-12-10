import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { catalogApi } from '../api/catalog'
import { getErrorMessage } from '../api/client'
import { assetUrl } from '../lib/assetUrl'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    catalogApi.products()
      .then(({ data }) => setFeatured(data.filter((p) => p.available).slice(0, 4)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-media" />
        <div className="container">
          <div className="hero-copy">
            <span className="hero-eyebrow">Café de especialidad & hurones</span>
            <h1 className="hero-title">Un trollfaceeee para<br /><em>quedarse</em> un rato</h1>
            <p className="hero-text">
              Tazas preparadas con calma, postres recién horneados y la compañía curiosa de nuestros hurones.
              Tu rincón favorito en la ciudad.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-ferret">Descubrir el menú</Link>
              <Link to="/#historia" className="btn btn-outline-ferret">Nuestra historia</Link>
            </div>
            <div className="hero-note"><span /> Hecho con cariño, servido con calidez</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row align-items-end mb-4">
            <div className="col-lg-8">
              <span className="eyebrow">Lo más querido</span>
              <h2 className="section-title">Favoritos de la <em>casa</em></h2>
              <p className="section-sub">Recetas que nuestros huéspedes piden una y otra vez.</p>
            </div>
            <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
              <Link to="/menu" className="link-underline">Ver menú completo →</Link>
            </div>
          </div>
          {error && <div className="alert-ferret">{error}</div>}
          <div className="row g-4">
            {loading && <div className="loading-wrap w-100"><div className="spinner-ferret" /></div>}
            {!loading && featured.map((product) => (
              <div className="col-sm-6 col-lg-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tint" id="historia">
        <div className="container">
          <div className="story-grid">
            <div className="story-image">
              <img src={assetUrl('/images/historia.jpg')} alt="Tazas de café compartidas en Ferret Café" loading="lazy" />
              <div className="image-frame" />
            </div>
            <div className="story-copy">
              <span className="eyebrow">Nuestra historia</span>
              <h2 className="section-title">La calma también se <em>sirve</em></h2>
              <p>
                Ferret Café nació de una idea sencilla: un lugar donde el café supiera a hogar.
                Elegimos granos de origen cuidadosamente seleccionados, horneamos en pequeñas
                cantidades y dedicamos cada mesa a la conversación tranquila.
              </p>
              <p>
                Nuestros hurones —Peque, Canela y Miso— se pasean por la cafetería y han hecho
                de la curiosidad su mejor forma de dar la bienvenida. Son parte de la familia
                y, por supuesto, de nuestra identidad.
              </p>
              <div className="story-signature">“Que cada visita se sienta como volver.”</div>
              <div className="mt-4"><Link to="/menu" className="btn btn-outline-ferret">Conoce nuestro menú</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="eyebrow">El rincón</span>
            <h2 className="section-title">Espacios para <em>quedarse</em></h2>
            <p className="section-sub">Luz natural, plantas, madera y el sonido suave de la máquina de espresso.</p>
          </div>
          <div className="gallery-grid">
            <div className="gallery-item"><img src={assetUrl('/images/ambiente-1.jpg')} alt="Mesa junto a la ventana" loading="lazy" /><span>Junto a la ventana</span></div>
            <div className="gallery-item"><img src={assetUrl('/images/ambiente-2.jpg')} alt="Interior cálido de la cafetería" loading="lazy" /><span>Nuestro interior</span></div>
            <div className="gallery-item"><img src={assetUrl('/images/ambiente-3.jpg')} alt="Espacio de trabajo y lectura" loading="lazy" /><span>Rincones de lectura</span></div>
          </div>
          <div className="row align-items-center mt-5 gy-4">
            <div className="col-md-5">
              <img src={assetUrl('/images/ferret-window.jpg')} alt="Hurón asomándose" className="w-100" style={{ borderRadius: 3 }} loading="lazy" />
            </div>
            <div className="col-md-7">
              <span className="eyebrow">Nuestros anfitriones</span>
              <h2 className="section-title">Peque, Canela y <em>Miso</em></h2>
              <p className="section-sub">
                Viven en Ferret Café y se aseguran de que nadie se coma el último croissant sin compartir.
                Puedes pedirles una foto, pero no aceptan propinas en café.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="promo-band">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-7">
              <span className="eyebrow" style={{ color: 'var(--beige)' }}>Un detalle para ti</span>
              <h2>Tu primera visita sabe mejor</h2>
              <p>
                Muestra este código al pedir tu bebida favorita y llévate un 10% de descuento
                en tu primera orden. Válido en cafetería y para pedidos en línea.
              </p>
              <div className="promo-code">HURON10</div>
              <Link to="/menu" className="btn btn-sage">Pedir ahora</Link>
            </div>
            <div className="col-lg-5">
              <img src={assetUrl('/images/promo.jpg')} alt="Vertiendo un latte" className="w-100" style={{ borderRadius: 3, maxHeight: 340, objectFit: 'cover' }} loading="lazy" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
