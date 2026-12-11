/// <reference path="../pb_data/types.d.ts" />
// Crea el primer admin desde variables de entorno (ADMIN_EMAIL, ADMIN_PASSWORD).
// Si faltan, no crea nada: los admins se crean desde el panel /_/.
// Nada sensible queda en el repo.
migrate((app) => {
  const email = $os.getenv("ADMIN_EMAIL");
  const password = $os.getenv("ADMIN_PASSWORD");

  if (!email || !password) {
    console.log("[5_admins_seed] ADMIN_EMAIL/ADMIN_PASSWORD no definidos: no se crea el primer admin.");
    return;
  }
  if (password.length < 12) {
    console.log("[5_admins_seed] ADMIN_PASSWORD debe tener al menos 12 caracteres: no se crea el primer admin.");
    return;
  }

  // Idempotente: si ya existe, no hace nada.
  try {
    app.findAuthRecordByEmail("admins", email);
    return;
  } catch (_) {}

  const record = new Record(app.findCollectionByNameOrId("admins"), {
    email,
    name: "",
    verified: true,
    emailVisibility: true,
  });
  record.setPassword(password);
  app.save(record);
}, (app) => {
  const email = $os.getenv("ADMIN_EMAIL");
  if (!email) return;
  try {
    app.delete(app.findAuthRecordByEmail("admins", email));
  } catch (_) {}
});
