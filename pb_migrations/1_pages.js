/// <reference path="../pb_data/types.d.ts" />
// Páginas del sitio (home, historia, párroco…). El público solo ve las activas.
migrate((app) => {
  const collection = new Collection({
    name: "pages",
    type: "base",
    fields: [
      { name: "slug",        type: "text",   required: true, pattern: "^[a-z0-9-]+$" },
      { name: "title",       type: "text",   required: true },
      { name: "description", type: "text",   required: false },
      { name: "enabled",     type: "bool",   required: false },
      { name: "show_in_nav", type: "bool",   required: false },
      { name: "order",       type: "number", required: false },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_pages_slug ON pages (slug)"],
    // Público: solo páginas activas. Escritura: solo admins.
    listRule:   "enabled = true || @request.auth.collectionName = 'admins'",
    viewRule:   "enabled = true || @request.auth.collectionName = 'admins'",
    createRule: "@request.auth.collectionName = 'admins'",
    updateRule: "@request.auth.collectionName = 'admins'",
    deleteRule: "@request.auth.collectionName = 'admins'",
  });
  app.save(collection);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("pages"));
});
