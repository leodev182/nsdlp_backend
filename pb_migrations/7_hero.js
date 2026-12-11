/// <reference path="../pb_data/types.d.ts" />
// Hero de la portada (decisión 0005): imagen (Cloudinary), textos, botones y franja de información.
// El diseño es fijo en código; aquí solo el contenido. Un único registro: nadie crea ni borra.
migrate((app) => {
  const ADMIN = "@request.auth.collectionName = 'admins'";
  const collection = new Collection({
    name: "hero",
    type: "base",
    fields: [
      { name: "image_public_id",     type: "text", required: false },
      { name: "image_alt",           type: "text", required: false },
      { name: "location_tag",        type: "text", required: false },
      { name: "title",               type: "text", required: true },
      { name: "subtitle",            type: "text", required: false },
      { name: "cta_primary_label",   type: "text", required: false },
      { name: "cta_primary_href",    type: "text", required: false },
      { name: "cta_secondary_label", type: "text", required: false },
      { name: "cta_secondary_href",  type: "text", required: false },
      // Franja de información: [{ label, value }]
      { name: "info_bar",            type: "json", required: false },
    ],
    listRule: "",
    viewRule: "",
    createRule: null,
    updateRule: ADMIN,
    deleteRule: null,
  });
  app.save(collection);

  app.save(new Record(collection, {
    image_public_id: "",
    image_alt: "Fachada de la Parroquia Nuestra Señora de la Paz",
    location_tag: "ÑUÑOA · REGIÓN METROPOLITANA · CHILE",
    title: "Bienvenidos a\nNuestra Señora de la Paz",
    subtitle: "Bienvenidos a nuestra comunidad de fe.\nUnidos en la oración y el servicio.",
    cta_primary_label: "Ver Calendario",
    cta_primary_href: "#horarios",
    cta_secondary_label: "Nuestra Parroquia",
    cta_secondary_href: "#parroquia",
    info_bar: [
      { label: "LUNES A SÁBADO", value: "19:30 y 20:00 hrs" },
      { label: "DOMINGO",        value: "10:30 · 12:00 · 20:00 hrs" },
      { label: "DIRECCIÓN",      value: "Av. Echeñique 4243, Ñuñoa" },
      { label: "CONTACTO",       value: "+56 2 2225 7817" },
    ],
  }));
}, (app) => {
  app.delete(app.findCollectionByNameOrId("hero"));
});
