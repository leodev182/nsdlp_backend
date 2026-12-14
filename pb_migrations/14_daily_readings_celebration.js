/// <reference path="../pb_data/types.d.ts" />
// Celebración del día ("San Juan de la Cruz") y color litúrgico, tal como los trae la fuente.
// Vacíos si la página del día no los indica.
migrate((app) => {
  const col = app.findCollectionByNameOrId("daily_readings");
  col.fields.add(new TextField({ name: "celebration" }));
  col.fields.add(new SelectField({ name: "color", maxSelect: 1, values: ["morado", "blanco", "rojo", "verde", "rosado"] }));
  app.save(col);

  // Los días ya guardados quedan como vencidos: la próxima corrida los vuelve a leer y los completa.
  app.db().newQuery("UPDATE daily_readings SET updated = ''").execute();
}, (app) => {
  const col = app.findCollectionByNameOrId("daily_readings");
  col.fields.removeByName("celebration");
  col.fields.removeByName("color");
  app.save(col);
});
