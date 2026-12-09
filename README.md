# Ferret Café

Cafetería boutique temática de hurones: frontend React, backend Spring Boot y PostgreSQL, con autenticación JWT, roles, CRUD real y Docker Compose.

---

## 1. Estructura

```
ferret-cafe/
├── backend/            # Spring Boot 4.1.3 · Java 25 · Maven
│   ├── Dockerfile
│   └── src/main/java/com/ferretcafe/backend/
│       ├── config/     # DataInitializer (datos idempotentes)
│       ├── controller/ # auth, products, categories, users, orders, health
│       ├── dto/        # DTOs de entrada/salida (sin contraseñas)
│       ├── entity/     # User, Role, Category, Product, Order, OrderDetail
│       ├── exception/  # Manejo centralizado de errores
│       ├── repository/ # Spring Data JPA
│       ├── security/   # JWT, filtros, reglas, CORS
│       └── service/    # Lógica de negocio
├── frontend/           # React 19 · Vite · Bootstrap 5 · Axios
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── public/images/  # Fotografías locales
│   └── src/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── Jenkinsfile
└── README.md
```

---

## 2. Requisitos

- Java 25 (para ejecutar el backend localmente; el wrapper `./mvnw` descarga Maven).
- Node.js 20+ y npm.
- Docker y Docker Compose (para ejecución contenerizada o solo PostgreSQL).

---

## 3. Ejecución local (sin contenedores salvo PostgreSQL)

**1. Base de datos** (la configuración existente se conservó):

```bash
docker compose up -d postgres
```

**2. Backend:**

```bash
cd backend
./mvnw spring-boot:run
```

Expone `http://localhost:8080/api`. Si tienes Jenkins u otro servicio en 8080, cambia el puerto con `SERVER_PORT=8081 ./mvnw spring-boot:run`.

**3. Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.

Por defecto, durante el desarrollo local, el frontend utiliza `http://localhost:8080/api` para comunicarse con el backend.

Para apuntar a otro backend, puedes configurar la variable `VITE_API_URL`:

```bash
VITE_API_URL=http://localhost:8081/api npm run dev
```

**Nota:** En desarrollo con Vite, el proxy local de Vite redirige `/api` al backend.

## 4. Ejecución completa con Docker Compose

```bash
cp .env.example .env      # opcional: configura el entorno local; .env está ignorado por Git
docker compose up --build -d
docker compose ps
docker compose down       # NO elimina el volumen postgres_data
```

- Frontend: `http://localhost` (o el puerto `FRONTEND_PORT`).
- Backend: `http://localhost:8081/api` (puerto configurable con `BACKEND_PORT`).
- PostgreSQL: `127.0.0.1:5432`, volumen persistente `postgres_data`.
- El backend espera a que PostgreSQL esté `healthy`; el frontend espera al backend.
- Nginx local sirve el build de React, redirige `/api` al backend y soporta rutas de React Router.

> Los valores por defecto de `.env.example` y de `application.properties` son **solo para desarrollo local**.
> No uses el `docker-compose.yml` de desarrollo en el servidor compartido ni publiques esas credenciales.
> `.env` está ignorado por Git. En el despliegue, los secretos se administran en las credenciales de Jenkins;
> nunca subas un `.env` real.

---

## 5. Variables de entorno

Ver `.env.example`. Las principales son:

| Variable | Uso |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Conexión del backend |
| `JWT_SECRET`, `JWT_EXPIRATION_MS` | Firma y vigencia del token |
| `FERRET_SUPERADMIN_NAME/EMAIL/PASSWORD` | Creación segura del primer SuperAdmin |
| `BACKEND_PORT`, `FRONTEND_PORT` | Puertos publicados |
| `CORS_ALLOWED_ORIGINS` | Orígenes autorizados |
| `VITE_API_URL` | URL de la API al compilar el frontend (`/api` en Docker) |

---

## 6. Datos iniciales

Al arrancar, `DataInitializer` crea de forma **idempotente** (sin duplicados al reiniciar):

- Roles: `SUPERADMIN`, `ADMIN`, `CLIENTE`.
- SuperAdmin con los valores de las variables de entorno.
- Categorías: Cafés, Bebidas frías, Postres, Panadería.
- Productos: Latte de vainilla, Cappuccino, Mocha, Cold Brew, Matcha Latte, Cheesecake, Brownie y Croissant, con precios en MXN e imágenes locales.

Los cambios que hagas desde el panel no se sobrescriben en reinicios posteriores.

### Cuentas de demostración (entorno local)

| Rol | Correo | Contraseña |
|---|---|---|
| SUPERADMIN | `superadmin@ferretcafe.mx` | `change-me-superadmin` |
| ADMIN | `admin@ferretcafe.mx` | `admin123` |
| CLIENTE | `cliente@ferretcafe.mx` | `cliente123` |

> Son credenciales de desarrollo almacenadas en el volumen local de PostgreSQL. Cámbialas o elimina estas cuentas antes de desplegar en producción.

---

## 7. API REST

| Método | Endpoint | Permisos |
|---|---|---|
| POST | `/api/auth/register` | Público (siempre crea CLIENTE) |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/products`, `/api/products/{id}` | Público (filtros `categoryId`, `available`, `search`) |
| POST/PUT/DELETE | `/api/products` | ADMIN, SUPERADMIN |
| GET | `/api/categories`, `/api/categories/{id}` | Público |
| POST/PUT/DELETE | `/api/categories` | SUPERADMIN |
| GET/POST | `/api/orders` | Autenticado (cliente ve solo los suyos) |
| GET | `/api/orders/{id}` | Propietario o admin |
| PATCH | `/api/orders/{id}/status` | ADMIN, SUPERADMIN |
| POST | `/api/orders/{id}/cancel` | Propietario (solo pedidos pendientes) |
| GET/POST/PUT/DELETE | `/api/users` | SUPERADMIN |
| GET | `/api/health` | Público (healthcheck) |

Los pedidos envían únicamente `{ items: [{ productId, quantity }] }`. **Los precios y totales se calculan siempre en el backend** leyendo el catálogo; se validan cantidades y disponibilidad.

---

## 8. Roles

- **CLIENTE:** consultar menú, crear pedidos, ver/cancelar sus pedidos, ver su perfil.
- **ADMIN:** todo lo del cliente sobre catálogo + crear/editar/eliminar productos, consultar categorías y pedidos, cambiar estados.
- **SUPERADMIN:** además, gestión de categorías y usuarios.

Ningún registro público puede crear administradores. El rol `SUPERADMIN` no se puede otorgar desde la API.

---

## 9. Pruebas

```bash
cd backend
./mvnw test        # 10 pruebas: contexto, integración HTTP/seguridad y unitarias de pedidos

cd ../frontend
npm run build      # compilación de producción
```

Las pruebas de integración usan H2 en memoria (`src/test/resources/application.properties`) y no afectan a PostgreSQL. La conexión real con PostgreSQL se comprobó ejecutando la aplicación contra el contenedor `postgres:17`.

---

## 10. Jenkins y despliegue

`Jenkinsfile` despliega las ramas `test` y `prod` en el servidor compartido. Jenkins toma las variables desde las credenciales tipo **Secret file** `ferret-test` y `ferret-prod`; usa `deploy.env.example` como plantilla, pero no subas el archivo real. El compose `docker-compose.deploy.yml` usa la PostgreSQL compartida y la red del Nginx central, sin publicar puertos. La aplicación queda bajo `/integradora/test/ferret/` o `/integradora/ferret/`.

El frontend de despliegue sirve únicamente los archivos estáticos: el Nginx central enruta la API. Para conservar el funcionamiento local de `docker compose up`, el compose local monta `frontend/nginx.local.conf`, que sí hace proxy de `/api` al backend. No crees ni subas un `.env` con secretos de despliegue; Luis configura las credenciales y redes del servidor.

---

## 11. Créditos de imágenes

Las fotografías se guardan localmente en `frontend/public/images/` para evitar enlaces rotos.

- Bebidas, postres e interiores: [Unsplash](https://unsplash.com) (licencia Unsplash).
- Hurones: fotografías de [Flickr](https://www.flickr.com) con licencia Creative Commons localizadas mediante [Openverse](https://openverse.org).
- Logotipo SVG propio de Ferret Café.

Fuentes tipográficas: Cormorant Garamond y Nunito Sans (Google Fonts).
