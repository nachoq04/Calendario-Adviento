import { Lock, Heart, X, Mail, Camera, Ticket, Music, ExternalLink, Eye, Video, Download } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Lock, Heart, X, Mail, Camera, Ticket, Music, ExternalLink, Eye } from "lucide-react";

/* =========================================================================
   1) TU CONTENIDO: lo único que necesitás editar
   =========================================================================
   Tipos disponibles y sus campos (todos llevan `dia`, `tipo` y `titulo`):
     nota    -> texto
     foto    -> url, pie           (poné tus fotos en /public/fotos/)
     vale    -> premio, detalle
     cancion -> cancion, artista, dedicatoria, link (Compartir > Copiar enlace)
   Los links de Spotify de ejemplo abren una búsqueda: reemplazalos.
   ========================================================================= */
const ANIO = 2026;
const NOMBRE = "Nahiara";
const DIA_ESPECIAL = 7;

const DIAS_ADVIENTO = [
  { dia: 1, tipo: "nota", titulo: "Empieza diciembre", texto: "Preparé algo para cada día hasta la Nochebuena. El primer regalo es simple: Te amo, te elijo todos los días. Espero que disfrutes tus 24 sorpresas." },
  { dia: 2, tipo: "cancion", titulo: "Para escuchar hoy", cancion: "de mi pa ti", artista: "Marc Seguí", dedicatoria: "Sos el amor hecho canción y la felicidad hecha mujer", link: "https://open.spotify.com/intl-es/track/5VUiGfYomtEI1dP8wDdQSW?si=37cbbc560cc24a11" },
  { dia: 3, tipo: "vale", titulo: "Un vale para canjear", premio: "Vale por una merienda o desayuno", detalle: "Vos elegís el lugar, yo pago." },
  { dia: 4, tipo: "foto", titulo: "Un recuerdo", url: "/fotos/foto-04.jpg.jpeg", pie: "La noche de nuestro primer viaje a Buenos Aires Juntos - 13/7/2024" },
  { dia: 5, tipo: "nota", titulo: "Algo que admiro de vos", texto: "Admiro la forma apasionada en la que amas y cuidas a la gente que te importa." },
  { dia: 6, tipo: "vale", titulo: "Para relajar", premio: "Vale por masajes", detalle: "30 minutos, sin apuro y sin celular." },
  // 7 de diciembre: la casilla destacada
  { dia: 7, tipo: "nota", titulo: "Felices 2 años y 5 meses", texto: "Hoy cumplimos 2 años y 5 meses.\n\nGracias por cada charla, cada risa, cada beso, cada abrazo y cada “te amo”. Sos la mujer de mi vida, y nos esperan muchos meses más juntitos. No te olvides nunca lo mucho que te admiro.\n\nTe amo." },
  { dia: 8, tipo: "foto", titulo: "Un regalito sencillo", url: "/fotos/foto-08.jpg.jpg", pie: "Para que sigamos haciendo pastelitos, papas y torta fritas." },
  { dia: 9, tipo: "cancion", titulo: "La playlist de nuestro amor", cancion: "N&N", artista: "Esta es nuestra playlist", dedicatoria: "Canciones para recordar nuestros comienzos y para soñar con nuestro futuro.", link: "https://open.spotify.com/playlist/6T9e5FlNzgYc8ndUZPlyCJ?si=b6be593fa58e40ec&pt=c8767906eea83e8b6e710196718656fe" },
  { dia: 10, tipo: "nota", titulo: "Me hacés reír", texto: "Todavía me río cuando me acuerdo de… (esa anécdota que solo entienden ustedes)." },
  { dia: 11, tipo: "vale", titulo: "Noche de skincare y pelis", premio: "Vale por noche de skincare y pelis", detalle: "Vos elegís la película. Sin quejas de mi parte." },
  { dia: 12, tipo: "foto", titulo: "Un regalito", url: "/fotos/foto-12.jpg", pie: "Para que te pongas en tus piecitos hermosos" },
  { dia: 13, tipo: "nota", titulo: "Regalito", texto: "El regalo de hoy es... pedímelo cuando me veas" },
  { dia: 14, tipo: "video", titulo: "Un mensaje para vos", url: "/videos/video-14.mp4", pie: "Dale play 💌", portada: "/fotos/portada-14.jpg" },
  { dia: 15, tipo: "vale", titulo: "Sancks", premio: "Vale por unos snacks, dulce o salado", detalle: "Elegí lo que vos quieras." },
  { dia: 16, tipo: "foto", titulo: "Receta que tenemos que hacer", url: "/fotos/foto-16.jpg", pie: "Volcán de ñoquis. Podemos hacerla hoy o cuando tengas ganas." },
  { dia: 17, tipo: "nota", titulo: "El reglao de hoy", texto: "Algo simple pero que te puede acompañar en tus momentos de paz." },
  { dia: 18, tipo: "vale", titulo: "Cocino yo", premio: "Vale por una comida casera hecha por mí, puede ser un desayuno, almuerzo, cena o un postre.", detalle: "Menú a tu elección. Los platos también los lavo yo." },
  { dia: 19, tipo: "cancion", titulo: "Una para que suene en nuestro casamiento", cancion: "You´re Still The One", artista: "Shania Twain", dedicatoria: "The one that I belong to.", link: "https://open.spotify.com/intl-es/track/3x2ksaXI6EZUWidE2BiLXy?si=2d9351f5576e42f1" },
  { dia: 20, tipo: "foto", titulo: "Nosotros", url: "/fotos/foto-20.jpg", pie: "Cómo cambiamos (y cómo no)." },
  { dia: 21, tipo: "nota", titulo: "Un deseo", texto: "El año que viene quiero que hagamos juntos… (un plan)." },
  { dia: 22, tipo: "vale", titulo: "Salida sorpresa", premio: "Vale por una cita sorpresa", detalle: "Solo te digo la hora. Del resto me encargo yo." },
  { dia: 23, tipo: "cancion", titulo: "Casi Navidad", cancion: "Nombre de la canción", artista: "Artista", dedicatoria: "Para esperar la Nochebuena.", link: "https://open.spotify.com/search/navidad" },
  { dia: 24, tipo: "nota", titulo: "Feliz Nochebuena", texto: "Llegamos a la última casilla.\n\nEl mejor regalo de este año fue compartirlo con vos. Feliz Navidad, mi amor." },
];

/* =========================================================================
   2) Lógica
   ========================================================================= */
const CLAVE = `adviento-${ANIO}-abiertas`;
const TIPOS = {
  nota: { Icono: Mail, nombre: "Una nota" },
  foto: { Icono: Camera, nombre: "Una foto" },
  vale: { Icono: Ticket, nombre: "Un vale" },
  cancion: { Icono: Music, nombre: "Una canción" },
     video: { Icono: Video, nombre: "Un video" },
};

// Usa la fecha y hora local del celular.
const yaLlego = (dia, ahora) => ahora >= new Date(ANIO, 11, dia);

function leerAbiertas() {
  try {
    const datos = JSON.parse(window.localStorage.getItem(CLAVE));
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function useAhora() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const actualizar = () => setAhora(new Date());
    const id = setInterval(actualizar, 15000);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, []);
  return ahora;
}

/* =========================================================================
   3) Estilos propios (fuentes y animaciones)
   ========================================================================= */
const ESTILOS = `
@import url('https://fonts.googleapis.com/css2?family=Gloock&family=Figtree:wght@400;500;700&display=swap');
.adv { font-family: 'Figtree', system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }
.adv-display { font-family: 'Gloock', Georgia, serif; }
.adv button, .adv a { touch-action: manipulation; }
.adv button:focus-visible, .adv a:focus-visible { outline: 3px solid #f4d58d; outline-offset: 3px; }
.adv-casilla { transition: transform 140ms cubic-bezier(0.23,1,0.32,1); }
.adv-casilla:active { transform: scale(0.96); }
@keyframes adv-nieve { from { transform: translate3d(0,-5vh,0); } to { transform: translate3d(var(--deriva),105vh,0); } }
@keyframes adv-pulso { 0% { opacity: .8; transform: scale(1); } 70%,100% { opacity: 0; transform: scale(1.09); } }
@keyframes adv-sacudir { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-6px); } 40%,80% { transform: translateX(6px); } }
@keyframes adv-hoja { from { opacity: 0; transform: translateY(40px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes adv-fundido { from { opacity: 0; } to { opacity: 1; } }
@keyframes adv-chispa { 0% { opacity: 1; transform: translate(0,0) rotate(0); } 100% { opacity: 0; transform: translate(var(--x),var(--y)) rotate(var(--r)); } }
.adv-pulso { animation: adv-pulso 2.2s ease-out infinite; }
.adv-sacudir { animation: adv-sacudir .4s ease-in-out; }
.adv-hoja { animation: adv-hoja .3s cubic-bezier(0.23,1,0.32,1) both; }
.adv-fundido { animation: adv-fundido .2s ease both; }
.adv-chispa { animation: adv-chispa 1.1s cubic-bezier(0.23,1,0.32,1) both; }
@media (prefers-reduced-motion: reduce) {
  .adv-nieve, .adv-chispa { display: none; }
  .adv-pulso, .adv-sacudir { animation: none; }
  .adv-hoja { animation: adv-fundido .2s ease both; }
}
`;

/* =========================================================================
   4) Efectos
   ========================================================================= */
function Nieve() {
  const copos = useMemo(
    () => Array.from({ length: 32 }, (_, i) => ({
      id: i,
      izq: Math.random() * 100,
      tam: 2 + Math.random() * 4,
      dur: 10 + Math.random() * 12,
      demora: -Math.random() * 22,
      deriva: Math.random() * 60 - 30,
      opacidad: 0.2 + Math.random() * 0.45,
    })),
    []
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {copos.map((c) => (
        <span
          key={c.id}
          className="adv-nieve absolute top-0 rounded-full bg-white"
          style={{
            left: `${c.izq}%`, width: c.tam, height: c.tam, opacity: c.opacidad,
            "--deriva": `${c.deriva}px`,
            animation: `adv-nieve ${c.dur}s linear ${c.demora}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Destellos() {
  const chispas = useMemo(
    () => Array.from({ length: 44 }, (_, i) => {
      const angulo = Math.random() * Math.PI * 2;
      const distancia = 80 + Math.random() * 200;
      return {
        id: i,
        x: Math.cos(angulo) * distancia,
        y: Math.sin(angulo) * distancia + 60,
        r: Math.random() * 540,
        color: ["#f4d58d", "#d4a64a", "#fff3d1"][i % 3],
        tam: 5 + Math.random() * 6,
      };
    }),
    []
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-1/2 top-1/3 z-[60]">
      {chispas.map((c) => (
        <span
          key={c.id}
          className="adv-chispa absolute"
          style={{
            width: c.tam, height: c.tam * 0.55, background: c.color,
            "--x": `${c.x}px`, "--y": `${c.y}px`, "--r": `${c.r}deg`,
          }}
        />
      ))}
    </div>
  );
}

/* =========================================================================
   5) Contenido del modal
   ========================================================================= */
function Foto({ url, pie }) {
  const [fallo, setFallo] = useState(false);
  return (
    <figure className="mx-auto max-w-xs -rotate-1 bg-white p-3 pb-4 shadow-xl">
      {fallo ? (
        <div className="flex aspect-square flex-col items-center justify-center gap-2 bg-[#1f3d2f] p-4 text-center text-[#f6ecd9]">
          <Camera size={36} />
          <span className="text-sm">Acá va tu foto: {url}</span>
        </div>
      ) : (
        <img src={url} alt={pie} onError={() => setFallo(true)} className="aspect-square w-full object-cover" />
      )}
      <figcaption className="adv-display mt-3 text-center text-lg leading-snug">{pie}</figcaption>
    </figure>
  );
}

function Contenido({ item }) {
  if (item.tipo === "foto") return <Foto url={item.url} pie={item.pie} />;

     if (item.tipo === "video") {
    return (
      <div className="space-y-4">
        <video src={item.url} poster={item.portada} controls playsInline preload="metadata" className="w-full rounded-2xl bg-black" />
        {item.pie && <p className="adv-display text-center text-lg leading-snug">{item.pie}</p>}
        <a
          href={item.url}
          download
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#5c1220]/40 px-5 font-medium"
        >
          <Download size={18} /> Descargar video
        </a>
      </div>
    );
  }
  if (item.tipo === "vale") {
    return (
      <div className="relative overflow-hidden rounded-xl bg-[#5c1220] text-[#f6ecd9]">
        <div className="m-2 rounded-lg border border-[#d4a64a] px-5 pb-5 pt-6 text-center">
          <Ticket className="mx-auto mb-3 text-[#f4d58d]" size={30} />
          <p className="adv-display text-2xl leading-tight">{item.premio}</p>
          <p className="mt-3 text-base leading-relaxed">{item.detalle}</p>
          <div className="relative -mx-7 my-5 border-t-2 border-dashed border-[#d4a64a]/70">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#f6ecd9]" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#f6ecd9]" />
          </div>
          <p className="text-sm text-[#f4d58d]">
            Válido para {NOMBRE}. Canjeable cuando quieras. N.º {String(item.dia).padStart(2, "0")}
          </p>
        </div>
      </div>
    );
  }

  if (item.tipo === "cancion") {
    return (
      <div className="rounded-2xl bg-[#1f3d2f] p-5 text-center text-[#f6ecd9]">
        <Music className="mx-auto mb-3 text-[#f4d58d]" size={32} />
        <p className="adv-display text-2xl leading-tight">{item.cancion}</p>
        <p className="mt-1 text-sm opacity-80">{item.artista}</p>
        <p className="my-5 text-base leading-relaxed">{item.dedicatoria}</p>
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#f4d58d] px-5 font-bold text-[#14291f]"
        >
          Abrir en Spotify <ExternalLink size={18} />
        </a>
      </div>
    );
  }

  return <p className="whitespace-pre-line text-lg leading-relaxed">{item.texto}</p>;
}

function Modal({ item, onCerrar }) {
  const cerrarRef = useRef(null);

  useEffect(() => {
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cerrarRef.current?.focus();
    // El único elemento enfocable además del botón cerrar es el link de Spotify.
    const alTeclear = (e) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", alTeclear);
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [onCerrar]);

  return (
    <div className="adv-fundido fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="adv-titulo-modal"
        onClick={(e) => e.stopPropagation()}
        className="adv-hoja max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[#f6ecd9] px-6 pt-5 text-[#3a1119] sm:rounded-[2rem]"
        style={{ paddingBottom: "calc(2rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#7a5a1e]">{item.dia} de diciembre</p>
            <h2 id="adv-titulo-modal" className="adv-display text-3xl leading-tight">{item.titulo}</h2>
          </div>
          <button ref={cerrarRef} onClick={onCerrar} aria-label="Cerrar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3a1119]/10">
            <X size={22} />
          </button>
        </div>
        <Contenido item={item} />
      </div>
    </div>
  );
}

/* =========================================================================
   6) Casilla
   ========================================================================= */
function Casilla({ item, estado, sacudiendo, onTocar }) {
  const especial = item.dia === DIA_ESPECIAL;
  const { Icono, nombre } = TIPOS[item.tipo];
  const bloqueada = estado === "bloqueada";
  const abierta = estado === "abierta";

  const fondo = abierta
    ? "bg-[#f6ecd9] text-[#5c1220]"
    : especial
      ? "bg-[#8a1c30] text-[#fff3d1]"
      : item.dia % 2
        ? "bg-[#5c1220] text-[#f6ecd9]"
        : "bg-[#1f3d2f] text-[#f6ecd9]";

  const borde = especial
    ? "border-[3px] border-[#f4d58d] shadow-[0_0_28px_rgba(244,213,141,0.55)]"
    : "border border-[#d4a64a]/50";

  return (
    <div className={`relative ${especial ? "col-span-2 row-span-2" : "aspect-square"} ${sacudiendo ? "adv-sacudir" : ""}`}>
      {estado === "disponible" && (
        <span aria-hidden="true" className="adv-pulso pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#f4d58d]" />
      )}
      <button
        onClick={() => onTocar(item)}
        aria-label={`${item.dia} de diciembre${especial ? ", día especial" : ""}: ${estado}`}
        className={`adv-casilla relative flex h-full w-full flex-col items-center justify-center rounded-2xl ${fondo} ${borde}`}
      >
        {especial && <Heart aria-hidden="true" size={38} className="mb-1 fill-current text-[#d4a64a]" />}
        <span className={`adv-display leading-none ${especial ? "text-7xl" : "text-4xl"}`}>{item.dia}</span>
        {especial && <span className="mt-2 px-2 text-sm font-medium">2 años y 5 meses</span>}
        <span className="mt-2 flex items-center gap-1 text-xs font-medium">
          {bloqueada ? (
            <Lock size={15} className="opacity-70" />
          ) : abierta ? (
            <><Icono size={15} /><span className="sr-only">{nombre}</span></>
          ) : (
            "Abrir"
          )}
        </span>
      </button>
    </div>
  );
}

/* =========================================================================
   7) Componente principal
   ========================================================================= */
export default function CalendarioAdviento() {
  const ahora = useAhora();
  const [preview, setPreview] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("preview") === "true"
  );
  const [abiertas, setAbiertas] = useState(leerAbiertas);
  // Las pruebas viven en memoria: no ensucian lo que ella ve después.
  const [abiertasPreview, setAbiertasPreview] = useState([]);
  const [seleccion, setSeleccion] = useState(null);
  const [aviso, setAviso] = useState("");
  const [sacudida, setSacudida] = useState(null);
  const [festejo, setFestejo] = useState(0);
  const toques = useRef([]);
  const relojes = useRef({});

  const visibles = preview ? abiertasPreview : abiertas;

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(abiertas));
    } catch {
      /* navegación privada o almacenamiento bloqueado */
    }
  }, [abiertas]);

  useEffect(() => () => Object.values(relojes.current).forEach(clearTimeout), []);

  const programar = (clave, fn, ms) => {
    clearTimeout(relojes.current[clave]);
    relojes.current[clave] = setTimeout(fn, ms);
  };

  // Secreto: 5 toques en menos de 2 segundos sobre el título.
  const toqueSecreto = () => {
    const t = Date.now();
    toques.current = [...toques.current.filter((x) => t - x < 2000), t];
    if (toques.current.length >= 5) {
      toques.current = [];
      setAbiertasPreview([]);
      setPreview((p) => !p);
    }
  };

  const tocar = (item) => {
    if (!preview && !yaLlego(item.dia, new Date())) {
      setAviso("Todavía falta, paciencia ✨");
      setSacudida(null);
      requestAnimationFrame(() => setSacudida(item.dia));
      programar("sacudida", () => setSacudida(null), 450);
      programar("aviso", () => setAviso(""), 2400);
      return;
    }
    setAviso("");
    const guardar = preview ? setAbiertasPreview : setAbiertas;
    guardar((prev) => (prev.includes(item.dia) ? prev : [...prev, item.dia]));
    setSeleccion(item);
    setFestejo((n) => n + 1);
    programar("festejo", () => setFestejo(0), 1200);
  };

  const cerrar = useCallback(() => setSeleccion(null), []);

  const estadoDe = (dia) => {
    if (!preview && !yaLlego(dia, ahora)) return "bloqueada";
    return visibles.includes(dia) ? "abierta" : "disponible";
  };

  return (
    <div className="adv min-h-screen select-none bg-[#14291f] text-[#f6ecd9]">
      <style>{ESTILOS}</style>
      <Nieve />

      <main
        className="relative mx-auto max-w-md px-4"
        style={{
          paddingTop: "calc(2rem + env(safe-area-inset-top))",
          paddingBottom: "calc(3rem + env(safe-area-inset-bottom))",
        }}
      >
        <header className="mb-7 text-center">
          <h1 onClick={toqueSecreto} className="adv-display text-[2.6rem] leading-[1.05]">
            Nuestro Adviento
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#f4d58d]">
            Para {NOMBRE}, una sorpresa por día hasta Nochebuena.
          </p>
          <p className="mt-1 text-sm opacity-80">
            Abriste {visibles.length} de {DIAS_ADVIENTO.length}
          </p>
          {preview && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#f4d58d] px-4 py-1.5 text-sm font-bold text-[#14291f]">
              <Eye size={16} /> Modo preview
            </p>
          )}
        </header>

        <div className="grid grid-cols-3 gap-3">
          {DIAS_ADVIENTO.map((item) => (
            <Casilla key={item.dia} item={item} estado={estadoDe(item.dia)} sacudiendo={sacudida === item.dia} onTocar={tocar} />
          ))}
        </div>
      </main>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
        {aviso && (
          <p className="adv-fundido rounded-full bg-[#f6ecd9] px-6 py-3 font-bold text-[#5c1220] shadow-xl">{aviso}</p>
        )}
      </div>

      {seleccion && <Modal item={seleccion} onCerrar={cerrar} />}
      {festejo > 0 && <Destellos key={festejo} />}
    </div>
  );
}
