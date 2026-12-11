/// <reference path="../pb_data/types.d.ts" />
// Ajustes de la app para cuando está expuesta a internet (Funnel o VPS):
// - Límite de peticiones (frena fuerza bruta en el login y abuso de la API).
// - IP real del cliente desde X-Real-IP, que pone nuestro nginx.
migrate((app) => {
  const settings = app.settings();

  settings.meta.appName = "Parroquia Nuestra Señora de la Paz";

  settings.rateLimits.enabled = true;

  settings.trustedProxy.headers = ["X-Real-IP"];
  settings.trustedProxy.useLeftmostIP = false;

  app.save(settings);
}, (app) => {
  const settings = app.settings();
  settings.rateLimits.enabled = false;
  settings.trustedProxy.headers = [];
  app.save(settings);
});
