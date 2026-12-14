/// <reference path="../pb_data/types.d.ts" />
// Página Galería: se arma con secciones de fotos propias (`galeria_*`), numeradas aparte de la portada.
// Los límites de cada tipo viven en pb_hooks/lib/gallery.js.
migrate((app) => {
  const GALLERY_TYPES = ["galeria_carrusel", "galeria_cuadricula", "galeria_cuadrada", "galeria_mosaico", "galeria_retratos"];
  app.save(new Record(app.findCollectionByNameOrId("pages"), {
    slug: "galeria",
    title: "Galería",
    enabled: true,
    show_in_nav: true,
    order: 2,
  }));

  const col = app.findCollectionByNameOrId("sections");
  const type = col.fields.getByName("type");
  type.values = [...type.values, ...GALLERY_TYPES];
  app.save(col);
}, (app) => {
  // Borra la página con sus secciones; las fotos siguen en Cloudinary.
  app.delete(app.findFirstRecordByData("pages", "slug", "galeria"));

  const col = app.findCollectionByNameOrId("sections");
  const type = col.fields.getByName("type");
  type.values = [...type.values].filter((t) => !t.startsWith("galeria_"));
  app.save(col);
});
