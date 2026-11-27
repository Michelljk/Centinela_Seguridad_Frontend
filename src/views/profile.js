import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { session } from '../core/session.js';
import { escapeHtml, initials } from '../core/utils.js';
import { roles, esVendedorRol, dashboardBackView, currentRole } from '../core/roles.js';
import '../styles/dashboard.css';

// Perfil de la cuenta: datos personales, libreta de direcciones de envío y métodos
// de pago. Las dos últimas se leen y se escriben contra la API de autogestión
// (/api/direcciones y /api/metodos-pago), que solo conoce la cuenta de la sesión.

const campo = (name, label, value = '', extra = '') => `<div class="field">
  <label for="pf-${name}">${label}</label>
  <input id="pf-${name}" name="${name}" value="${escapeHtml(value ?? '')}" ${extra} />
</div>`;

const chip = (texto, tono) => `<span class="choice-chip tono-${tono}">${escapeHtml(texto)}</span>`;

// Dirección simplificada: quién recibe, teléfono, ciudad, país y comentarios.
// Si una cuenta conserva datos antiguos (calle, colonia), se siguen mostrando.
const direccionLinea = (d) => {
  const calle = [d.calle, d.numeroExterior].filter(Boolean).join(' ');
  const zona = [d.colonia, d.municipio].filter(Boolean).join(', ');
  const cpEstado = [d.estado, d.codigoPostal].filter(Boolean).join(' ');
  return escapeHtml([
    d.destinatario,
    d.telefono ? `Tel. ${d.telefono}` : '',
    calle,
    zona,
    [d.ciudad, cpEstado].filter(Boolean).join(', '),
    d.pais,
  ].filter(Boolean).join(' · '));
};

const tarjetaDireccion = (d, confirmar) => `<article class="choice-card ${d.predeterminada ? 'is-selected' : ''}">
  <div class="choice-head">
    <strong>${escapeHtml(d.alias)}</strong>
    <span>${d.predeterminada ? chip('Predeterminada', 'teal') : ''}</span>
  </div>
  <p class="choice-text">${direccionLinea(d)}</p>
  ${d.instrucciones ? `<p class="choice-note">${escapeHtml(d.instrucciones)}</p>` : ''}
  <div class="choice-actions">
    ${d.predeterminada ? '' : `<button class="btn btn-outline btn-small" data-perfil="dir-pred" data-id="${d.id}">Usar siempre</button>`}
    <button class="btn btn-outline btn-small" data-perfil="dir-edit" data-id="${d.id}">Editar</button>
    <button class="btn btn-outline btn-small danger ${confirmar === `dir-${d.id}` ? 'waiting' : ''}" data-perfil="dir-del" data-id="${d.id}">${confirmar === `dir-${d.id}` ? 'Confirmar eliminación' : 'Eliminar'}</button>
  </div>
</article>`;

const tarjetaMetodo = (m, confirmar) => `<article class="choice-card ${m.predeterminado ? 'is-selected' : ''}">
  <div class="choice-head">
    <strong>${escapeHtml(m.marca ? m.marca.toUpperCase() : m.tipo)}</strong>
    <span>${m.confirmadoEn ? chip('Confirmado', 'teal') : chip('Sin confirmar', 'amber')}</span>
  </div>
  <p class="choice-text">${escapeHtml(m.detalle)} · ${escapeHtml(m.titular)}${m.vencimiento ? ` · vence ${escapeHtml(m.vencimiento)}` : ''}</p>
  <div class="choice-actions">
    ${m.confirmadoEn ? '' : `<button class="btn btn-teal btn-small" data-perfil="met-confirmar" data-id="${m.id}">Confirmar método</button>`}
    ${m.predeterminado ? '' : `<button class="btn btn-outline btn-small" data-perfil="met-pred" data-id="${m.id}">Usar siempre</button>`}
    <button class="btn btn-outline btn-small danger ${confirmar === `met-${m.id}` ? 'waiting' : ''}" data-perfil="met-del" data-id="${m.id}">${confirmar === `met-${m.id}` ? 'Confirmar eliminación' : 'Eliminar'}</button>
  </div>
</article>`;

// Cinco campos y nada más: es lo que un repartidor necesita para llegar.
const formularioDireccion = (datos, editandoId) => `<form data-direccion-form class="subform subform-centered" data-editando="${editandoId ?? ''}">
  <h3>${editandoId ? 'Editar dirección de envío' : 'Dirección de envío'}</h3>
  <p class="subform-ayuda">Completa los datos para que tu pedido llegue sin contratiempos.</p>
  <div class="form-grid form-grid-2">
    ${campo('destinatario', 'Nombre de quien recibe', datos.destinatario, 'required maxlength="120" placeholder="Ana Robles"')}
    ${campo('telefono', 'Teléfono de contacto', datos.telefono, 'required maxlength="30" inputmode="tel" placeholder="+503 7000 0000"')}
    ${campo('ciudad', 'Ciudad', datos.ciudad || 'San Salvador', 'required maxlength="80" placeholder="San Salvador"')}
    ${campo('pais', 'País', datos.pais || 'El Salvador', 'required maxlength="60" placeholder="El Salvador"')}
  </div>
  <div class="field">
    <label for="pf-instrucciones">Comentarios para el envío</label>
    <textarea id="pf-instrucciones" name="instrucciones" rows="2" maxlength="280" placeholder="Dejar con el conserje, horario de entrega…">${escapeHtml(datos.instrucciones ?? '')}</textarea>
  </div>
  <div class="form-actions form-actions-centered">
    ${editandoId ? '<button type="button" class="btn btn-outline" data-perfil="dir-cancelar">Cancelar</button>' : ''}
    <button class="btn btn-primary" type="submit">${icons.check}<span>${editandoId ? 'Guardar cambios' : 'Guardar dirección'}</span></button>
  </div>
</form>`;

const formularioMetodo = (tipo) => `<form data-metodo-form class="subform subform-centered">
  <h3>Agregar método de pago</h3>
  <p class="subform-ayuda">Elige cómo quieres pagar tu pedido. No se realizan cobros reales.</p>
  <div class="form-grid">
    <div class="field">
      <label for="pf-metodoTipo">Medio de pago</label>
      <select id="pf-metodoTipo" name="tipo" data-metodo-tipo>
        ${['tarjeta', 'paypal', 'efectivo'].map((valor) => `<option value="${valor}" ${valor === tipo ? 'selected' : ''}>${{
          tarjeta: 'Tarjeta de débito o crédito', paypal: 'PayPal', efectivo: 'Contra entrega',
        }[valor]}</option>`).join('')}
      </select>
    </div>
    ${campo('titular', tipo === 'paypal' ? 'Correo de la cuenta PayPal' : 'Titular', '', 'required maxlength="120" data-titular')}
  </div>
  <div class="form-grid" data-campos-tarjeta ${tipo === 'tarjeta' ? '' : 'hidden'}>
    ${campo('numero', 'Número de tarjeta', '', 'inputmode=required "numeric" maxlength="23" autocomplete="off" placeholder="4242 4242 4242 4242" data-extra="tarjeta"')}
    ${campo('vencimientoMes', 'Mes (MM)', '', 'inputmode=required "numeric" maxlength="2" placeholder="08" data-extra="tarjeta"')}
    ${campo('vencimientoAno', 'Año', '', 'inputmode=required "numeric" maxlength="4" placeholder="30" data-extra="tarjeta"')}
  </div>
  <p class="metodo-aviso">No se procesan pagos reales. El número de tarjeta no se guarda: solo se conservan la marca y los últimos 4 dígitos.</p>
  <div class="form-actions">
    <button class="btn btn-primary" type="submit">${icons.check}<span>Agregar método</span></button>
  </div>
</form>`;

export function profileView() {
  const { profile } = state;
  const rol = currentRole();
  const vendedor = rol === roles.seller;
  const comprador = rol === roles.buyer;
  const edicion = state.perfilDireccion ?? { tipo: null, id: null, datos: null };
  const mostrarMetodo = state.perfilMetodo === 'nueva' || !(state.metodos || []).length;
  const confirmar = state.perfilConfirmar ?? null;
  const metodoTipo = state.perfilMetodoTipo ?? 'tarjeta';
  const direcciones = state.direcciones || [];
  const metodos = state.metodos || [];
  const back = vendedor || rol === roles.admin ? dashboardBackView() : 'catalog';
  const vacio = !session.user;

  if (vacio) {
    return `<div class="page"><section class="panel empty-state">
      <h2>Necesitas una cuenta</h2>
      <p>Entra o regístrate para guardar tus direcciones de envío y tus métodos de pago.</p>
      <button class="btn btn-primary" data-view="login">Iniciar sesión</button>
    </section></div>`;
  }

  return `<div class="page page-tight">
    <button class="link-arrow back-link" data-navigate="${back}">${icons.back} Volver</button>
    <div class="form-page-head">
      <span class="eyebrow">Cuenta y preferencias</span>
      <h1>Mi perfil.</h1>
      <p class="subhead">${comprador
        ? 'Define dónde recibes tus pedidos y con qué los pagas.'
        : 'Cuida tus datos de contacto y los de tu tienda.'}</p>
    </div>

    <section class="panel panel-pad form-card profile-section profile-section-account">
      <div class="profile-banner">
        <span class="profile-avatar">${escapeHtml(initials(session.user?.name ?? profile.storeName))}</span>
        <div>
          <strong>${escapeHtml(session.user?.name ?? profile.storeName)}</strong>
          <span>${escapeHtml(rol ?? 'Cuenta')} · TechMarket${session.user?.tienda ? ` · ${escapeHtml(session.user.tienda)}` : ''}</span>
        </div>
        ${session.user?.estado === 'pendiente' ? chip('Pendiente de aprobación', 'amber') : ''}
      </div>
      <form data-perfil-cuenta class="profile-form">
        <div class="form-grid">
          ${campo('nombre', 'Nombre visible', session.user?.name ?? '', 'required maxlength="120"')}
          <div class="field"><label for="pf-correo">Correo electrónico</label>
            <input id="pf-correo" value="${escapeHtml(session.user?.email ?? '')}" disabled /></div>
          ${campo('telefono', 'Teléfono', session.user?.telefono ?? profile.phone, 'maxlength="30"')}
          ${campo('ubicacion', comprador ? 'Ciudad de residencia' : 'Dirección de operación', session.user?.ubicacion ?? profile.location, 'maxlength="160"')}
          ${vendedor ? campo('tienda', 'Nombre de la tienda', session.user?.tienda ?? profile.storeName, 'required maxlength="120"') : ''}
        </div>
        ${vendedor ? `<div class="field"><label for="pf-descripcion">Descripción de la tienda</label>
          <textarea id="pf-descripcion" name="descripcionTienda" rows="3" maxlength="400">${escapeHtml(session.user?.descripcionTienda ?? profile.bio)}</textarea></div>` : ''}
        <div class="form-actions">
          <button class="btn btn-primary" type="submit">${icons.check}<span>Guardar perfil</span></button>
        </div>
      </form>
    </section>

    <section class="panel panel-pad form-card profile-section profile-section-address">
      <div class="row between section-head">
        <h2>Direcciones de envío</h2>
        ${edicion.tipo ? '' : `<button class="btn btn-outline btn-small" data-perfil="dir-nueva">${direcciones.length ? 'Agregar otra' : 'Agregar dirección'}</button>`}
      </div>
      ${direcciones.length
        ? `<div class="choice-grid">${direcciones
            .filter((d) => !(edicion.tipo === 'editar' && d.id === edicion.id))
            .map((d) => tarjetaDireccion(d, confirmar)).join('')}</div>`
        : '<p class="muted">Sin direcciones guardadas todavía.</p>'}
      ${edicion.tipo === 'nueva' ? formularioDireccion(edicion.datos ?? {}, null) : ''}
      ${edicion.tipo === 'editar' ? formularioDireccion(edicion.datos ?? {}, edicion.id) : ''}
      ${!direcciones.length && !edicion.tipo ? formularioDireccion({}, null) : ''}
    </section>

    <section class="panel panel-pad form-card profile-section profile-section-payment">
      <div class="row between section-head">
        <h2>Métodos de pago</h2>
        <span class="muted">Pedido de laboratorio, sin cobro real</span>
      </div>
      ${metodos.length
        ? `<div class="choice-grid">${metodos.map((m) => tarjetaMetodo(m, confirmar)).join('')}</div>`
        : '<p class="muted">Sin métodos guardados todavía.</p>'}
      ${mostrarMetodo ? `<div class="subform-wrap">
          <button type="button" class="btn btn-outline btn-small subform-cerrar" data-perfil="met-cancelar">Cerrar</button>
          ${formularioMetodo(metodoTipo)}
        </div>`
        : `<div class="form-actions form-actions-centered"><button class="btn btn-outline" data-perfil="met-nueva">${icons.plus}<span>${metodos.length ? 'Agregar otro método' : 'Agregar método de pago'}</span></button></div>`}
    </section>
  </div>`;
}
