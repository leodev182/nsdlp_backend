/// <reference path="../pb_data/types.d.ts" />
// Bloques de cada página. `type` indica qué componente renderiza la web.
migrate((app) => {
  const pages = app.findCollectionByNameOrId("pages");

  const collection = new Collection({
    name: "sections",
    type: "base",
    fields: [
      {
        name: "page",
        type: "relation",
        required: true,
        collectionId: pages.id,
        maxSelect: 1,
        cascadeDelete: true,
      },
      { name: "slug",    type: "text",   required: true, pattern: "^[a-z0-9-]+$" },
      {
        name: "type",
        type: "select",
        required: true,
        maxSelect: 1,
        values: ["horarios", "sacramentos", "colaboracion", "contacto", "texto"],
      },
      { name: "label",   type: "text",   required: true },
      { name: "enabled", type: "bool",   required: false },
      { name: "order",   type: "number", required: false },
      { name: "content", type: "json",   required: false },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_sections_page_slug ON sections (page, slug)"],
    // Público: solo secciones activas de páginas activas. Escritura: solo admins.
    listRule:   "(enabled = true && page.enabled = true) || @request.auth.collectionName = 'admins'",
    viewRule:   "(enabled = true && page.enabled = true) || @request.auth.collectionName = 'admins'",
    createRule: "@request.auth.collectionName = 'admins'",
    updateRule: "@request.auth.collectionName = 'admins'",
    deleteRule: "@request.auth.collectionName = 'admins'",
  });
  app.save(collection);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("sections"));
});
