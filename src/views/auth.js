import { icons } from '../core/data.js';
import '../styles/auth.css';

function field(name, label, type, placeholder, autocomplete, extra = '') {
  return `<div class="field"><label for="auth-${name}">${label}</label><input id="auth-${name}" name="${name}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}" ${extra} required /></div>`;
}
// Campo que solo es obligatorio cuando se elige la cuenta de vendedor.
function campoOpcional(name, label, type, placeholder, autocomplete, extra = '') {
  return `<div class="field"><label for="auth-${name}">${label}</label><input id="auth-${name}" name="${name}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}" ${extra} /></div>`;
}
const campoCondicional = (name, label, placeholder, extra = '') => `<div class="field"><label for="auth-${name}">${label}</label><input id="auth-${name}" name="${name}" type="text" placeholder="${placeholder}" autocomplete="off" data-cond-required ${extra} /></div>`;

const eleccionRol = () => `<fieldset class="role-choice">
  <legend>¿Cómo quieres usar TechMarket?</legend>
  <label class="role-option">
    <input type="radio" name="rol" value="comprador" checked />
    <span><strong>Comprar</strong><small>Pedidos, facturas y direcciones de envío.</small></span>
  </label>
  <label class="role-option">
    <input type="radio" name="rol" value="vendedor" />
    <span><strong>Vender</strong><small>Publicas productos desde tu propia tienda.</small></span>
  </label>
</fieldset>`;

function shell(eyebrow, heading, description, content, bottom) {
  return `<div class="page auth-layout"><section class="auth-card"><div class="brand auth-brand"><span class="brand-mark">${icons.bolt}</span><span>TechMarket</span></div><span class="eyebrow">${eyebrow}</span><h2>${heading}</h2><p class="muted">${description}</p>${content}<p class="auth-foot">${bottom}</p></section></div>`;
}
const email = () => field('email', 'Correo electrónico', 'email', 'tu@correo.com', 'email', 'maxlength="254"');
const password = (name = 'password', label = 'Contraseña', autocomplete = 'current-password') => field(name, label, 'password', 'Mínimo 8 caracteres', autocomplete, 'minlength="8" maxlength="128"');

export function authView(register = false) {
  const fields = register ? `
    <div class="form-row">
      ${field('firstName', 'Nombre', 'text', 'Alex', 'given-name', 'maxlength="70"')}
      ${field('lastName', 'Apellidos', 'text', 'García', 'family-name', 'maxlength="70"')}
    </div>${email()}${password('password', 'Contraseña', 'new-password')}
    ${password('confirm', 'Confirmar contraseña', 'new-password')}
    ${eleccionRol()}
    <div class="role-extra" data-registro-tienda hidden>
      ${campoCondicional('tienda', 'Nombre de la tienda', 'Pixel Store', 'maxlength="120"')}
      ${campoOpcional('descripcionTienda', 'Qué vendes (opcional)', 'text', 'Consolas y accesorios', 'off', 'maxlength="400"')}
    </div>
    ${campoOpcional('telefono', 'Teléfono (opcional)', 'tel', '503 7000 0000', 'tel', 'maxlength="30"')}
    <p class="auth-helper">El rol de administración no se puede elegir al registrarse: solo lo asigna otra cuenta de administración. Las tiendas nuevas quedan pendientes de aprobación.</p>`
    : `${email()}${password()}<div class="auth-secondary"><button type="button" class="text-button" data-view="forgot-password">¿Olvidaste tu contraseña?</button></div>`;
  const form = `<form data-auth-form="${register ? 'register' : 'login'}" novalidate>
    ${fields}<div class="auth-feedback" data-auth-feedback role="alert" aria-live="polite" hidden></div>
    <button type="submit" class="btn btn-primary auth-submit">${register ? 'Crear cuenta' : 'Iniciar sesión'}</button>
  </form>`;
  return shell(register ? 'Únete a la comunidad' : 'Acceso a tu cuenta',
    register ? 'Crea tu cuenta.' : 'Qué bueno verte.',
    register ? 'Compra y consulta tus pedidos en un mismo lugar.' : 'Ingresa con tu cuenta para continuar.',
    form,
    `${register ? '¿Ya tienes una cuenta?' : '¿Todavía no tienes cuenta?'} <button type="button" class="link-arrow" data-view="${register ? 'login' : 'register'}">${register ? 'Inicia sesión' : 'Regístrate aquí'}</button>`);
}

export function forgotPasswordView() {
  const query = window.location.hash.split('?')[1] || window.location.search.replace(/^\?/, '');
  const token = new URLSearchParams(query).get('token');
  const reset = Boolean(token);
  const content = `<form data-auth-form="${reset ? 'reset' : 'forgot'}" novalidate>
    ${reset ? `${password('password', 'Nueva contraseña', 'new-password')}${password('confirm', 'Confirmar nueva contraseña', 'new-password')}` : email()}
    <div class="auth-feedback" data-auth-feedback role="alert" aria-live="polite" hidden></div>
    <button class="btn btn-primary auth-submit" type="submit">${reset ? 'Cambiar contraseña' : 'Solicitar recuperación'}</button>
  </form>`;
  return shell('Recuperar acceso', reset ? 'Define tu nueva contraseña.' : 'Recupera tu cuenta.',
    reset ? 'El enlace tiene vigencia limitada y solo puede usarse una vez.' : 'Te indicaremos cómo restablecer tu contraseña. El servidor indicará cómo recuperar el acceso cuando esté habilitado el módulo de recuperación.',
    content, '<button type="button" class="link-arrow" data-view="login">Volver a iniciar sesión</button>');
}
