/// <reference path="../pb_data/types.d.ts" />
// Crear, mover y eliminar secciones. Cada operación corre los puestos de las demás en una sola
// transacción. Solo admins. El contenido y la visibilidad se editan por la API normal de PocketBase.

// Crear: { type, position }. Si el puesto está ocupado, esa sección y las siguientes bajan un lugar.
routerAdd("POST", "/api/nsdlp/sections", (e) => {
  const { count, shift, parsePosition } = require(`${__hooks}/lib/sections.js`);
  const { isGallery } = require(`${__hooks}/lib/gallery.js`);
  const body = e.requestInfo().body;
  let record;

  e.app.runInTransaction((tx) => {
    // El tipo define la página: las `galeria_*` van en Galería y el resto en la portada.
    const page = tx.findFirstRecordByData("pages", "slug", isGallery(body.type) ? "galeria" : "home");
    const total = count(tx, page.id);
    const position = parsePosition(body.position, total + 1);

    shift(tx, page.id, position, total, 1);

    record = new Record(tx.findCollectionByNameOrId("sections"), {
      page: page.id,
      type: body.type,
      order: position,
      enabled: false,
      content: {},
    });
    tx.save(record);
  });

  return e.json(200, record);
}, $apis.requireAuth("admins"));

// Mover: { position }. Las secciones intermedias se corren para hacerle lugar.
routerAdd("POST", "/api/nsdlp/sections/{id}/move", (e) => {
  const { count, shift, parsePosition } = require(`${__hooks}/lib/sections.js`);
  const id = e.request.pathValue("id");
  const body = e.requestInfo().body;
  let record;

  e.app.runInTransaction((tx) => {
    record = tx.findRecordById("sections", id);
    const pageId = record.getString("page");
    const from = record.getInt("order");
    const total = count(tx, pageId);
    const to = parsePosition(body.position, total);
    if (to === from) return;

    // Sale de la fila mientras las demás se corren.
    record.set("order", total + 1);
    tx.save(record);
    if (to < from) shift(tx, pageId, to, from - 1, 1);
    else shift(tx, pageId, from + 1, to, -1);
    record.set("order", to);
    tx.save(record);
  });

  return e.json(200, record);
}, $apis.requireAuth("admins"));

// Eliminar: las secciones siguientes suben un lugar.
routerAdd("DELETE", "/api/nsdlp/sections/{id}", (e) => {
  const { count, shift } = require(`${__hooks}/lib/sections.js`);
  const id = e.request.pathValue("id");

  e.app.runInTransaction((tx) => {
    const record = tx.findRecordById("sections", id);
    const pageId = record.getString("page");
    const order = record.getInt("order");
    const total = count(tx, pageId);

    tx.delete(record);
    shift(tx, pageId, order + 1, total, -1);
  });

  return e.noContent(204);
}, $apis.requireAuth("admins"));

// Al guardar o mostrar una sección de Galería se revisan sus límites de textos y fotos.
onRecordUpdateRequest((e) => {
  const { isGallery, problem } = require(`${__hooks}/lib/gallery.js`);
  const type = e.record.getString("type");
  if (isGallery(type)) {
    const content = JSON.parse(e.record.getString("content") || "{}");
    const message = problem(type, content, e.record.getBool("enabled"));
    if (message) throw new BadRequestError(message);
  }
  e.next();
}, "sections");
