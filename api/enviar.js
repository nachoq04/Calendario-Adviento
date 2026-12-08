// Manda la notificación del día. Lo ejecuta solo Vercel cada día (ver vercel.json).
// Prueba manual: /api/enviar?clave=TU_CLAVE&para=prueba&dia=8
import crypto from "node:crypto";
import { setVapidDetails, sendNotification } from "web-push";
import { listar, borrar } from "./_almacen.js";

const ANIO = 2026;
const ZONA = "America/Argentina/Buenos_Aires";

const MENSAJES = [
  (n) => `Ya está listo tu regalo del día ${n} 🎁`,
  (n) => `Hoy te espera una sorpresa nueva ✨ (día ${n})`,
  (n) => `Tu regalo del día ${n} ya se puede abrir 💌`,
  (n) => `Pasá a ver qué hay en la casilla ${n} 🎄`,
  (n) => `Día ${n}: alguien preparó esto pensando en vos ❤️`,
];

function mensajeDelDia(n, prueba) {
  let title = prueba ? "Nuestro Adviento (prueba) 🎁" : "Nuestro Adviento 🎁";
  let body = MENSAJES[n % MENSAJES.length](n);
  if (n === 7) body = "Hoy es nuestro día ❤️ Tu regalo te está esperando.";
  if (n === 24) body = "Feliz Nochebuena 🎄 Ya podés abrir tu último regalo.";
  return { title, body, tag: `adviento-dia-${n}`, url: "/" };
}

function hoyEnArgentina() {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value])
  );
  return { anio: +partes.year, mes: +partes.month, dia: +partes.day };
}

function claveValida(req) {
  const esperada = process.env.CRON_SECRET;
  if (!esperada) return null;
  const recibida = (req.headers.authorization || "").replace(/^Bearer /, "") || String(req.query?.clave || "");
  const a = crypto.createHash("sha256").update(recibida).digest();
  const b = crypto.createHash("sha256").update(esperada).digest();
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  const ok = claveValida(req);
  if (ok === null) return res.status(500).json({ error: "Falta configurar CRON_SECRET en Vercel" });
  if (!ok) return res.status(401).json({ error: "No autorizado" });

  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return res.status(500).json({ error: "Faltan las claves VAPID" });
  setVapidDetails(VAPID_SUBJECT || "https://calendario-adviento-gambeta-club.vercel.app", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const soloPrueba = req.query?.para === "prueba";
  let dia = parseInt(req.query?.dia, 10);
  if (!Number.isInteger(dia)) {
    const hoy = hoyEnArgentina();
    if (hoy.anio !== ANIO || hoy.mes !== 12 || hoy.dia > 24) {
      return res.status(200).json({ enviados: 0, motivo: "Hoy no hay regalo" });
    }
    dia = hoy.dia;
  }
  if (dia < 1 || dia > 24) return res.status(400).json({ error: "dia debe estar entre 1 y 24" });

  const destinos = (await listar()).filter((d) => !soloPrueba || d.prueba);
  const mensaje = JSON.stringify(mensajeDelDia(dia, soloPrueba));
  let enviados = 0;
  let eliminados = 0;
  let fallidos = 0;

  await Promise.all(
    destinos.map(async (d) => {
      try {
        await sendNotification(d.subscription, mensaje, { TTL: 60 * 60 * 12, urgency: "normal" });
        enviados++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) {
          await borrar(d.id).catch(() => {});
          eliminados++;
        } else {
          console.error("envio", e.statusCode, e.body);
          fallidos++;
        }
      }
    })
  );

  return res.status(200).json({ dia, enviados, eliminados, fallidos, dispositivos: destinos.length });
}
