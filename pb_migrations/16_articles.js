/// <reference path="../pb_data/types.d.ts" />
// Páginas de texto con fotos (Historia, Misión y valores): título, texto y hasta 3 fotos.
// El diseño es fijo en la web. Los registros los crea una migración: nadie los crea ni los borra.
// Los límites viven en pb_hooks/lib/article.js.
migrate((app) => {
  const collection = new Collection({
    name: "articles",
    type: "base",
    fields: [
      { name: "slug",    type: "text", required: true, pattern: "^[a-z0-9-]+$" },
      { name: "enabled", type: "bool" },
      { name: "title",   type: "text" },
      // HTML simple: párrafos, negrita, cursiva, listas y enlaces. La web lo limpia antes de mostrarlo.
      { name: "text",    type: "text", max: 60000 },
      // [{ image, caption, width, height }]
      { name: "photos",  type: "json" },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_articles_slug ON articles (slug)"],
    listRule: "enabled = true || @request.auth.collectionName = 'admins'",
    viewRule: "enabled = true || @request.auth.collectionName = 'admins'",
    createRule: null,
    updateRule: "@request.auth.collectionName = 'admins' && @request.body.slug:isset = false",
    deleteRule: null,
  });
  app.save(collection);

  for (const [slug, title] of [["historia", "Historia"], ["mision-y-valores", "Misión y valores"]]) {
    app.save(new Record(collection, { slug, title, text: "", photos: [], enabled: false }));
  }
}, (app) => {
  // Borra los textos; las fotos siguen en Cloudinary.
  app.delete(app.findCollectionByNameOrId("articles"));
});
