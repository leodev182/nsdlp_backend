/// <reference path="../pb_data/types.d.ts" />
// Sacramentos: cuatro textos que la web muestra juntos en /sacramentos.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("articles");
  for (const [slug, title] of [
    ["bautismo", "Bautismo"],
    ["confirmacion", "Confirmación"],
    ["matrimonio", "Matrimonio"],
    ["penitencia", "Penitencia"],
  ]) {
    app.save(new Record(collection, { slug, title, text: "", photos: [], enabled: false }));
  }
}, (app) => {
  // Borra los cuatro textos; las fotos siguen en Cloudinary.
  for (const slug of ["bautismo", "confirmacion", "matrimonio", "penitencia"]) {
    app.delete(app.findFirstRecordByData("articles", "slug", slug));
  }
});
