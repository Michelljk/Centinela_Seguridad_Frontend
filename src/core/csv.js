import { csvCell } from './utils.js';
import { session } from './session.js';
const toCsv = (rows) => rows.map((row) => row.map(csvCell).join(',')).join('\n');
// Genera el archivo en memoria: el BOM \ufeff mantiene los acentos legibles en Excel.
export function downloadCsv(filename, rows) {
  const blob = new Blob([`\ufeff${toCsv(rows)}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

// Descarga un archivo que genera el servidor, adjuntando la sesión activa.
export async function downloadFromEndpoint(path, filename) {
  const respuesta = await fetch(path, {
    headers: session.token ? { authorization: `Bearer ${session.token}` } : {},
  });
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
  const blob = await respuesta.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
  return filename;
}
