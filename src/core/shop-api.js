/** Comunicación exclusiva con la API; siempre usa la cookie de sesión. */
export async function shopRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('No hay conexión con el backend. Verifica los contenedores Docker.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || 'Error al consultar el servidor.');
    err.status = response.status;
    throw err;
  }
  return data;
}
