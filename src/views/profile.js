import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { session } from '../core/session.js';
import { escapeHtml, initials } from '../core/utils.js';
import { isAdminRole, dashboardBackView, currentRole } from '../core/roles.js';
import '../styles/dashboard.css';
export function profileView() {
  const { profile } = state;
  const admin = isAdminRole();
  const name = session.user?.name ?? profile.storeName;
  const back = dashboardBackView();
  return `<div class="page page-tight">
    <button class="link-arrow back-link" data-action="go-back" data-fallback="${back}">${icons.back} Volver</button>
    <div class="form-page-head">
      <span class="eyebrow">Cuenta y preferencias</span>
      <h1>Mi perfil.</h1>
      <p class="subhead">Actualiza tus datos de contacto.</p>
    </div>
    <section class="panel panel-pad form-card">
      <div class="profile-banner">
        <span class="profile-avatar">${escapeHtml(initials(name))}</span>
        <div><strong>${escapeHtml(name)}</strong><span>${escapeHtml(currentRole() ?? 'Vendedor')} · TechMarket</span></div>
      </div>
      <form data-profile-form class="profile-form">
        <div class="form-grid">
          <div class="field">
            <label for="profile-name">${admin ? 'Nombre del administrador' : 'Nombre de la tienda'}</label>
            <input id="profile-name" name="storeName" value="${escapeHtml(profile.storeName)}" required />
          </div>
          <div class="field"><label for="profile-email">Correo electrónico</label><input id="profile-email" name="email" type="email" value="${escapeHtml(profile.email)}" /></div>
          <div class="field"><label for="profile-phone">Teléfono de contacto</label><input id="profile-phone" name="phone" value="${escapeHtml(profile.phone)}" /></div>
          <div class="field"><label for="profile-location">${admin ? 'Área / departamento' : 'Dirección de operación'}</label><input id="profile-location" name="location" value="${escapeHtml(profile.location)}" /></div>
        </div>
        <div class="field">
          <label for="profile-bio">${admin ? 'Nota interna del equipo' : 'Descripción de la tienda'}</label>
          <textarea id="profile-bio" name="bio" rows="4">${escapeHtml(profile.bio)}</textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" data-navigate="${back}">Cancelar</button>
          <button class="btn btn-primary" type="submit">${icons.check}<span>Guardar perfil</span></button>
        </div>
      </form>
    </section>
  </div>`;
}
