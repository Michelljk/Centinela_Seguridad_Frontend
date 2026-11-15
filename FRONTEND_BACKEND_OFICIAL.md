# Integración con el backend oficial de Centinela

Esta adaptación se aplica **sobre la rama** `feature/frontend-autenticacion-responsive` (commit `3fe3336`), no sobre la versión antigua del backend incluido erróneamente en el repositorio de frontend.

## Ejecutar en desarrollo

1. Mantener levantada la API oficial del repositorio `Centinela_Seguridad_Backend` en el puerto `4100` mediante Docker.
2. En el repositorio frontend ejecutar `npm ci` y `npm run dev`.
3. Entrar a http://localhost:3000. Vite hace proxy de `/api` hacia `http://127.0.0.1:4100`.
4. El inicio de sesión y registro usan `correo`/`clave` y el Bearer token devuelto por el backend, mantenido en `sessionStorage` durante la pestaña.
5. El catálogo se sincroniza con `/api/products`; solo se pueden confirmar pedidos si se consiguió la lista real.
6. Compras: `POST /api/orders`, historial `GET /api/invoices`, detalle `GET /api/invoices/:id`.

## Recuperación de contraseña

La pantalla ya está lista para enviar `POST /api/auth/forgot-password` con `{correo}` y `POST /api/auth/reset-password` con `{token,clave}`. **El backend oficial actual aún no tiene esas rutas**. No se debe afirmar que la recuperación está terminada hasta que el integrante responsable de autenticación integre los endpoints y se prueben. Los enlaces de recuperación previstos usan el formato `http://localhost:3000/#/forgot-password?token=TOKEN`, donde el token queda en el fragmento y no se envía al servidor de frontend durante la navegación.

## Producción / laboratorio

`vite.config.js` configura el proxy **solo para desarrollo**. Si se compila con `npm run build` y se sirve por Nginx, configurar en Nginx el proxy `/api/` hacia la API oficial o definir `VITE_API_BASE_URL` antes del build. Configurar `ORIGEN_FRONTEND` correctamente si se usa un origen distinto.

El comprobante que ofrece el navegador es ficticio, no hay pagos reales. Los precios y el inventario válidos se obtienen de PostgreSQL y se verifican al confirmar el pedido.

## Limitaciones de seguridad

- En este ejercicio el token Bearer se mantiene en `sessionStorage` y es accesible desde JavaScript; evitar HTML no confiable y considerar cookies HttpOnly + CSRF en un despliegue real.
- La API puede devolver un pedido confirmado aunque falle la lectura posterior de la factura. **No repetir automáticamente** un checkout ante errores o timeouts; consultar el historial para comprobar si se registró.
- El PDF es una representación del JSON del backend, no factura fiscal ni comprobante de pago.
