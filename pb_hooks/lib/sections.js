// Puestos de las secciones: siempre 1..N sin huecos dentro de cada página.
// Usar con el `txApp` de una transacción, para que no quede nada a medias.

function count(app, pageId) {
  return app.countRecords("sections", $dbx.hashExp({ page: pageId }));
}

// Corre `delta` lugares los puestos entre `from` y `to` (inclusive).
// Va en dos pasos (negativos y luego positivos) porque el índice único se revisa fila por fila.
function shift(app, pageId, from, to, delta) {
  app.db()
    .newQuery("UPDATE sections SET `order` = -(`order` + {:delta}) WHERE page = {:page} AND `order` BETWEEN {:from} AND {:to}")
    .bind({ delta: delta, page: pageId, from: from, to: to })
    .execute();
  app.db()
    .newQuery("UPDATE sections SET `order` = -`order` WHERE page = {:page} AND `order` < 0")
    .bind({ page: pageId })
    .execute();
}

// Valida el puesto pedido; `max` es el último permitido.
function parsePosition(value, max) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) {
    throw new BadRequestError(`El puesto debe ser un número entre 1 y ${max}.`);
  }
  return value;
}

module.exports = { count, shift, parsePosition };
