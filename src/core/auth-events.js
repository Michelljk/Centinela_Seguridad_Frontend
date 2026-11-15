import { authRequest } from './auth-api.js';
import { session, loadSession } from './session.js';
import { setView, render } from './router.js';
import { showToast } from './utils.js';

function feedback(form, message, good = false) {
  const box = form.querySelector('[data-auth-feedback]');
  box.hidden = false;
  box.textContent = message;
  box.classList.toggle('success', good);
}

// Formularios con submit real: también funcionan con Enter en móviles.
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
  try {
    const mode = form.dataset.authForm;
    if (mode === 'login') {
      const data = await authRequest('login', { email: fields.email, password: fields.password });
      session.user = data.user;
      session.loaded = true;
      setView('catalog');
      showToast(`Bienvenido, ${data.user.name}`);
    } else if (mode === 'register') {
      await authRequest('register', {
        name: `${fields.firstName.trim()} ${fields.lastName.trim()}`.trim(),
        email: fields.email, password: fields.password,
      });
      setView('login');
      showToast('Cuenta creada. Inicia sesión con tu correo.');
    } else if (mode === 'forgot') {
      await authRequest('forgot-password', { email: fields.email });
      feedback(form, 'Solicitud recibida. Para la prueba local consulta los logs del contenedor api.', true);
    } else if (mode === 'reset') {
      const token = new URLSearchParams(window.location.search).get('token');
      if (!token) throw new Error('El enlace de recuperación no contiene un token.');
      await authRequest('reset-password', { token, password: fields.password });
      window.history.replaceState(null, '', `${window.location.pathname}#/login`);
      setView('login');
      showToast('Contraseña actualizada. Ya puedes iniciar sesión.');
    }
  } catch (err) {
    feedback(form, err.message);
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = form.dataset.authForm === 'register' ? 'Crear cuenta'
        : form.dataset.authForm === 'forgot' ? 'Solicitar recuperación'
        : form.dataset.authForm === 'reset' ? 'Cambiar contraseña' : 'Iniciar sesión';
    }
  }
});

document.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action="logout"]');
  if (!target) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  try { await authRequest('logout', {}); } catch { /* sesión de cliente igualmente cerrada */ }
  session.user = null;
  setView('login');
  showToast('Sesión cerrada.');
}, true);

loadSession().then(() => render());
