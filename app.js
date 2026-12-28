// Symbolic Palette — build steps 2 and 3: one palette, obvious colors left out, "why it fits".
// Rules only, no AI: words in the scene -> moods -> color families -> book meanings.
// Colors are picked from a hidden color wheel (approved by the site owner, 2026-12-22).
// The meanings come from the CSV files in the "database" folder. colors.csv is kept but not used.

const PALETTE_SIZE = 5;
const MAX_PER_FAMILY = 2;
const MAX_VERSIONS = 3;
const MIN_LEAD_COLORS = 2; // a version named after a mood has at least this many colors for it
const ROLES = ["background", "background", "character", "character", "detail"];

// Which tone each mood prefers (approved by the site owner). Moods not listed follow the scene's main mood.
// At most one color per palette may be in the other tone, and only when a mood in the scene asks for it.
const TONE = {
  grief: "dull", loneliness: "dull", longing: "dull", nostalgia: "dull",
  guilt: "dull", decay: "dull", emptiness: "dull",
  joy: "bold", anger: "bold", danger: "bold", desire: "bold",
  power: "bold", wonder: "bold", hope: "bold", love: "bold",
};
const MAX_OFF_TONE = 1;

// ---------- The hidden color wheel ----------
// Each family is a slice of the wheel: hue (around, in degrees), saturation (grey -> strong, %)
// and lightness (dark -> light, %). "bold" and "dull" are two areas inside the slice.
// Black, white and grey sit in the middle of the wheel (no or almost no color).
const WHEEL = {
  red:    { hue: [350, 370], bold: { s: [60, 85], l: [30, 50] }, dull: { s: [18, 35], l: [28, 50] } },
  // Deep purplish red (Goethe p. 313, for anger). It is always dark and follows red's cliché rule.
  "purplish red": { hue: [318, 335], bold: { s: [60, 85], l: [15, 28] }, dull: { s: [18, 35], l: [15, 28] } },
  orange: { hue: [18, 35],   bold: { s: [70, 90], l: [45, 58] }, dull: { s: [20, 38], l: [38, 58] } },
  yellow: { hue: [42, 56],   bold: { s: [75, 95], l: [50, 62] }, dull: { s: [18, 35], l: [45, 65] } },
  green:  { hue: [80, 160],  bold: { s: [40, 70], l: [28, 48] }, dull: { s: [12, 28], l: [30, 50] } },
  blue:   { hue: [195, 235], bold: { s: [50, 80], l: [30, 52] }, dull: { s: [12, 28], l: [32, 55] } },
  purple: { hue: [260, 295], bold: { s: [40, 65], l: [30, 50] }, dull: { s: [10, 25], l: [32, 55] } },
  pink:   { hue: [320, 350], bold: { s: [55, 80], l: [62, 78] }, dull: { s: [18, 32], l: [55, 72] } },
  brown:  { hue: [18, 38],   bold: { s: [40, 60], l: [22, 38] }, dull: { s: [12, 25], l: [25, 42] } },
  grey:   { hue: [0, 360],   bold: { s: [0, 6],   l: [40, 70] }, dull: { s: [0, 6],   l: [40, 70] } },
  white:  { hue: [30, 60],   bold: { s: [0, 30],  l: [94, 98] }, dull: { s: [8, 25],  l: [84, 91] } },
  black:  { hue: [0, 360],   bold: { s: [0, 10],  l: [5, 12] },  dull: { s: [0, 8],   l: [10, 18] } },
};
// Special shades a general color rule can ask for (the "shade" column in rules.csv):
// the cool, purplish side of red, and the golden side of yellow.
const SHADE_HUES = { cool: [335, 350], golden: [42, 48], deep: [135, 162] };
// The green of jealous love is deep and heavy, never light and cheerful (site owner's choice, 2026-12-28).
const DEEP = { s: [48, 75], l: [15, 23] }, DEEP_TOP_L = 26;
// These shades only have their meaning when they are clear and strong, never dull.
const ALWAYS_BOLD = ["bright", "golden", "deep"];
const FAMILIES = Object.keys(WHEEL);
// "Rare only" in obvious.csv (e.g. red for anger) = only dark shades of that family.
const DARK_ONLY_L = [15, 28];

// The base color (walls, wood, floor, paper). It is not a symbol, so it may ignore
// the obvious list, but an allowed one is used when possible.
const BASE_AREAS = [
  { name: "Off-white",  family: "white", hue: [35, 55], s: [15, 35], l: [88, 95] },
  { name: "Beige",      family: "brown", hue: [30, 45], s: [20, 35], l: [74, 84] },
  { name: "Light wood", family: "brown", hue: [25, 36], s: [35, 50], l: [55, 66] },
  { name: "Light grey", family: "grey",  hue: [0, 360], s: [0, 6],   l: [68, 80] },
];

const between = ([a, b]) => a + Math.random() * (b - a);

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

// A simple name from where the color sits on the wheel, e.g. "Dark dull red".
function shadeName(family, tone, l) {
  if (["black", "white", "grey"].includes(family)) {
    if (family === "grey") return l < 50 ? "Dark grey" : l > 62 ? "Light grey" : "Grey";
    if (family === "white") return tone === "dull" ? "Old white" : "White";
    return "Black";
  }
  const light = l < 32 ? "Dark " : l > 65 ? "Light " : "";
  // A dark bold shade is just "Dark red", not "Dark bright red" (approved by the site owner).
  const word = tone === "dull" ? "dull " : light === "Dark " ? "" : "bright ";
  const name = `${light}${word}${family}`;
  return name[0].toUpperCase() + name.slice(1);
}

// Pick one point on the wheel inside a family's slice.
function makeColor(family, tone, darkOnly, shade = "") {
  const area = shade === "deep" ? DEEP : WHEEL[family][tone];
  const h = between(SHADE_HUES[shade] || WHEEL[family].hue) % 360, s = between(area.s);
  const l = darkOnly ? between(DARK_ONLY_L) : between(area.l);
  return restyle({ family, tone, darkOnly, shade, h, s0: s, l0: l });
}

function makeBase(area, tone) {
  const s = tone === "dull" ? Math.min(...area.s) + 0.4 * (between(area.s) - Math.min(...area.s)) : between(area.s);
  const h = between(area.hue) % 360, l = between(area.l);
  return restyle({ family: area.family, tone, h, s0: s, l0: l, area: area.name });
}

// ---------- Build step 8, part 2: how comments change the look of a color ----------
// light: -2 (much darker) to 2 (much lighter). strength: -2 (much softer) to 2 (much brighter).
// temp: "warm", "cool" or null. feelings: moods added by a comment, e.g. "more hopeful".
// Kept for the scene in the box, until a new scene is written or the page is closed.
const noComments = () => ({ light: 0, strength: 0, temp: null, feelings: [] });
let comments = noComments();
const MAX_STEPS = 2;
// How dark and light each family may get before it stops being that color (a dark pink would look
// red, a dark yellow brown). Black and white never change.
const LIGHT_LIMITS = {
  red: [15, 55], "purplish red": [12, 28], orange: [32, 72], yellow: [38, 80], green: [14, 74],
  blue: [14, 78], purple: [14, 78], pink: [58, 88], brown: [14, 52], grey: [24, 82],
};
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// Works out the final look from the first look (s0, l0) and the comments so far.
function restyle(color) {
  const { s0, l0, area, family, shade } = color;
  const limits = area ? [48, 96] : LIGHT_LIMITS[family];
  let s = s0, l = l0;
  if (limits) {
    const top = shade === "deep" ? DEEP_TOP_L : color.darkOnly ? DARK_ONLY_L[1] : limits[1];
    // A yellow that must stay bright is not darkened into mustard.
    const low = family === "yellow" && ALWAYS_BOLD.includes(shade) ? 48 : limits[0];
    l = clamp(l0 + comments.light * 12, Math.min(low, l0), Math.max(top, l0));
    if (family !== "grey") {
      // Shades that only have their meaning when they are strong are never softened much.
      const lowest = shade === "deep" ? 45 : ALWAYS_BOLD.includes(shade) ? 60 : 12;
      s = comments.strength < 0 ? Math.max(s0 * 0.6 ** -comments.strength, Math.min(lowest, s0))
        : Math.min(95, s0 + comments.strength * (area ? 6 : 18));
    }
  }
  const look = limits && !area && family !== "grey" ? (s < 39 ? "dull" : "bold") : color.tone;
  const moved = l < l0 - 1 ? " (darker)" : l > l0 + 1 ? " (lighter)" : "";
  return Object.assign(color, {
    s, l, hex: hslToHex(color.h, s, l), name: area ? area + moved : shadeName(family, look, l),
  });
}

// Warm and cool families. Books: yellow is warm (Goethe p. 307), blue is cold (Goethe p. 311);
// orange and red warm, violet and deep green cold (Chevreul p. xxxiii). Pink and brown are not
// from a book (approved by the site owner, 2026-12-23).
const TEMPERATURE = { warm: ["yellow", "orange", "red", "pink", "brown"], cool: ["blue", "purple", "green"] };
const temperatureOf = c => TEMPERATURE.warm.includes(c.family) ? "warm"
  : ["blue", "purple"].includes(c.family) || (c.family === "green" && c.l <= 32) ? "cool" : null;

// Two colors are different enough when the eye sees a clear gap between them (approved by the site
// owner, 2026-12-27). The gap is measured in OKLab, a color space built to match the eye
// (Bjorn Ottosson; suggested by the color-expert skill). 0 is the same color, about 0.02 is the
// smallest gap the eye can see. The limit of 0.10 is our own choice.
const MIN_EYE_GAP = 0.10;
function eyePoint(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}
// Each color remembers its point, until its code changes.
function eyeOf(c) {
  if (c.eyeHex !== c.hex) { c.eyeHex = c.hex; c.eye = eyePoint(c.hex); }
  return c.eye;
}
function eyeGap(a, b) {
  const p = eyeOf(a), q = eyeOf(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
// How different two colors are: 1 is different enough, 0 is the same.
const difference = (a, b) => Math.min(1, eyeGap(a, b) / MIN_EYE_GAP);
const differentEnough = (a, b) => eyeGap(a, b) >= MIN_EYE_GAP;

// The place on the wheel. Used only for removed colors: a new shade of the same family must be at
// least 30 degrees or 25 lightness points away from the removed one.
const hueGap = (a, b) => { const gap = Math.abs(a.h - b.h) % 360; return Math.min(gap, 360 - gap); };
const MIN_HUE_GAP = 30, MIN_LIGHT_GAP = 25;
const isNeutral = c => ["black", "white", "grey"].includes(c.family) || c.s < 10;
function farOnWheel(a, b) {
  if (Math.abs(a.l - b.l) >= MIN_LIGHT_GAP) return true;
  if (isNeutral(a) || isNeutral(b)) return !(isNeutral(a) && isNeutral(b));
  return hueGap(a, b) >= MIN_HUE_GAP;
}

// ---------- Build step 8, part 1: removed colors ----------
// Kept only until the page is closed. A removed color is not offered again, in any version.
const MAX_REMOVALS = 5; // for one scene
const session = { removed: [], count: 0, scene: "" };

// Looks almost the same as the other color.
const nearlySame = (a, b) => Math.abs(a.l - b.l) < 6 && (isNeutral(a) ? isNeutral(b) : !isNeutral(b) && hueGap(a, b) < 10);
// A removed color takes the similar shades of its own family with it.
const isRemoved = (color, removed = session.removed) => removed.some(r => nearlySame(r, color) ||
  (r.family === color.family && !r.area && !color.area && !(farOnWheel(r, color) && differentEnough(r, color))) ||
  (r.area && r.area === color.area));

const data = { feelings: [], keywords: [], references: [], obvious: [], rules: [], feedback: [] };

// ---------- Reading the CSV files ----------

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift().map(h => h.trim());
  return rows
    .filter(r => r.some(v => v.trim() !== ""))
    .map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || "").trim()])));
}

const list = (value, sep) => value.split(sep).map(s => s.trim().toLowerCase()).filter(Boolean);

async function loadData() {
  const files = ["feelings", "keywords", "references", "obvious", "rules", "feedback"];
  const texts = await Promise.all(files.map(f =>
    fetch(`database/${f}.csv`).then(r => {
      if (!r.ok) throw new Error(f);
      return r.text();
    })));
  files.forEach((f, i) => { data[f] = parseCSV(texts[i]); });

  // Prepare each keyword's written forms once (English forms split by ",", Hebrew by "/").
  data.keywords.forEach(k => {
    k.englishForms = list(k.english, ",");
    k.forms = [...k.englishForms, ...list(k.hebrew, "/")];
    k.patterns = k.forms.map(form => {
      const hebrew = /^[א-ת]/.test(form);
      let word = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (hebrew) {
        word = word.replace(/ (\S+)$/, " ה?$1")        // "the" may stand before a phrase's last word
          .replace(/^(?:חסר|בלי|ללא) /, `(?:חסר|חוסר|${HEBREW_NO}) `);
      } else if (NO_WORDS[form]) {
        word = `(?:${word}|${ENGLISH_WITHOUT}${NO_WORDS[form]})`; // "no hope" is read as "hopeless"
      }
      return new RegExp(
        `(^|[^\\p{L}\\p{N}])(${hebrew ? HEBREW_PREFIX : ""})${word}(?=$|[^\\p{L}\\p{N}])`, "gu");
    });
    k.moodList = list(k.moods, ";");
  });
  data.allForms = new Set(data.keywords.flatMap(k => k.forms));
}

// Hebrew joins small words to the start of a word (and, the, in, to, from, like, that),
// so "בגשם" is understood as "גשם" (approved by the site owner, 2026-12-23).
const HEBREW_PREFIX = "ו?(?:לכש|כש|מש|ש)?(?:מה|[בלכמה])?";
// Everyday words that only look like a small letter + a word from the list, e.g. "לחם" (bread).
const NOT_A_PREFIX = new Set(("מים שמים שים מהר לחם כאב כבר שבר בקר שקר מגן מעבר לעבר בקרב לקרב מקרב מקור מערב " +
  "מעיר שעיר שיער מלבד בלבד מאומץ משמש לשמש מחבר לחבר מרוח כתם בתם מצח שחום שחוף מקיץ מעצב לעצב שזר שאב למסור").split(" "));
const NOT_A_PHRASE = /בדרך כלל/g; // "usually", not "on the road"

// "no" and "without" do the same in English, also with a small word between: "without any hope".
const ENGLISH_WITHOUT = "(?:no|without)\\s+(?:(?:a|an|any|the|more)\\s+)?";
const NO_WORDS = { hopeless: "hope", fearless: "fear", meaningless: "meaning", friendless: "friends?", restless: "rest" };
const ENGLISH_WITHOUT_BEFORE = new RegExp(`(?:^|[^\\p{L}\\p{N}])${ENGLISH_WITHOUT}$`, "u");

// Small words may stand after "אין", "בלי" and "ללא": "אין לה תקווה", "בלי שום תקווה".
const HEBREW_NO = "(?:בלי|ללא)(?:\\s+שום)?|אין(?:\\s+(?:לי|לך|לו|לה|לנו|לכם|לכן|להם|להן|כאן|פה|שם|שום|יותר|עוד)){0,2}";

// "חסר", "חוסר", "בלי", "ללא" and "אין" always mean "without" (approved by the site owner, 2026-12-23): the word
// after them is not counted, so "חסר תקווה" is no hope, not hope.
const WITHOUT_BEFORE = new RegExp(`(?:^|[^\\p{L}\\p{N}])${HEBREW_PREFIX}(?:חסרת|חסרי|חסרות|חסר|חוסר|${HEBREW_NO})\\s+$`, "u");

// "not" (also "isn't", "don't"...) and "לא" cancel the next word too (approved by the site owner,
// 2026-12-23). Small words may stand between: "not very happy", "לא כל כך שמח".
const NOT_BEFORE = new RegExp("(?:^|[^\\p{L}\\p{N}])(?:" +
  "(?:not|cannot|\\p{L}+n['’]t)\\s+(?:(?:a|an|the|any|at|in|be|being|feel|feeling|very|really|so|that|too)\\s+){0,2}|" +
  HEBREW_PREFIX + "לא\\s+(?:(?:כל\\s+כך|ממש|מאוד|באמת|היה|הייתה|היתה|היו|מרגיש|מרגישה|מרגישים)\\s+){0,2})$", "u");

// True when the prefix is real: the word is not an everyday word or another word on the list.
function realPrefix(prefix, form) {
  for (let i = 0; i < prefix.length; i++) {
    if (prefix.slice(i - 1, i + 1) === "כש" && i > 0) continue; // "כש" (when) stays in one piece
    const word = prefix.slice(i) + form;
    if (NOT_A_PREFIX.has(word) || data.allForms.has(word)) return false;
  }
  return true;
}

// Every place in the text where form number n of a keyword really appears, as [start, end].
function placesOf(k, n, text) {
  return [...text.matchAll(k.patterns[n])]
    .map(m => ({ prefix: m[2], start: m.index + m[1].length, end: m.index + m[0].length }))
    .filter(p => realPrefix(p.prefix, k.forms[n]) && !WITHOUT_BEFORE.test(text.slice(0, p.start))
      && !ENGLISH_WITHOUT_BEFORE.test(text.slice(0, p.start))
      && !NOT_BEFORE.test(text.slice(0, p.start)));
}

// Hebrew phrases found in the text. A phrase counts as one thing (approved by the site owner,
// 2026-12-23): in "בית החולים" (hospital) the word "בית" is not also counted as home.
let phraseCache = { text: null, places: [] };
function phrasePlaces(text) {
  if (phraseCache.text !== text) {
    const places = data.keywords.flatMap(k => k.forms.flatMap((form, n) =>
      /^[א-ת].* /.test(form) ? placesOf(k, n, text) : []));
    phraseCache = { text, places };
  }
  return phraseCache.places;
}

// The written form of a keyword that appears in the scene, or null.
function matchedForm(k, text) {
  const clean = text.replace(NOT_A_PHRASE, " ");
  const phrases = phrasePlaces(clean);
  const insidePhrase = p => phrases.some(q =>
    q.start <= p.start && q.end >= p.end && q.end - q.start > p.end - p.start);
  const i = k.forms.findIndex((form, n) => placesOf(k, n, clean).some(p => !insidePhrase(p)));
  return i === -1 ? null : k.forms[i];
}

// ---------- Scene -> moods ----------

// A scene with a child or a teenager never gets desire (approved by the site owner, 2026-12-28).
// "girl" can also mean a woman; we prefer to be wrong on the safe side.
const YOUNG_WORDS = "child|children|kids?|girls?|boys?|bab(?:y|ies)|newborns?|infants?|toddlers?|teens?|teenagers?|teenage|" +
  "daughters?|sons?|schoolgirls?|schoolboys?|pupils?|minors?";
const YOUNG_HEBREW = "ילד|ילדה|ילדים|ילדות|ילדי|ילדת|ילדון|ילדונת|תינוק|תינוקת|תינוקות|פעוט|פעוטה|פעוטות|" +
  "נער|נערה|נערים|נערות|מתבגר|מתבגרת|מתבגרים|מתבגרות|תלמיד|תלמידה|תלמידים|תלמידות|קטין|קטינה|קטינים";
const YOUNG = new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:(?:${YOUNG_WORDS})|${HEBREW_PREFIX}(?:${YOUNG_HEBREW})|` +
  "(?:ה?(?:בן|בת|בני|בנות)|aged?)\\s+(?:\\d|1[0-7])(?!\\d)|(?:\\d|1[0-7])[\\s-]+years?[\\s-]+old)(?=$|[^\\p{L}\\p{N}])", "u");
const hasYoung = scene => YOUNG.test(scene.toLowerCase());

function findMoods(scene) {
  const text = scene.toLowerCase();
  const found = {};
  for (const k of data.keywords) {
    const form = matchedForm(k, text);
    if (!form) continue;
    const weight = k.type === "feeling" ? 2 : 1; // feeling words count double
    for (const m of k.moodList) {
      found[m] = found[m] || { mood: m, score: 0, words: [] };
      found[m].score += weight;
      // "direct": the mood comes from people, not from a place, a time or the weather.
      if (["feeling", "event", "person"].includes(k.type)) found[m].direct = true;
      if (k.englishForms.includes("jealousy")) found[m].jealous = true;
      if (!found[m].words.includes(form)) found[m].words.push(form);
    }
  }
  if (hasYoung(scene)) delete found.desire;
  return Object.values(found).sort((a, b) => b.score - a.score);
}

// ---------- Obvious colors (obvious.csv) ----------

// Families blocked for one mood. "rare only" means only colors marked rare may be used.
function moodBlocks(mood) {
  return data.obvious
    .filter(o => o.type === "mood" && o.word.toLowerCase() === mood)
    .flatMap(o => list(o["blocked color family"], ",").map(family => ({
      family, rareOnly: /rare/i.test(o["can use rarely"] || ""),
    })));
}

// Families blocked for the whole palette because the scene mentions a place or time
// on the list (e.g. "sky" blocks blue). The word is matched like any keyword.
function sceneBlocks(scene) {
  const text = scene.toLowerCase();
  const blocks = [];
  for (const o of data.obvious) {
    if (o.type === "mood") continue;
    const word = o.word.toLowerCase();
    const k = data.keywords.find(k => k.englishForms.includes(word));
    const form = k ? matchedForm(k, text)
      : (new RegExp(`(^|[^\\p{L}\\p{N}])${word}(?=$|[^\\p{L}\\p{N}])`, "u").test(text) ? word : null);
    if (!form) continue;
    for (const family of list(o["blocked color family"], ",")) blocks.push({ family, word: form });
  }
  return blocks;
}

// Everything blocked for this scene. A family that is obvious for any mood in the scene
// is left out of the whole palette (approved by the site owner), e.g. no black at a funeral.
function allBlocks(scene, moods) {
  return [
    ...moods.flatMap(({ mood }) => moodBlocks(mood).map(b => ({ ...b, mood }))),
    ...sceneBlocks(scene),
  ];
}

// "no" = family blocked, "dark" = only dark shades allowed ("rare only"), "yes" = free.
function familyRule(family, blocked) {
  const listed = family === "purplish red" ? "red" : family;
  const rules = blocked.filter(b => b.family === listed);
  if (!rules.length) return "yes";
  return rules.every(b => b.rareOnly) ? "dark" : "no";
}

// ---------- Meanings (books only) ----------

// Book rows (feelings.csv) for this color family and mood.
function bookMeanings(mood, family) {
  return data.feelings
    .filter(f => list(f["color family"], ",").includes(family) && list(f.moods, ";").includes(mood))
    .map(f => ({
      text: f.feelings + (f["which version"] ? ` (${f["which version"]})` : ""),
      source: f.source,
    }));
}

// Mystery has no book row yet, so it uses the film article (references.csv).
function articleMeanings(mood, family) {
  if (mood !== "mystery") return [];
  return data.references
    .filter(r => list(r.moods, ";").includes(mood) && r.color.toLowerCase().includes(family))
    .map(r => ({
      text: `${r["what it expresses"]} — in ${r.title}${r.year ? ` (${r.year})` : ""}`,
      source: r.source,
    }));
}

// General color rules from a theory book (rules.csv). The rule is the book's; linking it to
// this mood was approved by the site owner (2026-12-23). Used only when no book names the mood.
const rulesFor = (mood, family) =>
  data.rules.filter(r => r.mood === mood && r["color family"] === family);

function ruleMeanings(mood, family) {
  return rulesFor(mood, family).map(r => ({ text: r.rule, source: r.source, general: true }));
}

// The special shade a meaning needs. Cheerful, serene yellow (joy, calm) is only the "pure, bright" one;
// dirty yellow means shame (Goethe p. 307-308; approved by the site owner, 2026-12-23).
// The lists do not change while the page is open, so each answer is worked out once and remembered.
function remember(find) {
  const known = new Map();
  return (mood, family) => {
    const key = `${mood}|${family}`;
    if (!known.has(key)) known.set(key, find(mood, family));
    return known.get(key);
  };
}
const shadeFor = remember((mood, family) => {
  if (mood === "love" && family === "green") return "deep";
  if (family === "yellow" && data.feelings.some(f => f["color family"] === "yellow" &&
    f["which version"] === "pure, bright" && list(f.moods, ";").includes(mood))) return "bright";
  return (rulesFor(mood, family)[0] || {}).shade || "";
});

const meaningsFor = remember((mood, family) => {
  for (const find of [bookMeanings, articleMeanings, ruleMeanings]) {
    const found = find(mood, family);
    if (found.length) return found;
  }
  return [];
});

// ---------- Moods -> one palette ----------

// Green means love only together with jealousy (site owner's choice, 2026-12-28). The book gives
// green to lovers and to jealousy (Heather p. 179). The love must come from people, not from a place
// like a garden. When the user removes this green, it stays out for the scene.
const isJealousWord = word => data.keywords.some(k => k.englishForms.includes("jealousy") && k.forms.includes(word));
const jealousLove = moods => moods.some(m => m.mood === "love" && m.direct) && moods.some(m => m.jealous) &&
  !session.removed.some(r => r.shade === "deep");
const isTwist = c => !c.base && c.mood === "love" && c.color.family === "green";
const fitsStory = (mood, family, moods) => mood !== "love" || family !== "green" || jealousLove(moods);

// Families allowed for a mood: they need a source for that mood and must not be obvious.
// "moods" are all the moods of the scene.
function familiesFor(mood, blocked, moods) {
  const open = FAMILIES.filter(f => familyRule(f, blocked) !== "no");
  const withSource = FAMILIES.filter(f => meaningsFor(mood, f).length);
  if (withSource.length) {
    return withSource.filter(f => open.includes(f) && fitsStory(mood, f, moods)).map(f => ({ family: f, sourced: true }));
  }
  // No book and no general rule for this mood: any allowed family.
  return open.map(f => ({ family: f, sourced: false }));
}

// The base color: prefer one that isn't blocked. Its softness follows the main mood.
function pickBase(moods, blocked, tone, fits = () => true) {
  const areas = BASE_AREAS.filter(fits);
  const free = areas.filter(a => familyRule(a.family, blocked) === "yes");
  const kept = areas => areas.filter(a => !session.removed.some(r => r.area === a.name));
  const pool = [kept(free), kept(areas), free, areas].find(list => list.length);
  let color;
  for (let tries = 0; tries < 30; tries++) {
    color = makeBase(pool[Math.floor(Math.random() * pool.length)], tone);
    if (!isRemoved(color)) break;
  }
  return color;
}

// The base color comes first. Each other slot picks a mood (stronger moods are picked
// more often), then a family for that mood, then a point on the wheel inside that family.
// With "leadOnly", the first mood is used alone for as long as it can give different colors;
// the scene's other moods only fill the slots that are left.
function buildPalette(moods, blocked, leadOnly = false) {
  const mainTone = TONE[moods[0].mood] || moods.map(m => TONE[m.mood]).find(Boolean) ||
    (Math.random() < 0.5 ? "bold" : "dull");
  return fillPalette([{ color: pickBase(moods, blocked, mainTone), base: true }], moods, blocked, leadOnly);
}

// Adds colors to a palette until it is full. The first color is the base, and it carries the palette's tone.
// "want" limits the choice to one temperature and/or one mood (used by comments).
function fillPalette(start, moods, blocked, leadOnly, want = {}) {
  const chosen = [...start], perFamily = {};
  const mainTone = chosen[0].color.tone;
  const pools = moods
    .filter(m => !want.mood || m.mood === want.mood)
    .map(m => ({ ...m, fams: familiesFor(m.mood, blocked, moods)
      .filter(f => !want.temp || TEMPERATURE[want.temp].includes(f.family)) }))
    .filter(m => m.fams.length);

  let offToneCount = 0;
  for (const c of chosen.slice(1)) {
    perFamily[c.color.family] = (perFamily[c.color.family] || 0) + 1;
    if (c.color.tone !== mainTone) offToneCount++;
  }

  // Relax level -1: every family only once (approved by the site owner, 2026-12-27). 0: up to 2 per family. 1: allow more than 2 per family. 2: allow similar shades (only when nothing different is left).
  // 3: allow a shade close to a removed one (never the same one), when the scene has nothing else.
  // With a "want", only colors that are different enough are useful, so levels 2 and 3 are skipped.
  const steps = (want.temp || want.mood ? [-1, 0, 1] : [-1, 0, 1, 2, 3]).map(relax => ({ relax, from: pools }));
  if (leadOnly) steps.unshift({ relax: -1, from: pools.filter(m => m.mood === moods[0].mood) });
  for (const { relax, from } of steps) {
    const most = relax < 0 ? 1 : MAX_PER_FAMILY;
    // At level -1 the base color counts too, so a grey base is not joined by another grey.
    const roomFor = f => relax >= 1 || ((perFamily[f.family] || 0) < most && (relax >= 0 || f.family !== chosen[0].color.family));
    let tries = 0;
    while (chosen.length < PALETTE_SIZE && tries++ < 200) {
      const open = from.filter(m => m.fams.some(roomFor));
      if (!open.length) break;
      let r = Math.random() * open.reduce((sum, m) => sum + m.score, 0);
      const pick = open.find(m => (r -= m.score) <= 0) || open[open.length - 1];
      const fams = pick.fams.filter(roomFor);
      const fam = fams[Math.floor(Math.random() * fams.length)];

      // The mood's own tone; a second off-tone color is pulled back to the main tone.
      const shade = shadeFor(pick.mood, fam.family);
      let tone = TONE[pick.mood] || mainTone;
      if (ALWAYS_BOLD.includes(shade)) {
        if (mainTone !== "bold" && offToneCount >= MAX_OFF_TONE) continue;
        tone = "bold";
      } else if (tone !== mainTone && offToneCount >= MAX_OFF_TONE) tone = mainTone;
      const darkOnly = familyRule(fam.family, blocked) === "dark" || (want.temp === "cool" && fam.family === "green");
      const color = makeColor(fam.family, tone, darkOnly, shade);
      // At levels 2 and 3 the limit goes down slowly, so the most different shade there is comes first.
      const enough = relax < 2 ? 1 : 1 - tries / 150;
      if (relax < 3 ? isRemoved(color)
        : session.removed.some(r => r.hex === color.hex || difference(r, color) < enough)) continue;
      if (chosen.some(c => difference(c.color, color) < enough)) continue;

      chosen.push({ color, mood: pick.mood, sourced: fam.sourced, words: pick.words });
      perFamily[fam.family] = (perFamily[fam.family] || 0) + 1;
      if (tone !== mainTone) offToneCount++;
    }
  }
  return chosen;
}

// ---------- One color stands out (approved by the site owner, 2026-12-28) ----------
// Learned by measuring the owner's film pictures: in 3 of 4, one color world fills about 90% of the
// picture and one small color stands out against it. The pictures teach only how to combine;
// every color still has its own meaning from the books. The worlds and numbers below are our own idea.
const WORLDS = [
  { base: ["Off-white", "Light grey"], families: ["blue", "purple", "black", "grey"] },
  { base: ["Off-white", "Light grey"], families: ["green", "blue", "black", "grey"] },
  { base: ["Off-white", "Beige", "Light wood"], families: ["brown", "orange", "red", "purplish red", "black"] },
  { base: ["Off-white", "Light grey"], families: ["black", "grey", "white"] },
];
// How much of the picture each place in the palette fills, in %. The last one is the color that stands out.
const AMOUNTS = [34, 26, 20, 14, 6];
const ACCENT_HUE_GAP = 80, ACCENT_EYE_GAP = 0.2;
// The quiet colors stay close on the wheel: in all 42 film pictures of the owner's StudioBinder sheet,
// at least 84% of the colored part sits in one slice of 70 degrees.
const WORLD_HUE_GAP = 70;

// A quiet color: soft, and often dark.
function makeQuiet(family, darkOnly, shade) {
  if (shade === "deep") return makeColor(family, "bold", false, shade);
  const color = makeColor(family, "dull", darkOnly, shade);
  if (!darkOnly && !isNeutral(color)) {
    const [low, high] = WHEEL[family].dull.l;
    color.l0 = between([Math.max(low - 12, LIGHT_LIMITS[family][0]), high]);
  }
  return restyle(color);
}

// One color with a meaning for the scene: quiet and from the world, or the one that stands out.
function filmPools(world, accent, moods, blocked, want = {}) {
  return moods.filter(m => !want.mood || m.mood === want.mood).map(m => ({ ...m,
    fams: familiesFor(m.mood, blocked, moods).filter(({ family }) => {
      if (want.temp && !TEMPERATURE[want.temp].includes(family)) return false;
      if (accent) return !world.families.includes(family) && !["black", "white", "grey"].includes(family) &&
        familyRule(family, blocked) === "yes" && shadeFor(m.mood, family) !== "deep";
      const shade = shadeFor(m.mood, family);
      return world.families.includes(family) && (shade === "deep" || !ALWAYS_BOLD.includes(shade));
    }) })).filter(m => m.fams.length);
}
function filmColor(pools, accent, blocked) {
  let r = Math.random() * pools.reduce((sum, m) => sum + m.score, 0);
  const pick = pools.find(m => (r -= m.score) <= 0) || pools[pools.length - 1];
  const { family, sourced } = pick.fams[Math.floor(Math.random() * pick.fams.length)];
  const shade = shadeFor(pick.mood, family);
  const color = accent ? makeColor(family, "bold", false, shade)
    : makeQuiet(family, familyRule(family, blocked) === "dark", shade);
  if (accent) { // the lighter half of the family, so it really stands out
    const [low, high] = WHEEL[family].bold.l;
    color.l0 = between([(low + high) / 2, high]);
    restyle(color);
  }
  return { color, mood: pick.mood, sourced, words: pick.words };
}

// Does this color fit its place, next to the other colors of the version?
function filmFits(cand, accent, others, loud = null) {
  if (isRemoved(cand.color)) return false;
  if (!others.every(c => differentEnough(c.color, cand.color))) return false;
  if (!accent && !isNeutral(cand.color) && others.some(c => !c.base && c !== loud &&
    !isNeutral(c.color) && hueGap(c.color, cand.color) > WORLD_HUE_GAP)) return false;
  if (!accent) return others.filter(c => !c.base && c.color.family === cand.color.family).length < MAX_PER_FAMILY;
  return others.every(c => eyeGap(c.color, cand.color) >= ACCENT_EYE_GAP &&
    (c.base || isNeutral(c.color) || hueGap(c.color, cand.color) >= ACCENT_HUE_GAP));
}

// A whole version. Returns null when the scene's colors cannot give a quiet world and a color against it.
function buildFilm(moods, blocked, want = {}) {
  const stop = performance.now() + 60;
  const worlds = WORLDS.map(world => ({ world, quiet: filmPools(world, false, moods, blocked, { temp: want.temp }),
    loud: filmPools(world, true, moods, blocked) })).filter(w => w.quiet.length && w.loud.length);
  if (!worlds.length) return null;
  for (let tries = 0; tries < 200 && (tries < 40 || performance.now() < stop); tries++) {
    const { world, quiet, loud } = worlds[Math.floor(Math.random() * worlds.length)];
    const palette = [{ color: pickBase(moods, blocked, "dull", a => world.base.includes(a.name)), base: true }];
    for (let i = 1; i < PALETTE_SIZE; i++) {
      const accent = i === PALETTE_SIZE - 1;
      for (let n = 0; n < 12 && palette.length === i; n++) {
        const cand = filmColor(accent ? loud : quiet, accent, blocked);
        if (filmFits(cand, accent, palette)) palette.push(cand);
      }
      if (palette.length === i) break;
    }
    if (palette.length < PALETTE_SIZE) continue;
    if (tries < 40 && !palette.some(c => c.mood === moods[0].mood)) continue; // the main mood should be there
    if (want.mood && palette.filter(c => c.mood === want.mood).length < 2) continue;
    return { title: "one color stands out", palette, moods, leadOnly: false, film: world };
  }
  return null;
}

// Build step 7: up to 3 versions. The strongest moods each lead one version, and the last
// version mixes all the moods. A mood with too few colors of its own gets no version,
// so some scenes show 1 or 2 versions.
function buildVersions(moods, blocked) {
  const usable = moods.filter(m => familiesFor(m.mood, blocked, moods).length);
  if (!usable.length) return [];
  if (usable.length === 1) return [{ title: usable[0].mood, palette: buildPalette(moods, blocked), moods, leadOnly: false }];
  const versions = [];
  for (const lead of usable) {
    if (versions.length === MAX_VERSIONS - 1) break;
    const order = [lead, ...moods.filter(m => m !== lead)];
    // Colors are random, so try a few times before moving on to the next mood.
    for (let tries = 0; tries < 10; tries++) {
      const palette = buildPalette(order, blocked, true);
      if (palette.filter(c => c.mood === lead.mood).length < MIN_LEAD_COLORS) continue;
      versions.push({ title: lead.mood, palette, moods: order, leadOnly: true });
      break;
    }
  }
  // The last version is built like a film picture when the scene's colors allow it, and is a mix when they do not.
  const mix = () => ({ title: "a mix of the moods", palette: buildPalette(moods, blocked), moods, leadOnly: false });
  versions.push(buildFilm(moods, blocked) || mix());
  // The green of jealous love must have a version to be in.
  if (jealousLove(moods) && !versions.some(v => v.title === "love" || v.palette.some(isTwist))) versions[versions.length - 1] = mix();
  addTwist(versions, blocked);
  return versions;
}

// Jealous love always gets its deep green in at least one version: the one named after love, or the mix
// (approved by the site owner, 2026-12-28). Not when the scene makes green too obvious.
function addTwist(versions, blocked) {
  const version = versions.find(v => v.leadOnly && v.title === "love") || versions[versions.length - 1];
  const { moods, leadOnly } = version, love = moods.find(m => m.mood === "love");
  if (!love || versions.some(v => v.palette.some(isTwist))) return;
  if (!familiesFor("love", blocked, moods).some(f => f.family === "green")) return;
  for (let tries = 0; tries < 30; tries++) {
    const green = { color: makeColor("green", "bold", false, "deep"), mood: "love", sourced: true, words: love.words };
    const base = version.palette[0];
    if (isRemoved(green.color) || !differentEnough(base.color, green.color)) continue;
    const palette = fillPalette([base, green], moods, blocked, leadOnly);
    if (palette.length < PALETTE_SIZE || (leadOnly && countMood({ palette }, "love") < MIN_LEAD_COLORS)) continue;
    // Not always in the same place in the list.
    const place = 1 + Math.floor(Math.random() * (PALETTE_SIZE - 1));
    [palette[1], palette[place]] = [palette[place], palette[1]];
    version.palette = palette;
    return;
  }
}

// Put a new color in one place of a version. The other colors stay as they are.
function replaceColor(version, i, blocked) {
  const { palette, moods } = version;
  if (palette[i].base) {
    const fits = version.film && (a => version.film.base.includes(a.name));
    for (let tries = 0; tries < 20; tries++) {
      palette[i] = { color: pickBase(moods, blocked, palette[i].color.tone, fits || undefined), base: true, isNew: true };
      if (!version.film || palette.every((c, n) => n === i || differentEnough(c.color, palette[i].color))) break;
    }
    return;
  }
  // First try to keep what the version promises: its own mood, and "warmer" or "cooler" if asked.
  const mood = mustStay(version, palette[i]) && palette[i].mood, temp = comments.temp;
  const wants = [mood && temp && { mood, temp }, mood && { mood }, temp && { temp }].filter(Boolean);
  let found = null;
  for (const want of wants) {
    found = findColor(version, i, blocked, want);
    if (found && found.score >= 1) break;
  }
  if (!found || found.score < 1) found = findColor(version, i, blocked);
  if (found) palette[i] = { ...found.cand, isNew: true };
  else if (version.film) rebuildFilm(version, blocked);
}

// When no single color fits its place any more, the whole version is made again (as a mix if nothing else works).
function rebuildFilm(version, blocked, want) {
  const film = buildFilm(version.moods, blocked, want);
  if (!film && want) return false;
  const next = film || { title: "a mix of the moods", palette: buildPalette(version.moods, blocked), film: null };
  next.palette.forEach(c => { c.isNew = true; });
  Object.assign(version, { title: next.title, film: next.film });
  version.palette.splice(0, version.palette.length, ...next.palette);
  return true;
}

// The best new color for one place in a version, and how different it is from the others (1 = enough).
function findColor({ palette, moods, leadOnly, film }, i, blocked, want) {
  const others = palette.filter((c, n) => n !== i);
  if (film) {
    const accent = i === PALETTE_SIZE - 1, pools = filmPools(film, accent, moods, blocked, want);
    if (!pools.length) return null;
    for (let tries = 0; tries < 60; tries++) {
      const cand = filmColor(pools, accent, blocked);
      // A quiet color must also stay away from the color that stands out.
      if (filmFits(cand, accent, others, palette[PALETTE_SIZE - 1]) && (accent || filmFits(palette[PALETTE_SIZE - 1], true, [cand]) ||
        isRemoved(palette[PALETTE_SIZE - 1].color))) return { cand, score: 1 };
    }
    return null;
  }
  // Compare several colors and keep the one that is most different from the rest of the palette
  // (and from the removed colors, when the scene has almost nothing else to offer).
  // After 6 tries it also stops when it takes too long, so a click never feels slow.
  const stop = performance.now() + 120;
  let best = null, bestScore = -1;
  for (let tries = 0; tries < (want ? 5 : 30) && bestScore < 1 && (tries < 6 || performance.now() < stop); tries++) {
    const fresh = fillPalette(others, moods, blocked, leadOnly, want)[others.length];
    if (!fresh) break;
    const rivals = others.filter(c => !c.base).map(c => c.color);
    if (isRemoved(fresh.color)) rivals.push(...session.removed);
    const score = Math.min(1, ...rivals.map(r => difference(r, fresh.color)));
    if (score > bestScore) { best = fresh; bestScore = score; }
  }
  return best && { cand: best, score: bestScore };
}

// Remove a color from every version. Returns false when the limit was reached.
function removeColor(versions, cand, blocked) {
  if (session.count >= MAX_REMOVALS) return false;
  session.count++;
  session.removed.push(cand.color);
  for (const v of versions) v.palette.forEach(c => { c.isNew = false; });
  for (const v of versions) {
    v.palette.forEach((c, i) => { if (c === cand || isRemoved(c.color, [cand.color])) replaceColor(v, i, blocked); });
  }
  return true;
}

// ---------- Showing it ----------

// ---------- Build step 8, part 2: comments ----------

const LOOK = { // word in feedback.csv -> what it changes, and its opposite
  warm: ["temp", "warm", "cool"], cool: ["temp", "cool", "warm"],
  dark: ["light", -1, 1], light: ["light", 1, -1],
  soft: ["strength", -1, 1], bright: ["strength", 1, -1],
};

// Reads a comment. Gives the changes in look, the feelings to add, and whether it asked for less of a feeling.
function readComment(text) {
  let rest = text.toLowerCase();
  const looks = new Map();
  for (const row of data.feedback) {
    const [what, value, opposite] = LOOK[row.change];
    const words = [...list(row.english, ","), ...list(row.hebrew, "/")].sort((a, b) => b.length - a.length);
    // "less dark", "too dark", "not so dark", "פחות כהה" and "כהה מדי" ask for the opposite.
    const pattern = new RegExp("(?<=^|[^\\p{L}\\p{N}])((?:less|too|not|פחות|לא)\\s+(?:(?:so|too|as|that|very|כל\\s+כך)\\s+)?)?ה?(?:" +
      words.join("|") + ")(\\s+(?:יותר\\s+)?מדי)?(?=$|[^\\p{L}\\p{N}])", "gu");
    rest = rest.replace(pattern, (all, before, after) => {
      looks.set(what, before || after ? opposite : value);
      return ",";
    });
  }
  // "less sad" cannot be done: a feeling can only be added.
  let asksLess = false;
  rest = rest.replace(/(?<=^|[^\p{L}])(?:(?:less|too|פחות)\s+\p{L}+|\p{L}+\s+(?:יותר\s+)?מדי(?!\p{L}))/gu, () => { asksLess = true; return ","; });
  // "happier", "sadder", "calmer" -> also try "happy", "sad", "calm".
  const extra = [...rest.matchAll(/\b([a-z]+?)(i?)er\b/g)].flatMap(([, stem, i]) =>
    i ? [stem + "y"] : [stem, stem + "e", stem.replace(/(.)\1$/, "$1")]);
  const full = [rest, ...extra].join(" , ");
  const feelings = data.keywords.filter(k => k.type === "feeling").flatMap(k => {
    const word = matchedForm(k, full);
    return word ? k.moodList.map(mood => ({ mood, word })) : [];
  });
  return { looks, feelings, asksLess };
}

// The scene's moods, plus the feelings added by comments (as strong as the scene's strongest mood).
function moodsWithComments(scene) {
  const moods = findMoods(scene).map(m => ({ ...m, words: [...m.words] }));
  const top = moods.length ? moods[0].score : 1;
  for (const { mood, word } of comments.feelings) {
    let m = moods.find(m => m.mood === mood);
    if (!m) moods.push(m = { mood, score: 0, words: [] });
    m.score += top;
    m.direct = true;
    if (isJealousWord(word)) m.jealous = true;
    if (!m.words.includes(word)) m.words.push(word);
  }
  return moods.sort((a, b) => b.score - a.score);
}

const countMood = (version, mood) => version.palette.filter(c => c.mood === mood).length;
// A version keeps at least 2 colors of the mood it is named after, and of a feeling the user asked for.
const mustStay = (version, cand) => countMood(version, cand.mood) <= MIN_LEAD_COLORS &&
  ((version.leadOnly && cand.mood === version.moods[0].mood) || comments.feelings.some(f => f.mood === cand.mood));

// "Warmer" / "cooler": swap the opposite colors first, then others, until 3 of the 4 have that temperature.
// A color is only swapped for one that is different enough from the rest.
function applyTemperature(version, blocked) {
  const { palette } = version, temp = comments.temp;
  if (!temp) return;
  if (version.film) {
    if (palette.filter(c => !c.base && temperatureOf(c.color) === temp).length < 3) rebuildFilm(version, blocked, { temp });
    return;
  }
  for (const swapNeutral of [false, true]) {
    for (let i = 1; i < palette.length; i++) {
      const now = temperatureOf(palette[i].color);
      if (now === temp || (now === null) !== swapNeutral) continue;
      if (swapNeutral && palette.filter(c => !c.base && temperatureOf(c.color) === temp).length >= 3) return;
      const mood = mustStay(version, palette[i]) ? palette[i].mood : undefined;
      const found = findColor(version, i, blocked, { temp, mood });
      if (found && found.score >= 1) palette[i] = { ...found.cand, isNew: true };
    }
  }
}

// "More hopeful": bring in colors of that feeling, 2 at first and 1 more if it was already there.
function applyFeeling(version, mood, blocked) {
  const { palette } = version;
  const had = countMood(version, mood);
  const goal = Math.min(had < 2 ? 2 : had + 1, 4);
  for (let i = palette.length - 1; i > 0 && countMood(version, mood) < goal; i--) {
    if (palette[i].mood === mood || mustStay(version, palette[i])) continue;
    let found = comments.temp && findColor(version, i, blocked, { mood, temp: comments.temp });
    if (!found || found.score < 1) found = findColor(version, i, blocked, { mood });
    if (found && found.score >= 1) palette[i] = { ...found.cand, isNew: true };
  }
  if (version.film && countMood(version, mood) < 2) rebuildFilm(version, blocked, { mood, temp: comments.temp || undefined });
}

// Color names in a comment, e.g. "use red for love" (M16 in specs.md). A color is not added by name.
const COLOR_NAMES = {
  red: "red|אדום|אדומה", orange: "orange|כתום", yellow: "yellow|צהוב", green: "green|ירוק", blue: "blue|כחול",
  purple: "purple|סגול", pink: "pink|ורוד", brown: "brown", grey: "gr[ea]y|אפור", white: "white|לבן", black: "black|שחור",
};
function namedColorText(text, feelings, blocked) {
  const family = Object.keys(COLOR_NAMES).find(f =>
    new RegExp(`(^|[^\\p{L}])(?:${COLOR_NAMES[f]})(?=$|[^\\p{L}])`, "u").test(text.toLowerCase()));
  if (!family) return null;
  const all = [...feelings.flatMap(({ mood }) => moodBlocks(mood).map(b => ({ ...b, mood }))), ...blocked];
  const why = all.find(b => b.family === family && !b.rareOnly);
  const name = family[0].toUpperCase() + family.slice(1);
  return why ? `${name} stays out because it is too obvious ${why.mood ? `for ${why.mood}` : `with “${why.word}”`}.`
    : "I can’t add a color by its name. Try a word like warmer, darker or softer.";
}

// Does what a comment asks. Returns { ok, text }: whether the palettes changed, and a message if needed.
function applyComment(text, current) {
  const { looks, feelings, asksLess } = readComment(text);
  const named = !looks.size && namedColorText(text, feelings, current.blocked);
  if (named) return { ok: false, text: named };
  if (!looks.size && !feelings.length) {
    return { ok: false, text: asksLess
      ? "I can add a feeling, but not take one away. Try the feeling you want more of, or remove a color."
      : "I didn't understand that. Try: warmer, cooler, darker, lighter, softer, brighter, or “more” with a feeling, like “more hopeful”." };
  }
  const notes = [];
  let changed = false;
  const look = () => current.versions.map(v => v.palette.map(c => c.color.hex).join()).join();
  for (const v of current.versions) v.palette.forEach(c => { c.isNew = false; });

  for (const { mood, word } of feelings) {
    if (mood === "desire" && hasYoung(current.scene)) {
      notes.push("I leave desire out of scenes with children.");
      continue;
    }
    if (!familiesFor(mood, [...current.blocked, ...moodBlocks(mood)], current.moods).length) {
      notes.push(`Every color for ${mood} is too obvious here, so I left it out.`);
      continue;
    }
    const old = look();
    comments.feelings.push({ mood, word });
    current.moods = moodsWithComments(current.scene);
    current.blocked = allBlocks(current.scene, current.moods);
    for (const v of current.versions) {
      const lead = v.moods[0].mood;
      v.moods = v.leadOnly
        ? [current.moods.find(m => m.mood === lead), ...current.moods.filter(m => m.mood !== lead)] : current.moods;
      // The new feeling can make a color too obvious.
      v.palette.forEach((c, i) => {
        const rule = c.base ? "yes" : familyRule(c.color.family, current.blocked);
        if (rule === "no" || (rule === "dark" && !c.color.darkOnly)) replaceColor(v, i, current.blocked);
      });
      applyFeeling(v, mood, current.blocked);
    }
    if (old !== look()) changed = true;
    else notes.push(`I have no more colors for ${mood} that are different enough from these.`);
  }

  // Remember which colors were fine before, so only colors that a comment made too similar are swapped.
  const clash = (v, i) => !v.palette[i].base && (isRemoved(v.palette[i].color) ||
    v.palette.some((c, n) => n < i && !c.base && !differentEnough(c.color, v.palette[i].color)));
  const before = current.versions.map(v => v.palette.map((c, i) => clash(v, i)));
  let restyled = false;
  for (const [what, value] of looks) {
    if (what === "temp") { comments.temp = value; continue; }
    const next = clamp(comments[what] + value, -MAX_STEPS, MAX_STEPS);
    if (next === comments[what]) {
      notes.push(`The colors are already as ${{ light: ["dark", "light"], strength: ["soft", "bright"] }[what][value > 0 ? 1 : 0]} as they can be.`);
      continue;
    }
    comments[what] = next;
    restyled = changed = true;
  }
  if (restyled) {
    current.versions.forEach((v, n) => {
      v.palette.forEach(c => restyle(c.color));
      v.palette.forEach((c, i) => { if (!before[n][i] && clash(v, i)) replaceColor(v, i, current.blocked); });
    });
  }
  if (looks.has("temp")) {
    const old = look();
    current.versions.forEach(v => applyTemperature(v, current.blocked));
    const some = current.versions.some(v => v.palette.some(c => !c.base && temperatureOf(c.color) === comments.temp));
    if (old !== look()) changed = true;
    else notes.push(some ? `These are already the ${comments.temp === "warm" ? "warmest" : "coolest"} colors I have for this scene.`
      : `My books give no ${comments.temp} colors for this scene.`);
  }
  return { ok: changed, text: notes.join(" ") };
}

// The comments that are active now, in words, e.g. "warmer, much darker, more hopeful".
function commentsText() {
  const step = (n, less, more) => n ? [(Math.abs(n) > 1 ? "much " : "") + (n < 0 ? less : more)] : [];
  return [
    ...(comments.temp ? [comments.temp === "warm" ? "warmer" : "cooler"] : []),
    ...step(comments.light, "darker", "lighter"), ...step(comments.strength, "softer", "brighter"),
    ...new Set(comments.feelings.map(f => `more ${f.mood}`)),
  ].join(", ");
}

const $ = id => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showMessage(text) {
  $("message").textContent = text;
  $("result").hidden = true;
}

const quote = words => words.map(w => `“${w}”`).join(", ");
const joinAnd = items => items.length < 2 ? items.join("") :
  items.slice(0, -1).join(", ") + " and " + items[items.length - 1];

// "Why it fits": the user's words and the mood they point to. The books are used to choose
// the color, but the "books link X to Y" part is not shown (site owner's choice, 2026-12-22).
function whyItFits(cand) {
  return cand.words.length === 1
    ? `Your word ${quote(cand.words)} points to ${cand.mood}.`
    : `Your words ${quote(cand.words)} point to ${cand.mood}.`;
}

// Build step 5: a Copy button that copies just the color code (e.g. "#3A2F5B").
function copyButton(code) {
  const button = el("button", "copy", "Copy");
  button.type = "button";
  button.setAttribute("aria-label", `Copy ${code}`);
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Older browsers: copy through a hidden text box.
      const box = document.createElement("textarea");
      box.value = code;
      document.body.append(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
    button.textContent = "Copied ✓";
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.textContent = "Copy"; }, 2000);
  });
  return button;
}

// Build step 4: a film that used this color family for this same mood (references.csv),
// words only, no images (approved by the site owner). One at random if several match.
// Skipped when the meaning itself already comes from the film article (mystery).
function filmFor(cand) {
  if (!cand.sourced || !bookMeanings(cand.mood, cand.color.family).length) return null;
  const films = data.references.filter(r =>
    list(r.moods, ";").includes(cand.mood) && r.color.toLowerCase().includes(cand.color.family));
  return films.length ? films[Math.floor(Math.random() * films.length)] : null;
}

// Which obvious colors were left out, for the moods in this scene.
function leftOutText(blocked) {
  const parts = [];
  for (const mood of new Set(blocked.filter(b => b.mood).map(b => b.mood))) {
    const fams = blocked.filter(b => b.mood === mood)
      .map(b => b.family + (b.rareOnly ? " (except rare shades)" : ""));
    parts.push(`${joinAnd([...new Set(fams)])} for ${mood}`);
  }
  for (const word of new Set(blocked.filter(b => b.word).map(b => b.word))) {
    parts.push(`${joinAnd(blocked.filter(b => b.word === word).map(b => b.family))} because of “${word}”`);
  }
  return parts.length ? `Left out as too obvious: ${parts.join("; ")}.` : "";
}

function render(moods, versions, blocked) {
  $("message").textContent = "";
  $("moods").textContent = "Moods found: " + moods.map(m => m.mood).join(", ");
  $("left-out").textContent = leftOutText(blocked);
  $("changes").textContent = commentsText() ? `Your changes: ${commentsText()}.` : "";
  $("versions").replaceChildren(...versions.map((version, v) => {
    const box = el("section", "version");
    if (versions.length > 1) box.append(el("h2", "", `Version ${v + 1}: ${version.title}`));
    if (version.film) box.append(amountsBar(version.palette));
    box.append(paletteList(version.palette, (cand, i, note) => {
      if (!removeColor(versions, cand, blocked)) {
        note.textContent = `You already removed ${MAX_REMOVALS} colors. Try writing a new scene instead.`;
        return;
      }
      render(moods, versions, blocked);
      const spot = $("versions").children[v].querySelectorAll("button.remove")[i];
      if (spot) spot.focus({ preventScroll: true });
    }));
    return box;
  }));
  $("versions").classList.toggle("several", versions.length > 1);
  $("result").hidden = false;
}

// How much of the picture each color fills, for a version where one color stands out.
function amountsBar(palette) {
  const box = el("div", "amounts"), bar = el("div", "amounts-bar");
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", "How much of each color: " + palette.map((c, i) => `${c.color.name} ${AMOUNTS[i]}%`).join(", "));
  palette.forEach((c, i) => {
    const part = el("span");
    part.style.background = c.color.hex;
    part.style.width = AMOUNTS[i] + "%";
    bar.append(part);
  });
  box.append(bar, el("p", "amounts-note", `Built like a film picture: four quiet colors fill most of it, and a little ${
    palette[PALETTE_SIZE - 1].color.family} stands out.`));
  return box;
}

// The list of colors in one version.
function paletteList(palette, onRemove) {
  const ul = el("ul", "palette");
  palette.forEach((cand, i) => {
    const c = cand.color;
    const hex = c.hex;
    const li = el("li", "color");

    const swatch = el("div", "swatch");
    swatch.style.background = hex;
    li.append(swatch);

    const info = el("div");
    info.append(el("span", "role", ROLES[i] + (cand.base ? " · base color" : "") + (cand.isNew ? " · new" : "")));
    info.append(el("h3", "", c.name));
    const code = hex.toUpperCase();
    const hexRow = el("div", "hex-row");
    const remove = el("button", "copy remove", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${c.name}`);
    const note = el("p", "limit-note");
    note.setAttribute("role", "status");
    remove.addEventListener("click", () => onRemove(cand, i, note));
    hexRow.append(el("span", "hex", code), copyButton(code), remove);
    info.append(hexRow, note);

    if (cand.base) {
      info.append(el("p", "meaning", "A calm everyday color for walls, wood, floors or paper. It ties the other colors together."));
      li.append(info);
      ul.append(li);
      return;
    }
    if (cand.sourced) {
      for (const m of meaningsFor(cand.mood, c.family)) {
        info.append(el("p", "meaning", `${m.general ? "General color rule" : c.family}: ${m.text}`));
        info.append(el("p", "source", m.source));
      }
    }
    // "No book source yet." is no longer shown (site owner's choice, 2026-12-22).
    info.append(el("p", "why", "Why it fits: " + whyItFits(cand)));
    if (cand.film === undefined) cand.film = filmFor(cand) || null; // keep the same film when one color changes
    const film = cand.film;
    if (film) {
      const line = el("p", "film");
      line.append(el("strong", "", "Also used this way in: "));
      line.append(el("em", "", film.title));
      line.append(`${film.year ? ` (${film.year})` : ""}: ${film.color} — ${film["what it expresses"]}. `);
      line.append(el("span", "source", `(${film.source})`));
      info.append(line);
    }
    li.append(info);
    ul.append(li);
  });
  return ul;
}

function generate(event) {
  event.preventDefault();
  // An empty box uses the example scene shown in it (approved by the site owner),
  // and puts it in the box so the user sees what made the palette.
  if (!$("scene").value.trim()) $("scene").value = $("scene").placeholder;
  const scene = $("scene").value.trim();
  if (!scene) return showMessage("Describe your scene first.");

  if (scene !== session.scene) { // a new scene: 5 new removals, no comments
    session.scene = scene;
    session.count = 0;
    comments = noComments();
  }
  const moods = moodsWithComments(scene);
  if (!moods.length) {
    return showMessage("I couldn't find a scene in that. Try describing the mood, the place or the time of day.");
  }
  const blocked = allBlocks(scene, moods);
  const versions = buildVersions(moods, blocked);
  if (!versions.length) {
    return showMessage("Every color that fits this scene is on the too-obvious list. Try adding a mood, place or time of day.");
  }
  versions.forEach(v => applyTemperature(v, blocked));
  versions.forEach(v => v.palette.forEach(c => { c.isNew = false; }));
  current = { scene, moods, blocked, versions };
  $("comment").value = "";
  $("comment-message").textContent = "";
  render(moods, versions, blocked);
}

// What is on the screen now.
let current = null;

function comment(event) {
  event.preventDefault();
  const text = $("comment").value.trim();
  if (!text || !current) return;
  const result = applyComment(text, current);
  $("comment-message").textContent = result.text;
  if (!result.ok) return;
  $("comment").value = "";
  render(current.moods, current.versions, current.blocked);
  $("result").scrollIntoView({ block: "start" }); // show the changed palettes, above the box
}

// A different example scene in the empty box on every visit (approved by the site owner),
// never the same one twice in a row on the same browser.
const EXAMPLE_SCENES = [
  "An old man alone in his kitchen at dawn, the day after his wife's funeral.",
  "A girl waiting at a rainy bus stop at night, scared of the dark.",
  "Two kids laughing in a sunny garden on the first day of summer.",
  "A lonely lighthouse by a stormy sea in winter.",
  "A couple dancing at a wedding under warm lights.",
  "A soldier walking through ruins of an abandoned city.",
  "A child finding a secret door in the forest.",
  "A mother holding her newborn baby by the window in the morning.",
];
function pickExample() {
  let last = null;
  try { last = localStorage.getItem("lastExample"); } catch { /* storage off: just pick */ }
  const options = EXAMPLE_SCENES.filter(s => s !== last);
  const scene = options[Math.floor(Math.random() * options.length)];
  try { localStorage.setItem("lastExample", scene); } catch { /* ignore */ }
  $("scene").placeholder = scene;
}
pickExample();

// A picture under the name, a different one on every visit (asked by the site owner, 2026-12-23).
// The list is in database/pictures.csv and the files are in the "pictures" folder.
async function showPicture() {
  const response = await fetch("database/pictures.csv");
  if (!response.ok) return;
  const pictures = parseCSV(await response.text());
  let last = null;
  try { last = localStorage.getItem("lastPicture"); } catch { /* storage off: just pick */ }
  const others = pictures.filter(p => p.file !== last);
  const options = others.length ? others : pictures;
  if (!options.length) return;
  const picture = options[Math.floor(Math.random() * options.length)];
  try { localStorage.setItem("lastPicture", picture.file); } catch { /* ignore */ }
  const img = $("picture");
  img.alt = picture.description;
  img.style.objectPosition = picture.focus || "50% 50%";
  img.addEventListener("load", () => img.classList.add("ready"));
  img.addEventListener("error", () => { img.hidden = true; });
  img.src = "pictures/" + encodeURIComponent(picture.file);
}
showPicture().catch(() => { $("picture").hidden = true; });

loadData()
  .then(() => {
    $("generate").disabled = false;
    $("generate").textContent = "Generate palette";
    $("scene-form").addEventListener("submit", generate);
    $("comment-form").addEventListener("submit", comment);
    // Enter makes the palette; Shift+Enter still starts a new line (approved by the site owner).
    $("scene").addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        $("scene-form").requestSubmit();
      }
    });
  })
  .catch(() => {
    $("generate").textContent = "Couldn't load colors";
    showMessage("The color files couldn't be loaded. Open the site through GitHub Pages or a local server.");
  });
