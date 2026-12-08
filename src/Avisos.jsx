import React, { useEffect, useRef, useState } from "react";
import { Bell, BellRing, Check, Share, SquarePlus, X } from "lucide-react";

// Clave pública (no es secreta). La privada vive solo en Vercel.
const VAPID_PUBLICA = "BGxfolKN-ebRmKTwqzFvhl-p72e7Y8yYx462NC8Wa-0VuDnSJWCnwPKlLNlD-L85V35xpXUIrowkIkPWNpa8jog";

const ESTILOS = `
@keyframes avisos-hoja { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
.avisos-hoja { animation: avisos-hoja .3s cubic-bezier(0.23,1,0.32,1) both; }
@media (prefers-reduced-motion: reduce) { .avisos-hoja { animation: none; } }
`;

function aBytes(base64url) {
  const relleno = "=".repeat((4 - (base64url.length % 4)) % 4);
  const b64 = (base64url + relleno).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

// Tus pruebas: si el modo preview está activo, este dispositivo queda marcado como "prueba".
const esPrueba = () => document.body.innerText.includes("Modo preview");

async function enviarAlServidor(sub) {
  const r = await fetch("/api/suscribir", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON(), prueba: esPrueba() }),
  });
  if (!r.ok) throw new Error("No se pudo guardar");
}

export default function Avisos() {
  const [estado, setEstado] = useState("cargando"); // cargando | activo | inactivo | bloqueado | instalar | no-soportado
  const [abierto, setAbierto] = useState(false);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");
  const cerrarRef = useRef(null);

  useEffect(() => {
    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const instalada = window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
    const soportado = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

    if (!soportado) {
      setEstado(ios && !instalada ? "instalar" : "no-soportado");
      return;
    }
    let vivo = true;
    (async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (!vivo) return;
        if (Notification.permission === "denied") setEstado("bloqueado");
        else if (sub && Notification.permission === "granted") {
          setEstado("activo");
          enviarAlServidor(sub).catch(() => {}); // vuelve a registrar por si se perdió
        } else setEstado("inactivo");
      } catch {
        if (vivo) setEstado("no-soportado");
      }
    })();
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus();
    const alTeclear = (e) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto]);

  const activar = async () => {
    setTrabajando(true);
    setError("");
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") {
        setEstado(permiso === "denied" ? "bloqueado" : "inactivo");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(VAPID_PUBLICA) }));
      await enviarAlServidor(sub);
      setEstado("activo");
      reg.showNotification("Avisos activados ✨", {
        body: "Te aviso apenas se abra cada regalo.",
        icon: "/icono-192.png",
        tag: "adviento-bienvenida",
      }).catch(() => {});
    } catch {
      setError("No se pudieron activar los avisos. Probá de nuevo en un rato.");
    } finally {
      setTrabajando(false);
    }
  };

  const desactivar = async () => {
    setTrabajando(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      await (await reg.pushManager.getSubscription())?.unsubscribe();
      setEstado("inactivo");
    } finally {
      setTrabajando(false);
    }
  };

  if (estado === "cargando") return null;

  const titulo = { fontFamily: "'Gloock', Georgia, serif" };
  const botonPrimario =
    "flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#5c1220] px-6 font-bold text-[#f6ecd9] disabled:opacity-60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#5c1220]";
  const botonSecundario =
    "flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#5c1220]/40 px-6 font-medium text-[#5c1220] disabled:opacity-60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#5c1220]";

  return (
    <>
      <style>{ESTILOS}</style>
      <button
        onClick={() => setAbierto(true)}
        aria-label={estado === "activo" ? "Avisos activados" : "Activar avisos"}
        className="fixed right-4 z-30 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[#d4a64a]/70 bg-[#14291f]/90 text-[#f4d58d] shadow-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#f4d58d]"
        style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))", touchAction: "manipulation" }}
      >
        {estado === "activo" ? <BellRing size={22} /> : <Bell size={22} />}
        {estado === "inactivo" && <span aria-hidden="true" className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-[#f4d58d]" />}
      </button>

      {abierto && (
        <div className="fixed inset-0 z-[55] flex items-end justify-center bg-black/70 sm:items-center sm:p-4" onClick={() => setAbierto(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="avisos-titulo"
            onClick={(e) => e.stopPropagation()}
            className="avisos-hoja max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[#f6ecd9] px-6 pt-5 text-[#3a1119] sm:rounded-[2rem]"
            style={{ paddingBottom: "calc(2rem + env(safe-area-inset-bottom))" }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id="avisos-titulo" className="text-3xl leading-tight" style={titulo}>
                {estado === "activo" ? "Avisos activados" : "Avisos de regalos"}
              </h2>
              <button ref={cerrarRef} onClick={() => setAbierto(false)} aria-label="Cerrar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3a1119]/10">
                <X size={22} />
              </button>
            </div>

            {estado === "inactivo" && (
              <div className="space-y-5">
                <p className="text-lg leading-relaxed">Activá las notificaciones y te avisamos apenas se abre cada regalo.</p>
                <button onClick={activar} disabled={trabajando} className={botonPrimario}>
                  {trabajando ? "Activando…" : "Activar avisos"}
                </button>
              </div>
            )}

            {estado === "activo" && (
              <div className="space-y-5">
                <p className="flex items-start gap-3 text-lg leading-relaxed">
                  <Check size={22} className="mt-1 shrink-0" />
                  Te va a llegar una notificación cuando se abra cada regalo.
                </p>
                <button onClick={desactivar} disabled={trabajando} className={botonSecundario}>
                  Desactivar avisos
                </button>
              </div>
            )}

            {estado === "bloqueado" && (
              <p className="text-lg leading-relaxed">
                Las notificaciones están bloqueadas para esta página. Activalas desde los ajustes del navegador o del celular y volvé a abrir el calendario.
              </p>
            )}

            {estado === "instalar" && (
              <div className="space-y-4 text-lg leading-relaxed">
                <p>En iPhone, primero hay que agregar el calendario a la pantalla de inicio:</p>
                <ol className="space-y-3">
                  <li className="flex items-start gap-3"><Share size={22} className="mt-1 shrink-0" />Tocá el botón Compartir de Safari.</li>
                  <li className="flex items-start gap-3"><SquarePlus size={22} className="mt-1 shrink-0" />Elegí “Agregar a inicio”.</li>
                  <li className="flex items-start gap-3"><Bell size={22} className="mt-1 shrink-0" />Abrí Nuestro Adviento desde el ícono nuevo y activá los avisos.</li>
                </ol>
                <p className="text-base opacity-80">Desde el ícono nuevo vas a tener que volver a abrir los regalos que ya viste.</p>
              </div>
            )}

            {estado === "no-soportado" && (
              <p className="text-lg leading-relaxed">Este navegador no permite avisos. Probá con Chrome o con Safari actualizado.</p>
            )}

            {error && <p role="alert" className="mt-4 font-medium text-[#8a1c30]">{error}</p>}
          </div>
        </div>
      )}
    </>
  );
}
