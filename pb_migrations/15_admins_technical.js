/// <reference path="../pb_data/types.d.ts" />
// Cuentas técnicas (soporte del sitio): entran y editan igual, pero no salen en la pantalla
// "Administradores". La marca la pone solo el superusuario.
migrate((app) => {
  const col = app.findCollectionByNameOrId("admins");
  col.fields.add(new BoolField({ name: "technical", hidden: true }));
  app.save(col);

  col.listRule = "@request.auth.collectionName = 'admins' && technical = false";
  col.viewRule = "@request.auth.collectionName = 'admins' && (technical = false || id = @request.auth.id)";
  col.updateRule = "@request.auth.id = id && @request.body.verified:isset = false && @request.body.technical:isset = false";
  app.save(col);
}, (app) => {
  const col = app.findCollectionByNameOrId("admins");
  col.listRule = "@request.auth.collectionName = 'admins'";
  col.viewRule = "@request.auth.collectionName = 'admins'";
  col.updateRule = "@request.auth.id = id && @request.body.verified:isset = false";
  col.fields.removeByName("technical");
  app.save(col);
});
