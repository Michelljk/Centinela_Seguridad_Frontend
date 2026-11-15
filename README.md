# Centinela Tech Market — Aporte FE y BE

Partimos del ZIP `Centinela_Seguridad_Frontend-develop (1).zip` (sin historial Git original).
Se mantiene el diseño HTML/CSS/JavaScript del equipo. Se agregaron dos aportes **independientes**:

- `feature/frontend-autenticacion-responsive`: login, registro, recuperación con token y responsive de formularios.
- `feature/backend-compras-facturas-postgres`: Node.js/Express, Docker/PostgreSQL, compras/facturas, integración carrito/PDF.

## Ejecutar integración de ambas ramas

Requisitos: Docker Desktop con contenedores Linux y Docker Compose.

```powershell
Copy-Item .env.example .env
# Editar .env y cambiar POSTGRES_PASSWORD y SESSION_SECRET
# En el directorio donde está docker-compose.yml:
docker compose up -d --build
docker compose exec api node src/seed-demo.js
docker compose ps
```

Abrir `http://localhost:3000`. Comprobar API en `http://localhost:3000/api/health`.

Cuenta de prueba local cuando `DEMO_SEED=true`:
`comprador@centinela.test` / `Centinela2026!` (se puede cambiar con `DEMO_PASSWORD` antes del seed inicial).
El seed es idempotente: no duplica productos/usuarios ni restaura stock de compras anteriores.

### Flujo de prueba completo

1. Abrir Registro y crear un comprador nuevo, cerrar sesión si estaba abierta.
2. Ingresar desde Login, luego Catálogo; agregar producto y visitar Carrito.
3. Confirmar pedido ficticio, verificar factura generada y descargar PDF.
4. Volver al carrito > Mis facturas > Detalle. Confirmar que los registros persisten al actualizar.
5. Cerrar sesión, iniciar con otro comprador; una factura del usuario anterior no debe abrirse con su ID en `/api/invoices/:id` (respuesta `404`).
   Para la **demostración académica IDOR**, usar las dos cuentas `.test`, establecer `ENABLE_IDOR_LAB=true` en `.env`, recrear `api` con `docker compose up -d --force-recreate api` y consultar únicamente `/api/lab/invoices/:id`. Esa ruta omite el control del dueño de forma deliberada; el endpoint normal se mantiene seguro.
6. Recuperación: abrir `Olvidaste tu contraseña`, escribir correo y consultar el enlace con:
   `docker compose logs api --tail 100` (solo cuando `DEV_SHOW_RESET_LINK=true`).
   Abrir enlace completo, guardar nueva contraseña, hacer login.
7. Verificar formularios a anchos 360px, 390px, 768px y escritorio (sin scroll horizontal).

### Prueba de integración HTTP (con Docker funcionando)

Después de levantar los contenedores y ejecutar el seed:

```powershell
node tests/smoke.mjs
```

Crea dos compradores ficticios, prueba sesiones, registra un pedido, verifica la factura y comprueba que otro usuario no puede consultarla. La prueba consume una unidad del producto con ID 3 y requiere stock disponible.

### Comandos útiles

```powershell
docker compose logs -f api
docker compose exec db psql -U centinela -d centinela -c "SELECT id,number FROM invoices;"
docker compose exec db psql -U centinela -d centinela -c "SELECT id,name,stock FROM products;"
docker compose exec api node --test test/*.test.js
```

`docker compose down` conserva los pedidos (volumen de Postgres). `docker compose down -v` **borra la base de datos de pruebas**.

### Desarrollo frontend separado (sin contenedor web)

```powershell
docker compose up -d --build db api
npm ci
npm run dev
```

La configuración `vite.config.js` proxifica `/api` a `http://127.0.0.1:3001`.

### Preparación para laboratorio sin internet

La primera compilación requiere descargar imágenes Docker y paquetes npm. Preparar y probar las imágenes previamente en una máquina con internet; la instalación del laboratorio no puede depender de descargas. Las imágenes Unsplash usadas en el frontend original también requieren conexión y deberían sustituirse por recursos locales si el laboratorio no tiene Internet.

## Estructura

- `src/views/auth.js`, `src/styles/auth.css` y `src/core/auth-*.js`: FE autenticación.
- `src/views/cart.js`, `src/core/shop-*.js`: FE compras/facturas.
- `backend/src/auth.js`: API login, registro y recuperación.
- `backend/src/orders.js`: pedidos y facturas.
- `backend/src/pricing.js`: reglas de totales y validaciones.
- `backend/sql/01_schema.sql`: tablas PostgreSQL.
- `backend/src/seed-demo.js`: productos y usuarios de prueba.
- `docker-compose.yml`: PostgreSQL, API y Nginx/frontend.

## GitFlow

El ZIP entregado no contiene `.git` ni la URL del repositorio remoto. No se han creado ramas en GitHub. Adjuntamos dos `.patch` para aplicarlos sobre la rama `develop` real y una versión integrada para probar localmente. El README de instrucciones explica cómo crear cada rama y presentar dos PR independientes. **No reemplaces el develop remoto con un ZIP**.
