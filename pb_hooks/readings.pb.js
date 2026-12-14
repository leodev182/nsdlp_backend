/// <reference path="../pb_data/types.d.ts" />
// Mantiene guardadas las lecturas de hoy y de los próximos 7 días (decisión 0008).
// Corre cada hora, pero solo consulta la fuente por los días que faltan o que toca revisar.
cronAdd("daily_readings", "20 * * * *", () => {
  require(`${__hooks}/lib/readings-sync.js`).sync($app);
});
