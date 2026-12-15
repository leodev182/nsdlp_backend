/// <reference path="../pb_data/types.d.ts" />
// Al guardar o mostrar Historia o Misión y valores se revisan sus límites.
onRecordUpdateRequest((e) => {
  const { problem } = require(`${__hooks}/lib/article.js`);
  const message = problem({
    title: e.record.getString("title"),
    text: e.record.getString("text"),
    photos: JSON.parse(e.record.getString("photos") || "[]"),
    visible: e.record.getBool("enabled"),
  });
  if (message) throw new BadRequestError(message);
  e.next();
}, "articles");
