/// <reference path="../pb_data/types.d.ts" />
// PocketBase crea por defecto la colección `users` con registro público abierto.
// Este sitio no tiene usuarios públicos: solo `admins` (alta manual por el superusuario).
migrate((app) => {
  try {
    app.delete(app.findCollectionByNameOrId("users"));
  } catch (_) {
    // Ya no existe: nada que hacer.
  }
}, (app) => {
  // Sin vuelta atrás: no se recrea una colección con registro abierto.
});
