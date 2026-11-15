# API de Compras y Facturas — Centinela Tech Market

Backend: Node.js + Express 4 + PostgreSQL 16 (Docker). Se usa el driver `pg` con parámetros `$1`, sin ORM.

## Endpoints

| Método | Ruta | Autorización | Resultado |
|---|---|---|---|
| GET | `/api/health` | Público | Conectividad PostgreSQL |
| GET | `/api/products` | Público | IDs, precios y stock del catálogo real |
| POST | `/api/auth/register` | Público | Nuevo comprador (rol fijo) |
| POST | `/api/auth/login` | Público | Sesión con cookie HttpOnly |
| GET | `/api/auth/me` | Público | Usuario autenticado o null |
| POST | `/api/auth/logout` | Público | Cierre de sesión |
| POST | `/api/auth/forgot-password` | Público | Genera token temporal (15 minutos) |
| POST | `/api/auth/reset-password` | Público | Cambia contraseña con token válido |
| POST | `/api/orders` | Comprador | Pedido + líneas + factura, una transacción |
| GET | `/api/orders/:id` | Comprador dueño o admin | Factura del pedido |
| GET | `/api/invoices` | Comprador o admin | Historial autorizado |
| GET | `/api/invoices/:id` | Comprador dueño o admin | Detalle completo de factura |

**Ejemplo POST /api/orders** después de iniciar sesión:
```json
{"items":[{"productId":2,"quantity":1},{"productId":3,"quantity":2}]}
```

Devuelve `201` y `{ "invoice": {"id": "...", "number": "TM-...", "buyer": {...}, "items": [...], "subtotal": "...", "shipping": "...", "total": "..." } }`.

## Reglas de negocio

- Solo el backend obtiene precios y stock de PostgreSQL, con filas bloqueadas por `FOR UPDATE`.
- Valida cantidades enteras entre 1 y 99 y máximo 30 tipos de productos. Rechaza duplicados y stock insuficiente.
- Crea pedido, detalle, descuento de existencias y factura dentro de `BEGIN / COMMIT`; `ROLLBACK` ante cualquier error.
- Cada línea conserva nombre, categoría, vendedor y precio al momento de la compra.
- La factura se consulta por dueño en SQL; otra cuenta compradora recibe `404`.
- Envío ficticio = 149.00 para subtotal <= 999.00, gratis si es mayor; importe en MXN por consistencia con el frontend entregado.
- Las contraseñas se guardan con `bcryptjs`, no en texto plano; la recuperación usa token de un solo uso con SHA-256.
- El sistema no guarda tarjetas ni procesa pagos reales.

## Advertencias académicas

- La propuesta incluye **IDOR controlado**. El endpoint normal `/api/invoices/:id` SIEMPRE valida propietario. Solo al activar `ENABLE_IDOR_LAB=true` se habilita `GET /api/lab/invoices/:id`, que omite autorización del dueño intencionalmente, solo para las dos cuentas `comprador@centinela.test` y `comprador2@centinela.test` y sus facturas. Esto permite demostrar la falla de forma acotada y luego corregirla desactivando la bandera o reutilizando la consulta segura. Documentar la evidencia solo dentro del laboratorio autorizado.
- `express-session` usa MemoryStore para simplificar el laboratorio. Las sesiones no sobreviven un reinicio de la API; para despliegue no académico usar un store persistente como PostgreSQL.
- El enlace de recuperación solo se escribe en logs cuando `DEV_SHOW_RESET_LINK=true`. No se envían correos y debe mantenerse únicamente en un laboratorio local.
- Solo se implementan módulos de autenticación y compras/facturas. Las pantallas de vendedor/administrador y otras partes del frontend original siguen siendo demostrativas hasta que el equipo implemente sus módulos.
