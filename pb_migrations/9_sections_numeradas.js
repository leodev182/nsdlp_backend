/// <reference path="../pb_data/types.d.ts" />
// Secciones numeradas: no tienen nombre propio, se llaman "Sección N" según su puesto (`order`).
// - Se borran las secciones de ejemplo del seed.
// - Se quitan `slug` y `label`; `order` pasa a ser obligatorio y único por página.
// - `type` pasa al catálogo de bloques v1 (decisión 0003).
// - Crear, mover y eliminar solo por /api/nsdlp/sections (pb_hooks/sections.pb.js), que corre los puestos.
migrate((app) => {
  const ADMIN = "@request.auth.collectionName = 'admins'";

  for (const slug of ["sacramentos", "colaboracion", "contacto"]) {
    for (const rec of app.findAllRecords("sections", $dbx.hashExp({ slug }))) {
      app.delete(rec);
    }
  }

  const col = app.findCollectionByNameOrId("sections");
  col.indexes = ["CREATE UNIQUE INDEX idx_sections_page_order ON sections (page, `order`)"];
  col.fields.removeByName("slug");
  col.fields.removeByName("label");
  col.fields.getByName("type").values = ["texto", "texto_imagen", "tarjetas_verticales", "tarjetas_horizontales", "galeria", "carrusel"];

  const order = col.fields.getByName("order");
  order.required = true;
  order.onlyInt = true;
  order.min = 1;

  col.createRule = null;
  col.deleteRule = null;
  // Los admins editan contenido y visibilidad; el puesto, la página y el tipo no se tocan por aquí.
  col.updateRule = `${ADMIN} && @request.body.order:isset = false && @request.body.page:isset = false && @request.body.type:isset = false`;
  app.save(col);
}, (app) => {
  // Vuelve al esquema anterior sin registros: el contenido previo solo está en el respaldo.
  const ADMIN = "@request.auth.collectionName = 'admins'";
  for (const rec of app.findAllRecords("sections")) app.delete(rec);

  const col = app.findCollectionByNameOrId("sections");
  const order = col.fields.getByName("order");
  order.required = false;
  order.onlyInt = false;
  order.min = null;
  col.fields.getByName("type").values = ["horarios", "sacramentos", "colaboracion", "contacto", "texto"];
  col.fields.add(new TextField({ name: "slug", required: true, pattern: "^[a-z0-9-]+$" }));
  col.fields.add(new TextField({ name: "label", required: true }));
  col.indexes = ["CREATE UNIQUE INDEX idx_sections_page_slug ON sections (page, slug)"];
  col.createRule = ADMIN;
  col.updateRule = ADMIN;
  col.deleteRule = ADMIN;
  app.save(col);
});
