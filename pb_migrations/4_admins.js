/// <reference path="../pb_data/types.d.ts" />
// Editores del sitio (máx. ~4). Decisión 0002: el alta y la baja las hace SOLO el
// superusuario desde el panel /_/. Los admins no se registran ni se crean/borran entre sí.
migrate(
  (app) => {
    const collection = new Collection({
      name: 'admins',
      type: 'auth',
      fields: [
        { name: 'name', type: 'text', required: false },
      ],
      // null = solo superusuario.
      createRule: null,
      deleteRule: null,
      // Los admins se ven entre sí (pantalla "Administradores" del admin).
      listRule: "@request.auth.collectionName = 'admins'",
      viewRule: "@request.auth.collectionName = 'admins'",
      // Cada uno edita solo su propio registro y no puede auto-verificarse.
      updateRule: "@request.auth.id = id && @request.body.verified:isset = false",
      authRule: '',
      passwordAuth: { enabled: true, identityFields: ['email'] },
      oauth2: { enabled: false },
    });

    app.save(collection);
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('admins'));
  }
);
