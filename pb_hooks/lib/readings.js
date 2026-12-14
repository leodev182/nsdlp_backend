// Lee la página de un día de eucaristiadiaria.cl (Arzobispado de Santiago) y saca solo las lecturas.
// Es estricto a propósito: ante cualquier cosa fuera de lo esperado lanza un error y de ese día se
// guarda solo el enlace a la fuente. Nunca adivina ni corrige el texto. Devuelve texto plano, sin HTML.

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const ENTITIES = {
  nbsp: " ", amp: "&", quot: '"', lt: "<", gt: ">", apos: "'", shy: "",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", uuml: "ü", ntilde: "ñ",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Uuml: "Ü", Ntilde: "Ñ",
  iexcl: "¡", iquest: "¿", laquo: "«", raquo: "»", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’",
  ndash: "–", mdash: "—", hellip: "…", ordf: "ª", ordm: "º", deg: "°", middot: "·",
};

// "Comienzo de…" también puede ser texto bíblico (Marcos 1, 1): solo es encabezado si lleva la cita.
const READING = /^(?:Lectura del? |(?:Comienzo|Principio) del? .*\d)/;
const READING_PARTS = /^((?:Lectura|Comienzo|Principio) del? \D+?) (\d.*)$/;
const READING_END = /^Palabra de Dios\s*\.*$/;
const PSALM = /^SALMO RESPONSORIAL\b/;
const RESPONSE = /^R(?:\.|\/\.?)\s*(.+)$/;
const STANZA_END = /\s*\bR\s*(?:\.|\/\.?)$/;
const ACCLAMATION = /^(?:ACLAMACIÓN|ALELUYA|VERSÍCULO|SECUENCIA)(?: |$)/;
const GOSPEL = /^(?:\+ ?)?(?:Evangelio|Pasión|Comienzo|Principio|Conclusión)\b.* Jesucristo\b.* según san /;
const GOSPEL_PARTS = /^(?:\+ ?)?(Evangelio de nuestro Señor Jesucristo según san (?:Mateo|Marcos|Lucas|Juan)) (\d.*)$/;
const GOSPEL_END = /^Palabra del Señor\s*\.*$/;
// La fuente a veces escribe "0 bien", con un cero.
const OR = /^[O0] bien\s*:?$/i;
const OR_SHORTER = /^O bien,? más breve\s*:?$/i;
// Las solemnidades con varias misas (vigilia, noche, día) rotulan así la principal.
const DAY_MASS = /^Misa del d[ií]a$/i;
const WORD = "LITURGIA DE LA PALABRA";
const EUCHARIST = "LITURGIA EUCARÍSTICA";
const COLOR = /^(?:morado|blanco|rojo|verde|rosado)$/i;
const IGNORED = /^(?:PRIMERA LECTURA|SEGUNDA LECTURA|\(Ver Ordinario de la Misa\))$/;

function fail(reason) {
  throw new Error(reason);
}

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, name) => {
    if (name[0] === "#") {
      return String.fromCodePoint(/^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10));
    }
    if (!(name in ENTITIES)) fail(`símbolo desconocido ${whole}`);
    return ENTITIES[name];
  });
}

// Cada párrafo o salto de línea pasa a ser una línea de texto.
function toLines(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/\s+/g, " ")
    .split(/<\/(?:p|div|h\d|li)>|<br ?\/?>/i)
    .map((part) => decode(part.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim())
    .filter((line) => line && !IGNORED.test(line));
}

// Líneas entre dos marcas de la página (<a name="...">).
function section(html, from, to) {
  const a = html.indexOf(`<a name="${from}"`);
  const b = html.indexOf(`<a name="${to}"`);
  if (a < 0 || b < a) fail(`falta la parte "${from}"`);
  return toLines(html.slice(html.indexOf("</a>", a) + 4, b));
}

// Una lectura: lema (opcional), encabezado con la cita, texto y cierre ("Palabra de Dios").
function takeReading(lines, parts, end, what) {
  const start = lines.findIndex((line) => parts.test(line));
  if (start < 0) fail(`no se encontró ${what}`);
  if (start > 1) fail(`texto inesperado antes de ${what}`);
  if (start === 1 && lines[0].length > 200) fail(`${what}: el lema no parece un lema`);
  const stop = lines.findIndex((line) => end.test(line));
  if (stop < start + 2) fail(`${what}: sin texto o sin cierre`);

  const text = lines.slice(start + 1, stop);
  const foreign = [READING, GOSPEL, PSALM, ACCLAMATION, OR, OR_SHORTER, READING_END, GOSPEL_END];
  if (text.some((line) => foreign.some((re) => re.test(line)))) fail(`${what}: mezclada con otra parte`);

  const [, title, citation] = lines[start].match(parts);
  return {
    value: { title, citation, summary: start === 1 ? lines[0] : "", text },
    rest: lines.slice(stop + 1),
    count: 1,
  };
}

// Si la página ofrece además una versión más breve, se usa la completa, que viene primero.
function takeReadingOrShorter(lines, parts, end, what) {
  const full = takeReading(lines, parts, end, what);
  if (!OR_SHORTER.test(full.rest[0] || "")) return full;
  const short = takeReading(full.rest.slice(1), parts, end, `${what} breve`);
  return { value: full.value, rest: short.rest, count: 2 };
}

// Si el día ofrece otra lectura a elección ("O bien"), va en `alternative`.
function takeReadingWithOptions(lines, what) {
  const main = takeReadingOrShorter(lines, READING_PARTS, READING_END, what);
  if (!OR.test(main.rest[0] || "")) return main;
  const other = takeReadingOrShorter(main.rest.slice(1), READING_PARTS, READING_END, `${what} a elección`);
  return { value: { ...main.value, alternative: other.value }, rest: other.rest, count: main.count + other.count };
}

function takePsalm(lines) {
  const head = (lines[0] || "").match(/^SALMO RESPONSORIAL (.*\d.*)$/);
  if (!head) fail("no se encontró el salmo después de la primera lectura");
  const response = (lines[1] || "").match(RESPONSE);
  if (!response) fail("salmo sin respuesta");
  let i = 2;
  // Respuesta alternativa ("O bien: R. …"): se usa la primera.
  if (OR.test(lines[i] || "") && RESPONSE.test(lines[i + 1] || "")) i += 2;

  // Cada estrofa termina en "R."; eso la distingue del lema de la segunda lectura.
  const text = [];
  let stanza = [];
  let next = i;
  for (; i < lines.length && !READING.test(lines[i]) && !ACCLAMATION.test(lines[i]); i++) {
    const line = lines[i];
    if (OR.test(line) || PSALM.test(line)) fail("salmo con alternativas");
    stanza.push(line.replace(STANZA_END, ""));
    if (STANZA_END.test(line)) {
      text.push(stanza.filter(Boolean).join("\n"));
      stanza = [];
      next = i + 1;
    }
  }
  if (text.length < 2) fail("salmo incompleto");
  return { value: { citation: head[1], response: response[1], text }, rest: lines.slice(next) };
}

// Líneas de las lecturas y del evangelio. Si hay varias misas, las de la misa del día; `scope` es
// donde no puede haber nada más que ese único juego de lecturas.
function massOfTheDay(html) {
  const after = (lines) => lines.slice(lines.findIndex((line) => DAY_MASS.test(line)) + 1);
  const has = (lines) => lines.some((line) => DAY_MASS.test(line));
  const readings = section(html, "liturgia", "evangelio");
  const gospel = section(html, "evangelio", "eucaristia");

  // Vigilia y día en la misma parte (Epifanía, Asunción…). El evangelio puede ser común a las dos.
  if (has(readings)) {
    const day = { readings: after(readings).filter((line) => line !== WORD), gospel: after(gospel) };
    return { ...day, scope: [...day.readings, ...day.gospel] };
  }

  // Misas completas una tras otra (Navidad): la del día empieza después de la primera.
  const rest = toLines(html.slice(html.indexOf('<a name="eucaristia"')));
  if (has(rest)) {
    const day = after(rest);
    const start = day.indexOf(WORD);
    const middle = day.findIndex((line, i) => i > start && ACCLAMATION.test(line));
    const end = day.indexOf(EUCHARIST);
    if (start < 0 || middle < 0 || end < middle) fail("misa del día incompleta");
    return { readings: day.slice(start + 1, middle), gospel: day.slice(middle, end), scope: day };
  }

  return { readings, gospel, scope: toLines(html) };
}

// Celebración y color litúrgico, del encabezado de la página: fecha, celebración y, en la línea
// siguiente, el color. Son un dato aparte: si no se reconocen quedan vacíos, sin afectar las lecturas.
function parseHeader(html) {
  const none = { celebration: "", color: "" };
  try {
    const top = section(html, "inicio", "liturgia").slice(0, 7);
    const at = top.findIndex((line) => COLOR.test(line));
    if (at < 1) return none;
    const names = top
      .slice(0, at)
      .map((line) => line.replace(/[\s,]*\((?:S|F|M|ML)\)$/, ""))
      .filter((line) => !/^\(|^(?:Solemnidad|Fiesta|Memoria|Conmemoración|RITOS INICIALES|Tiempo Pascual)$/i.test(line))
      .filter((line) => !/^(?:(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo) )?\d{1,2}(?: de [a-z]+)?$/i.test(line));
    // "II SEMANA DE NAVIDAD" solo importa cuando el día no tiene celebración propia.
    const proper = names.filter((line) => !/^(?:[IVX]+ SEMANA|TIEMPO) DE/i.test(line));
    return { celebration: titleCase(proper[0] || names[0] || ""), color: top[at].toLowerCase() };
  } catch (err) {
    return none;
  }
}

// La fuente mezcla mayúsculas y minúsculas: "MARTES DE LA III SEMANA" pasa a "Martes de la III Semana".
function titleCase(text) {
  const small = ["de", "del", "la", "las", "los", "el", "y", "en", "dentro", "después"];
  return text
    .split(" ")
    .map((word, i) => {
      if (/^[IVX]+$/.test(word)) return word;
      const lower = word.toLowerCase();
      return i > 0 && small.includes(lower) ? lower : lower[0].toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

// `date` es "AAAA-MM-DD".
function parse(html, date) {
  const [year, month, day] = date.split("-").map(Number);
  const heading = html.match(/class="titulos"[^>]*>\s*([^<]+)/);
  const shown = heading && decode(heading[1]).match(/(\d+) de (\w+) de (\d{4})/);
  if (!shown || +shown[1] !== day || shown[2].toLowerCase() !== MONTHS[month - 1] || +shown[3] !== year) {
    fail("la fecha de la página no corresponde");
  }

  const mass = massOfTheDay(html);
  const first = takeReadingWithOptions(mass.readings, "primera lectura");
  const psalm = takePsalm(first.rest);
  const hasSecond = psalm.rest.some((line) => READING.test(line));
  const second = hasSecond
    ? takeReadingWithOptions(psalm.rest, "segunda lectura")
    : { value: null, rest: psalm.rest, count: 0 };
  if (second.rest.length && !ACCLAMATION.test(second.rest[0])) fail("texto inesperado después de las lecturas");
  if (!hasSecond && new Date(`${date}T12:00:00Z`).getUTCDay() === 0) fail("domingo sin segunda lectura");

  // Antes del rótulo "EVANGELIO" va la aclamación, que no se guarda.
  const label = mass.gospel.lastIndexOf("EVANGELIO");
  if (label < 0) fail("falta el rótulo del evangelio");
  const gospel = takeReadingOrShorter(mass.gospel.slice(label + 1), GOSPEL_PARTS, GOSPEL_END, "evangelio");

  // Debe haber un único juego de lecturas, salvo las opciones ya reconocidas.
  const total = (re) => mass.scope.filter((line) => re.test(line)).length;
  if (total(READING) !== first.count + second.count || total(PSALM) !== 1 || total(GOSPEL) !== gospel.count) {
    fail("más de una misa o lecturas a elección");
  }

  return { first_reading: first.value, psalm: psalm.value, second_reading: second.value, gospel: gospel.value };
}

module.exports = { parse, parseHeader };
