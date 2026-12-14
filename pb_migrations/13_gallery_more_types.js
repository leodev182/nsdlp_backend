/// <reference path="../pb_data/types.d.ts" />
// Cinco tipos más para la página Galería. Sus límites están en pb_hooks/lib/gallery.js.
migrate((app) => {
  const col = app.findCollectionByNameOrId("sections");
  const type = col.fields.getByName("type");
  type.values = [...type.values, "galeria_panoramica", "galeria_muro", "galeria_album", "galeria_relato", "galeria_antes_despues"];
  app.save(col);
}, (app) => {
  const added = ["galeria_panoramica", "galeria_muro", "galeria_album", "galeria_relato", "galeria_antes_despues"];
  // Se eliminan las secciones de estos tipos y las demás se renumeran; las fotos siguen en Cloudinary.
  const page = app.findFirstRecordByData("pages", "slug", "galeria");
  const all = app.findRecordsByFilter("sections", "page = {:page}", "order", 0, 0, { page: page.id });
  let order = 0;
  for (const rec of all) {
    if (added.includes(rec.getString("type"))) {
      app.delete(rec);
      continue;
    }
    rec.set("order", ++order);
    app.save(rec);
  }

  const col = app.findCollectionByNameOrId("sections");
  const type = col.fields.getByName("type");
  type.values = [...type.values].filter((t) => !added.includes(t));
  app.save(col);
});
