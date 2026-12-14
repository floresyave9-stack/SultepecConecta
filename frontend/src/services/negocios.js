import { apiFetch } from './api'

const API_URL = '/api/negocios'

export async function listarNegocios() {
  const respuesta = await apiFetch(API_URL)

  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar los negocios.')
  }

  return await respuesta.json()
}
