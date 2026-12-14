// Trae las lecturas desde eucaristiadiaria.cl y las guarda en `daily_readings`.
const { parse, parseHeader } = require(`${__hooks}/lib/readings.js`);

const SOURCE = "https://www.eucaristiadiaria.cl/dia_cal.php?fecha=";
const DAYS_AHEAD = 7;
const DAYS_KEPT = 7;
const PAUSE_MS = 10000; // Crawl-delay de su robots.txt
// Cada cuánto se vuelve a revisar un día ya guardado, por si la fuente corrige algo.
const RECHECK_HOURS = { ok: 20, link: 5 };

const DAY_MS = 24 * 60 * 60 * 1000;
const isoDay = (offset) => new Date(Date.now() + offset * DAY_MS).toISOString().slice(0, 10);

function findDay(app, date) {
  return app.findRecordsByFilter("daily_readings", "date = {:date}", "", 1, 0, { date })[0] || null;
}

function isFresh(record) {
  const updated = Date.parse(record.getString("updated").replace(" ", "T"));
  return Date.now() - updated < RECHECK_HOURS[record.getString("status")] * 60 * 60 * 1000;
}

function read(html, date) {
  const header = parseHeader(html);
  try {
    return { ...header, status: "ok", note: "", ...parse(html, date) };
  } catch (err) {
    return { ...header, status: "link", note: err.message, first_reading: null, psalm: null, second_reading: null, gospel: null };
  }
}

function sync(app) {
  // Las fechas van en UTC, que nunca atrasa respecto de Chile: el día chileno ya está guardado de antes.
  let requests = 0;
  for (let offset = 0; offset <= DAYS_AHEAD; offset++) {
    const date = isoDay(offset);
    const existing = findDay(app, date);
    if (existing && isFresh(existing)) continue;

    if (requests++ > 0) sleep(PAUSE_MS);
    const url = SOURCE + date;
    let res;
    try {
      res = $http.send({ url, timeout: 30 });
    } catch (err) {
      res = { statusCode: 0 };
    }
    if (res.statusCode !== 200) {
      // Fuente caída: se conserva lo guardado y se reintenta en la próxima hora.
      app.logger().warn("Lecturas: la fuente no responde", "date", date, "status", res.statusCode);
      return;
    }

    const day = read(toString(res.body), date);
    const record = existing || new Record(app.findCollectionByNameOrId("daily_readings"), { date });
    record.load({ ...day, source_url: url });
    app.save(record);
    if (day.status === "link") app.logger().warn("Lecturas: solo enlace", "date", date, "note", day.note);
  }

  for (const old of app.findRecordsByFilter("daily_readings", "date < {:date}", "", 0, 0, { date: isoDay(-DAYS_KEPT) })) {
    app.delete(old);
  }
}

module.exports = { sync };
