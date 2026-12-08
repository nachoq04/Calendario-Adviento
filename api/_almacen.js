// Guarda las suscripciones en el Blob privado del proyecto (una por archivo).
import { put, list, get, del } from "@vercel/blob";

const CARPETA = "push/";

export async function guardar(id, datos) {
  await put(`${CARPETA}${id}.json`, JSON.stringify(datos), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export async function listar() {
  const { blobs } = await list({ prefix: CARPETA, limit: 1000 });
  const salida = [];
  for (const b of blobs) {
    try {
      const r = await get(b.pathname, { access: "private", useCache: false });
      if (!r?.stream) continue;
      const datos = await new Response(r.stream).json();
      salida.push({ id: b.pathname.slice(CARPETA.length, -".json".length), ...datos });
    } catch {
      /* archivo ilegible: se ignora */
    }
  }
  return salida;
}

export async function borrar(id) {
  await del(`${CARPETA}${id}.json`);
}
