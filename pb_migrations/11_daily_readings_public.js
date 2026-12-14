/// <reference path="../pb_data/types.d.ts" />
// Las lecturas del día pasan a ser públicas: la web las muestra en /lecturas, citando la fuente.
// Solo lectura: crear, editar y borrar sigue siendo exclusivo de la tarea automática.
migrate((app) => {
  const col = app.findCollectionByNameOrId("daily_readings");
  col.listRule = "";
  col.viewRule = "";
  app.save(col);
}, (app) => {
  const ADMIN = "@request.auth.collectionName = 'admins'";
  const col = app.findCollectionByNameOrId("daily_readings");
  col.listRule = ADMIN;
  col.viewRule = ADMIN;
  app.save(col);
});
