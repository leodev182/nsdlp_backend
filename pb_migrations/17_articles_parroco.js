/// <reference path="../pb_data/types.d.ts" />
// Párroco y Equipo pastoral: dos textos que la web muestra juntos en una sola página.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("articles");
  for (const [slug, title] of [["parroco", "Párroco"], ["equipo-pastoral", "Equipo pastoral"]]) {
    app.save(new Record(collection, { slug, title, text: "", photos: [], enabled: false }));
  }
}, (app) => {
  // Borra los dos textos; las fotos siguen en Cloudinary.
  for (const slug of ["parroco", "equipo-pastoral"]) {
    app.delete(app.findFirstRecordByData("articles", "slug", slug));
  }
});
