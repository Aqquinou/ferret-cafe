// Antepone la ruta base de la app (import.meta.env.BASE_URL) a los recursos que viven en /public.
// Por que: en el servidor la app no esta en la raiz sino en /integradora/ferret/, asi que una ruta
// como "/images/x.jpg" apuntaria al dominio raiz y daria 404. En desarrollo la base es "/" y no cambia nada.
// Las URLs absolutas (http, https, //, data:) se dejan intactas.
export function assetUrl(path) {
  if (!path) return path
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return base + (path.startsWith('/') ? path : `/${path}`)
}
