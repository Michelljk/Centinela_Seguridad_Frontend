/** Estado de sesión en memoria; la sesión autenticada reside en el backend. */
export const session = { user: null, loaded: false };

export async function loadSession() {
  try {
    const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const data = await response.json();
    session.user = response.ok ? data.user : null;
  } catch {
    session.user = null;
  }
  session.loaded = true;
  return session.user;
}
