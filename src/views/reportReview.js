import { icons } from '../core/data.js';
import { state } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { reports, statusClass } from '../core/dashboard-data.js';
import '../styles/dashboard.css';
const resolutions = [
  'Marcar como resuelto',
  'Solicitar corrección al vendedor',
  'Escalar a revisión legal',
];
export function reportReviewView() {
  const report = reports.find((item) => item.id === state.reportId) ?? reports[0];
  return `<div class="page page-tight">
    <button class="link-arrow back-link" data-action="go-back" data-fallback="admin">${icons.back} Volver</button>
    <div class="form-page-head">
      <span class="eyebrow">Moderación del marketplace</span>
      <h1>Revisar reporte.</h1>
      <p class="subhead">Registra la resolución de esta incidencia.</p>
    </div>
    <section class="panel panel-pad form-card">
      <div class="review-summary">
        <span class="status ${statusClass(report.status)}">${escapeHtml(report.status)}</span>
        <h3>${escapeHtml(report.subject)}</h3>
        <p><strong>Motivo:</strong> ${escapeHtml(report.reason)}</p>
        <p><strong>Reportado por:</strong> ${escapeHtml(report.reporter)} · ${escapeHtml(report.date)}</p>
        <p><strong>Tipo:</strong> ${escapeHtml(report.tipo ?? 'producto')} · <strong>Referencia:</strong> #${escapeHtml(String(report.referencia ?? '—'))}${report.responsable ? ` · <strong>Responsable:</strong> ${escapeHtml(report.responsable)}` : ''}</p>
        ${report.resolucion ? `<p><strong>Resolución anterior:</strong> ${escapeHtml(report.resolucion)}${report.resueltoEn ? ` · ${escapeHtml(report.resueltoEn)}` : ''}</p>` : ''}
      </div>
      <form data-report-form class="report-form">
        <div class="field">
          <label for="report-resolution">Resolución</label>
          <select id="report-resolution" name="resolution">${resolutions.map((option) => `<option>${option}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label for="report-notes">Notas del administrador</label>
          <textarea id="report-notes" name="notes" rows="5" placeholder="Escribe la decisión y las observaciones..." required minlength="5"></textarea>
          <small class="muted">"Marcar como resuelto" cierra el reporte y requiere una nota; las otras dos opciones lo dejan en revisión.</small>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" data-navigate="admin">Cancelar</button>
          <button class="btn btn-primary" type="submit">Guardar resolución</button>
        </div>
      </form>
    </section>
  </div>`;
}
