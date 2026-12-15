/// <reference path="../pb_data/types.d.ts" />
// Los siete sacramentos: se suman tres a los cuatro de la migración 18.
// Los grupos (iniciación, curación, servicio) son fijos en la web y en el admin.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("articles");
  for (const [slug, title] of [
    ["eucaristia", "Eucaristía"],
    ["uncion-de-los-enfermos", "Unción de los enfermos"],
    ["orden-sacerdotal", "Orden sacerdotal"],
  ]) {
    app.save(new Record(collection, { slug, title, text: "", photos: [], enabled: false }));
  }

  // Solo si nadie lo cambió antes.
  const penitencia = app.findFirstRecordByData("articles", "slug", "penitencia");
  if (penitencia.getString("title") === "Penitencia") {
    penitencia.set("title", "Penitencia o Reconciliación (Confesión)");
    app.save(penitencia);
  }
}, (app) => {
  // Borra los tres textos; las fotos siguen en Cloudinary.
  for (const slug of ["eucaristia", "uncion-de-los-enfermos", "orden-sacerdotal"]) {
    app.delete(app.findFirstRecordByData("articles", "slug", slug));
  }
  const penitencia = app.findFirstRecordByData("articles", "slug", "penitencia");
  if (penitencia.getString("title") === "Penitencia o Reconciliación (Confesión)") {
    penitencia.set("title", "Penitencia");
    app.save(penitencia);
  }
});
