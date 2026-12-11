/// <reference path="../pb_data/types.d.ts" />
// Contenido inicial: página "home" con sus secciones editables.
// Header, hero, ubicación y footer son fijos en código (decisión 0002/0003): no van aquí.
migrate((app) => {
  // ── Página home ────────────────────────────────────────────────
  const pages = app.findCollectionByNameOrId("pages");
  const home = new Record(pages, {
    slug: "home",
    title: "Inicio",
    description: "Parroquia Nuestra Señora de la Paz · Ñuñoa, Región Metropolitana, Chile.",
    enabled: true,
    show_in_nav: true,
    order: 1,
  });
  app.save(home);

  // ── Secciones del home ─────────────────────────────────────────
  const sectionsCol = app.findCollectionByNameOrId("sections");
  const sections = [
    {
      slug: "horarios",
      type: "horarios",
      label: "Horarios de Misa",
      order: 1,
      content: {
        timesbar: [
          { label: "LUNES A SÁBADO", value: "19:30 y 20:00 hrs" },
          { label: "DOMINGO",        value: "10:30 · 12:00 · 20:00 hrs" },
          { label: "DIRECCIÓN",      value: "Av. Echeñique 4243, Ñuñoa" },
          { label: "CONTACTO",       value: "+56 2 2225 7817" },
        ],
      },
    },
    {
      slug: "sacramentos",
      type: "sacramentos",
      label: "Sacramentos",
      order: 2,
      content: {
        cards: [
          { title: "Bautismo",          desc: "El primer sacramento, puerta de la fe y de la vida en Cristo." },
          { title: "Confirmación",      desc: "Fortalece la gracia bautismal y sella al cristiano con el Espíritu Santo." },
          { title: "Eucaristía",        desc: "El centro de la vida cristiana. Cuerpo y Sangre de Cristo." },
          { title: "Matrimonio",        desc: "La unión sagrada entre un hombre y una mujer ante Dios." },
          { title: "Penitencia",        desc: "El sacramento de la reconciliación y el perdón de los pecados." },
          { title: "Unción de Enfermos",desc: "Fortaleza y consuelo para quienes enfrentan la enfermedad." },
        ],
      },
    },
    {
      slug: "colaboracion",
      type: "colaboracion",
      label: "Noticias y Colaboración",
      order: 3,
      content: {
        cards: [
          {
            title: "Súmate al 1% Parroquial",
            body: "Tu contribución mensual del 1% permite sostener las obras de evangelización, el mantenimiento de nuestro templo y la ayuda social comunitaria.",
            cta_label: "Inscribir mi 1%",
            href: "#",
          },
          {
            title: "Campaña de Donaciones",
            body: "Agradecemos tus aportes y colectas para el sostenimiento de nuestras actividades sociales y ayuda a las familias más necesitadas de la comuna.",
            cta_label: "Hacer una Donación",
            href: "#",
          },
        ],
      },
    },
    {
      slug: "contacto",
      type: "contacto",
      label: "Contacto",
      order: 4,
      content: {
        heading: "Estamos aquí\npara ti",
        items: [
          { label: "DIRECCIÓN",  value: "Av. Echeñique 4243, Ñuñoa, R.M.", href: null },
          { label: "TELÉFONO",   value: "+56 2 2225 7817",                  href: "tel:+56222257817" },
          { label: "EMAIL",      value: "nuestra.sra.de.la.paz@gmail.com",  href: "mailto:nuestra.sra.de.la.paz@gmail.com" },
          { label: "SECRETARÍA", value: "Pbro. Enrique Bernardo Faúndez V.",href: null },
        ],
      },
    },
  ];

  for (const data of sections) {
    app.save(new Record(sectionsCol, { ...data, page: home.id, enabled: true }));
  }

}, (app) => {
  // Borrar las páginas elimina sus secciones (cascadeDelete).
  for (const r of app.findAllRecords("pages")) app.delete(r);
});
