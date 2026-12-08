// Recibe la suscripción del celular de Nahiara (o tuya) y la guarda.
import crypto from "node:crypto";
import { guardar, listar } from "./_almacen.js";

const MAXIMO = 20; // tope de dispositivos, por si alguien más descubre la dirección
const SERVICIOS_PUSH = [
  /(^|\.)googleapis\.com$/, // Chrome / Android
  /(^|\.)push\.apple\.com$/, // Safari / iPhone
  /(^|\.)push\.services\.mozilla\.com$/, // Firefox
  /(^|\.)notify\.windows\.com$/, // Edge
];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });

  const { subscription: sub, prueba } = req.body || {};
  const k = sub?.keys;
  let host = "";
  try {
    const u = new URL(sub?.endpoint);
    if (u.protocol !== "https:") throw new Error();
    host = u.hostname;
  } catch {
    return res.status(400).json({ error: "Suscripción inválida" });
  }
  if (!SERVICIOS_PUSH.some((r) => r.test(host)) || sub.endpoint.length > 1000) {
    return res.status(400).json({ error: "Servicio no permitido" });
  }
  if (typeof k?.p256dh !== "string" || typeof k?.auth !== "string" || k.p256dh.length > 200 || k.auth.length > 100) {
    return res.status(400).json({ error: "Suscripción inválida" });
  }

  const id = crypto.createHash("sha256").update(sub.endpoint).digest("hex").slice(0, 40);
  try {
    const existentes = await listar();
    if (existentes.length >= MAXIMO && !existentes.some((e) => e.id === id)) {
      return res.status(429).json({ error: "Demasiados dispositivos" });
    }
    await guardar(id, {
      subscription: { endpoint: sub.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } },
      prueba: prueba === true,
      creada: new Date().toISOString(),
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("suscribir", e);
    return res.status(500).json({ error: "No se pudo guardar" });
  }
}
