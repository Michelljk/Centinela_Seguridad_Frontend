import { state } from './state.js';
import { render } from './router.js';
import { showToast } from './utils.js';
import { guardarPerfil, haySesion } from './dashboard-api.js';
import {
  cargarLibreta, crearDireccion, actualizarDireccion, eliminarDireccion,
  usarDireccionPredeterminada, crearMetodo, confirmarMetodo,
  usarMetodoPredeterminado, eliminarMetodo,
} from './perfil-api.js';

// Autogestión del perfil. Cada escritura recarga la libreta desde la API, de modo
// que lo que se ve en pantalla es siempre lo que quedó en PostgreSQL.

const campos = (form) => Object.fromEntries(new FormData(form).entries());
const bloqueo = () => !haySesion();

const recargar = async () => {
  await cargarLibreta();
  render();
};

// ------------------------------------------------------------------ formularios
document.addEventListener('submit', async (event) => {
  const cuenta = event.target.closest('form[data-perfil-cuenta]');
  if (cuenta) {
    event.preventDefault();
    if (bloqueo()) { showToast('Inicia sesión para guardar tu perfil.'); return; }
    const datos = campos(cuenta);
    const cambios = {
      nombre: (datos.nombre ?? '').trim(),
      telefono: (datos.telefono ?? '').trim(),
      ubicacion: (datos.ubicacion ?? '').trim(),
      tienda: 'tienda' in datos ? (datos.tienda ?? '').trim() : undefined,
      descripcion: 'descripcionTienda' in datos ? (datos.descripcionTienda ?? '').trim() : undefined,
    };
    if (cambios.nombre.length < 3) { showToast('El nombre debe tener al menos 3 caracteres.'); return; }
    const boton = cuenta.querySelector('[type="submit"]');
    boton.disabled = true;
    try {
      await guardarPerfil(cambios);
      await cargarLibreta();
      showToast('Perfil actualizado en la base de datos');
    } catch (err) {
      showToast(err.message);
    } finally {
      if (boton.isConnected) boton.disabled = false;
      render();
    }
    return;
  }

  const direccion = event.target.closest('form[data-direccion-form]');
  if (direccion) {
    event.preventDefault();
    if (bloqueo()) { showToast('Inicia sesión para guardar direcciones.'); return; }
    const datos = campos(direccion);
    const editando = direccion.dataset.editando;
    const boton = direccion.querySelector('[type="submit"]');
    boton.disabled = true;
    try {
      const resultado = editando
        ? await actualizarDireccion(editando, datos)
        : await crearDireccion(datos);
      state.perfilDireccion = null;
      state.perfilConfirmar = null;
      await cargarLibreta();
      showToast(resultado.mensaje ?? 'Dirección guardada.');
      render();
    } catch (err) {
      showToast(err.message);
    } finally {
      if (boton.isConnected) boton.disabled = false;
    }
    return;
  }

  const metodo = event.target.closest('form[data-metodo-form]');
  if (metodo) {
    event.preventDefault();
    if (bloqueo()) { showToast('Inicia sesión para guardar métodos de pago.'); return; }
    const datos = campos(metodo);
    const tipo = datos.tipo;
    const envio = { tipo, titular: (datos.titular ?? '').trim() };
    // El número solo viaja en la petición; no se guarda en el estado de la interfaz.
    if (tipo === 'tarjeta') {
      envio.numero = (datos.numero ?? '').replace(/[^\d]/g, '');
      envio.vencimientoMes = Number(datos.vencimientoMes);
      envio.vencimientoAno = Number(datos.vencimientoAno);
    }
    if (tipo === 'transferencia') envio.banco = (datos.banco ?? '').trim();
    const boton = metodo.querySelector('[type="submit"]');
    boton.disabled = true;
    try {
      const resultado = await crearMetodo(envio);
      metodo.reset();
      state.perfilMetodo = null;
      await cargarLibreta();
      showToast(resultado.mensaje ?? 'Método guardado.');
      render();
    } catch (err) {
      showToast(err.message);
    } finally {
      if (boton.isConnected) boton.disabled = false;
    }
  }
});

// ------------------------------------------------------------------- botones
document.addEventListener('click', async (event) => {
  const control = event.target.closest('[data-perfil]');
  if (!control) return;
  const accion = control.dataset.perfil;
  const id = control.dataset.id;
  event.preventDefault();
  if (bloqueo() && accion !== 'dir-cancelar') { showToast('Inicia sesión primero.'); return; }

  if (accion === 'met-nueva' || accion === 'met-cancelar') {
    state.perfilMetodo = accion === 'met-nueva' ? 'nueva' : null;
    render();
    return;
  }

  const pendiente = (clave) => {
    state.perfilConfirmar = state.perfilConfirmar === clave ? null : clave;
    render();
  };

  const llamar = async (promesa, recargarLibreta = true) => {
    control.disabled = true;
    try {
      const resultado = await promesa;
      if (recargarLibreta) await cargarLibreta();
      showToast(resultado.mensaje ?? 'Listo.');
    } catch (err) {
      showToast(err.message);
    } finally {
      render();
    }
  };

  switch (accion) {
    case 'dir-nueva':
      state.perfilDireccion = { tipo: 'nueva', id: null, datos: {} };
      render();
      break;
    case 'dir-edit': {
      const direccion = state.direcciones.find((d) => String(d.id) === String(id));
      state.perfilDireccion = { tipo: 'editar', id: direccion?.id ?? Number(id), datos: { ...direccion } };
      state.perfilConfirmar = null;
      render();
      break;
    }
    case 'dir-cancelar':
      state.perfilDireccion = null;
      render();
      break;
    case 'dir-pred':
      await llamar(usarDireccionPredeterminada(id));
      break;
    case 'dir-del':
      if (state.perfilConfirmar !== `dir-${id}`) { pendiente(`dir-${id}`); break; }
      state.perfilConfirmar = null;
      await llamar(eliminarDireccion(id));
      break;
    case 'met-confirmar':
      await llamar(confirmarMetodo(id));
      break;
    case 'met-pred':
      await llamar(usarMetodoPredeterminado(id));
      break;
    case 'met-del':
      if (state.perfilConfirmar !== `met-${id}`) { pendiente(`met-${id}`); break; }
      state.perfilConfirmar = null;
      await eliminarMetodo(id).then((r) => cargarLibreta().then(() => showToast(r.mensaje ?? 'Método eliminado.'))).catch((err) => showToast(err.message));
      render();
      break;
    default:
      break;
  }
});

// El tipo de medio cambia qué campos aplican: se muestra u oculta en el DOM sin
// rehacer el formulario, para no perder lo que la persona ya escribió.
document.addEventListener('change', (event) => {
  const select = event.target.closest('[data-metodo-tipo]');
  if (!select) return;
  const tipo = select.value;
  state.perfilMetodoTipo = tipo;
  const form = select.closest('form');
  const tarjeta = form?.querySelector('[data-campos-tarjeta]');
  const banco = form?.querySelector('[data-campo-banco]');
  const titular = form?.querySelector('[data-titular]');
  if (tarjeta) tarjeta.hidden = tipo !== 'tarjeta';
  if (banco) banco.hidden = tipo !== 'transferencia';
  const numero = tarjeta?.querySelector('[name="numero"]');
  if (numero) numero.required = tipo === 'tarjeta';
  const mes = tarjeta?.querySelector('[name="vencimientoMes"]');
  if (mes) mes.required = tipo === 'tarjeta';
  const ano = tarjeta?.querySelector('[name="vencimientoAno"]');
  if (ano) ano.required = tipo === 'tarjeta';
  const bancoInput = banco?.querySelector('[name="banco"]');
  if (bancoInput) bancoInput.required = tipo === 'transferencia';
  if (titular) titular.closest('.field').querySelector('label').textContent =
    tipo === 'paypal' ? 'Correo de la cuenta PayPal' : tipo === 'tarjeta' ? 'Titular (como aparece en la tarjeta)' : 'Titular';
});
