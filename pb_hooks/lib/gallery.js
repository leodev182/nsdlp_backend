// Secciones de la página Galería: tipos y límites.
// El admin usa los mismos números para avisar antes de guardar (admin/src/app/core/gallery-types.ts):
// si cambian aquí, cambiarlos allá.
const PREFIX = "galeria_";
const MAX_TITLE_WORDS = 8;
const MAX_SUBTITLE_WORDS = 25;
// Cantidad de fotos y, si llevan texto, cuántas palabras por foto.
const PHOTOS = {
  galeria_carrusel: { min: 3, max: 10 },
  galeria_cuadricula: { min: 3, max: 24 },
  galeria_cuadrada: { min: 4, max: 24 },
  galeria_mosaico: { min: 5, max: 5 },
  galeria_retratos: { min: 3, max: 12 },
  galeria_panoramica: { min: 1, max: 1 },
  galeria_muro: { min: 4, max: 20 },
  galeria_album: { min: 3, max: 12, words: 12 },
  galeria_relato: { min: 2, max: 8, words: 40 },
  galeria_antes_despues: { min: 2, max: 2 },
};

const isGallery = (type) => String(type).startsWith(PREFIX);
const words = (text) => String(text || "").trim().split(/\s+/).filter(Boolean).length;
const photos = (n) => (n === 1 ? "1 foto" : `${n} fotos`);

// Devuelve qué está mal, o "" si se puede guardar. Una sección oculta puede quedar a medias.
function problem(type, content, visible) {
  const limits = PHOTOS[type];
  if (!limits) return "Ese tipo de galería no existe.";

  const c = content || {};
  if (words(c.title) > MAX_TITLE_WORDS) return `El título puede tener hasta ${MAX_TITLE_WORDS} palabras.`;
  if (words(c.subtitle) > MAX_SUBTITLE_WORDS) return `El subtítulo puede tener hasta ${MAX_SUBTITLE_WORDS} palabras.`;

  const items = Array.isArray(c.items) ? c.items : [];
  if (items.some((i) => !i || typeof i.image !== "string" || !/^[\w\/-]{1,200}$/.test(i.image))) return "Hay una foto que no es válida.";
  if (items.length > limits.max) return `Este tipo de galería lleva hasta ${photos(limits.max)}.`;
  const maxWords = limits.words || 0;
  if (items.some((i) => words(i.text) > maxWords)) return maxWords ? `El texto de cada foto puede tener hasta ${maxWords} palabras.` : "Este tipo de galería no lleva texto en las fotos.";

  if (visible && !words(c.title)) return "Falta el título.";
  if (visible && items.length < limits.min) return `Para mostrarla en la web necesita al menos ${photos(limits.min)}.`;
  return "";
}

module.exports = { isGallery, problem };
