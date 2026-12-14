const API_URL = import.meta.env.VITE_API_URL || ''

export function apiFetch(ruta, opciones = {}) {
  return fetch(`${API_URL}${ruta}`, {
    ...opciones,
    credentials: 'include',
  })
}