// Páginas de texto con fotos: límites. El admin avisa con los mismos números antes de guardar
// (admin/src/app/core/services/articles.service.ts): si cambian aquí, cambiarlos allá.
const MAX_PHOTOS = 3;
const MAX_TITLE = 80;

const isEmpty = (html) => !String(html || "").replace(/<[^>]*>|&nbsp;|\s/g, "");

// Devuelve qué está mal, o "" si se puede guardar. Una página oculta puede quedar a medias.
function problem({ title, text, photos, visible }) {
  if (title.trim().length > MAX_TITLE) return `El título puede tener hasta ${MAX_TITLE} letras.`;
  if (!Array.isArray(photos)) return "Las fotos no son válidas.";
  if (photos.length > MAX_PHOTOS) return `Esta página lleva hasta ${MAX_PHOTOS} fotos.`;
  if (photos.some((p) => !p || typeof p.image !== "string" || !/^[\w\/-]{1,200}$/.test(p.image))) return "Hay una foto que no es válida.";
  if (visible && !title.trim()) return "Falta el título.";
  if (visible && isEmpty(text)) return "Falta el texto.";
  return "";
}

module.exports = { problem };
