/// <reference path="../pb_data/types.d.ts" />
// Firma de subidas a Cloudinary (decisión 0005).
// El admin pide una firma, sube la imagen directo a Cloudinary y guarda el public_id en PocketBase.
// El API secret solo existe aquí (variable de entorno); nunca llega al navegador.
// Solo responde a admins logueados.
routerAdd("POST", "/api/nsdlp/cloudinary-signature", (e) => {
  const sha1 = require(`${__hooks}/lib/sha1.js`);

  const cloudName = $os.getenv("CLOUDINARY_CLOUD_NAME");
  const apiKey = $os.getenv("CLOUDINARY_API_KEY");
  const apiSecret = $os.getenv("CLOUDINARY_API_SECRET");
  if (!cloudName || !apiKey || !apiSecret) {
    throw new BadRequestError("Cloudinary no está configurado en el servidor.");
  }

  const folder = "nsdlp";
  // Etiqueta opcional para encontrar las fotos en Cloudinary; solo las conocidas.
  const tags = e.requestInfo().body.tag === "galeria" ? "galeria" : "";
  const timestamp = Math.floor(Date.now() / 1000);
  // Parámetros firmados en orden alfabético, como exige Cloudinary.
  const toSign = `folder=${folder}${tags && `&tags=${tags}`}&timestamp=${timestamp}`;
  const signature = sha1(toSign + apiSecret);

  return e.json(200, { cloudName, apiKey, folder, tags, timestamp, signature });
}, $apis.requireAuth("admins"));
