/// <reference path="../pb_data/types.d.ts" />
// Lecturas de la misa de cada día (decisión 0008). Las llena sola la tarea de pb_hooks/readings.pb.js.
// - status "ok": el día trae sus lecturas completas. "link": no se pudo leer con certeza (Navidad,
//   Semana Santa…); se muestra solo `source_url`, y `note` dice por qué.
// - Por ahora solo la ven los admins: se abre al público al tener el permiso del Arzobispado.
migrate((app) => {
  const ADMIN = "@request.auth.collectionName = 'admins'";
  app.save(new Collection({
    name: "daily_readings",
    type: "base",
    fields: [
      { name: "date",           type: "text", required: true, pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
      { name: "status",         type: "select", required: true, maxSelect: 1, values: ["ok", "link"] },
      { name: "note",           type: "text" },
      { name: "source_url",     type: "url", required: true },
      // Lecturas y evangelio: { title, citation, summary, text: [párrafos] }
      // Salmo: { citation, response, text: [estrofas] }
      { name: "first_reading",  type: "json" },
      { name: "psalm",          type: "json" },
      { name: "second_reading", type: "json" },
      { name: "gospel",         type: "json" },
      { name: "created",        type: "autodate", onCreate: true },
      { name: "updated",        type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_daily_readings_date ON daily_readings (date)"],
    listRule: ADMIN,
    viewRule: ADMIN,
    createRule: null,
    updateRule: null,
    deleteRule: null,
  }));
}, (app) => {
  app.delete(app.findCollectionByNameOrId("daily_readings"));
});
