import { authRequest } from './auth-api.js';
import { session, setSession, clearSession, loadSession } from './session.js';
import { sincronizarCategorias, synchronizeCatalog } from './catalog-api.js';
import { sincronizarPaneles, puedeGestionar } from './dashboard-api.js';
import { setView, render } from './router.js';
import { showToast } from './utils.js';
import { destinoTrasAcceso } from './roles.js';
import { cargarLibreta } from './perfil-api.js';
import { state } from './state.js';

function feedback(form, message, good = false) {
  const box = form.querySelector('[data-auth-feedback]');
  if (!box) return;
  box.hidden = false;
  box.textContent = message;
  box.classList.toggle('success', good);
}

export function recoveryToken() {
  const query = window.location.hash.split('?')[1] || window.location.search.replace(/^\?/, '');
  return new URLSearchParams(query).get('token');
}

// Un único manejador para submit; permite Enter y teclado móvil.
document.addEventListener('submit', async (event) => {
  const form = event.target.closest('form[data-auth-form]');
  if (!form) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  const fields = Object.fromEntries(new FormData(form).entries());
  if ('confirm' in fields && fields.password !== fields.confirm) {
    feedback(form, 'Las contraseñas no coinciden.');
    return;
  }
  if (fields.password && fields.password.length < 8) {
    feedback(form, 'La contraseña debe tener al menos 8 caracteres.');
    return;
  }
  button.disabled = true;
  button.textContent = 'Procesando...';
  const mode = form.dataset.authForm;
  try {
    if (mode === 'login') {
      const data = await authRequest('login', { correo: fields.email, clave: fields.password });
      setSession(data);
      await cargarLibreta().catch(() => {});
      // Se retoma la pantalla que el visitante intentaba abrir antes del acceso.
      setView(destinoTrasAcceso() ?? 'catalog');
      showToast(`Bienvenido, ${session.user.name}`);
    } else if (mode === 'register') {
      const rol = fields.rol === 'vendedor' ? 'vendedor' : 'comprador';
      const cuerpo = {
        nombre: `${fields.firstName.trim()} ${fields.lastName.trim()}`.trim(),
        correo: fields.email, clave: fields.password, rol,
      };
      // El backend oficial ya aceptaba rol y tienda; ahora el formulario los usa.
      if (rol === 'vendedor') {
        cuerpo.tienda = (fields.tienda ?? '').trim();
        if (fields.descripcionTienda) cuerpo.descripcionTienda = fields.descripcionTienda.trim();
      }
      if (fields.telefono) cuerpo.telefono = fields.telefono.trim();
      const data = await authRequest('register', cuerpo);
      setSession(data); // El backend crea una sesión durante el registro.
      await cargarLibreta().catch(() => {});
      if (rol === 'vendedor') {
        setView('seller');
        showToast('Tienda creada. Un administrador puede aprobarla desde el panel de usuarios.');
      } else {
        // El comprador necesita dirección y método de pago antes de su primer pedido.
        setView('profile');
        showToast('Cuenta creada. Guarda tu dirección de envío y tu método de pago.');
      }
    } else if (mode === 'forgot') {
      await authRequest('forgot-password', { correo: fields.email });
      feedback(form, 'Solicitud recibida. Revisa las instrucciones del entorno de laboratorio.', true);
    } else if (mode === 'reset') {
      const token = recoveryToken();
      if (!token) throw new Error('El enlace de recuperación no contiene un token.');
      await authRequest('reset-password', { token, clave: fields.password });
      clearSession();
      window.history.replaceState(null, '', `${window.location.pathname}#/login`);
      setView('login');
      showToast('Contraseña actualizada. Inicia sesión con la nueva clave.');
    }
  } catch (err) {
    feedback(form, err.message);
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = mode === 'register' ? 'Crear cuenta'
        : mode === 'forgot' ? 'Solicitar recuperación'
        : mode === 'reset' ? 'Cambiar contraseña' : 'Iniciar sesión';
    }
  }
});

// El bloque de tienda solo aplica cuando se elige vender.
document.addEventListener('change', (event) => {
  const eleccion = event.target.closest('input[name="rol"]');
  if (!eleccion) return;
  const extra = document.querySelector('[data-registro-tienda]');
  const vendedor = eleccion.value === 'vendedor';
  if (extra) {
    extra.hidden = !vendedor;
    extra.querySelectorAll('[data-cond-required]').forEach((campo) => { campo.required = vendedor; });
  }
});

document.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action="logout"]');
  if (!target) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  try { if (session.token) await authRequest('logout', {}, { authenticated: true }); }
  catch { /* Se invalida de todos modos la sesión del navegador. */ }
  clearSession();
  state.invoice = null;
  state.invoiceHistory = [];
  setView('login');
  showToast('Sesión cerrada.');
}, true);

loadSession().then(async () => {
  render();
  if (!session.user) return;
  await Promise.all([sincronizarCategorias(), synchronizeCatalog()]);
  if (puedeGestionar()) await sincronizarPaneles({ forzar: true });
});
