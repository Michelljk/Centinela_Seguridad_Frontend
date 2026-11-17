import { icons } from '../core/data.js';
import { escapeHtml } from '../core/utils.js';
export const modal = ({ eyebrow, title, description, content, actions = '' }) =>
  `<div class="modal-backdrop" data-action="close-modal">
    <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-dialog>
      <div class="modal-head">
        <div><span class="eyebrow">${escapeHtml(eyebrow)}</span><h2 id="modal-title">${escapeHtml(title)}</h2></div>
        <button class="icon-button" data-action="close-modal" aria-label="Cerrar ventana">${icons.close}</button>
      </div>
      ${description ? `<p class="modal-description">${escapeHtml(description)}</p>` : ''}
      <div class="modal-body">${content}</div>
      ${actions ? `<div class="modal-actions">${actions}</div>` : ''}
    </section>
  </div>`;
