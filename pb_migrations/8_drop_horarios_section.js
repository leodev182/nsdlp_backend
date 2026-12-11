/// <reference path="../pb_data/types.d.ts" />
// Quita la sección "horarios" del seed: duplicaba la franja de información del hero (decisión 0005),
// que es donde ahora se editan horarios, dirección y contacto.
migrate((app) => {
  try {
    const rec = app.findFirstRecordByData("sections", "slug", "horarios");
    app.delete(rec);
  } catch (_) {
    // ya no existe: nada que hacer
  }
}, (app) => {
  const col = app.findCollectionByNameOrId("sections");
  const home = app.findFirstRecordByData("pages", "slug", "home");
  app.save(new Record(col, {
    page: home.id,
    slug: "horarios",
    type: "horarios",
    label: "Horarios de Misa",
    order: 1,
    enabled: true,
    content: { timesbar: [] },
  }));
});
