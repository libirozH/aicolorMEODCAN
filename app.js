// Symbolic Palette — build steps 2 and 3: one palette, obvious colors left out, "why it fits".
// Rules only, no AI: words in the scene -> moods -> colors -> book meanings.
// All data comes from the CSV files in the "database" folder.

const PALETTE_SIZE = 5;

// One calm everyday color (walls, wood, floor, paper) ties each palette together.
// It is not a symbol, so it may ignore the obvious list, but an allowed one is used when possible.
const BASE_COLORS = [
  "Ivory", "Alabaster", "Lead White", "Old Linen", "Yellowed Paper",
  "Raw Sienna", "Chestnut", "Dry Earth", "Taupe", "Dove Grey", "Wet Stone",
];
const MAX_PER_FAMILY = 2;
const ROLES = ["background", "background", "character", "character", "detail"];

// Which tone each mood prefers (approved by the site owner). Moods not listed are mixed.
// A "dull" mood mostly gets dull colors, with at most one bold color as an accent (and the reverse).
const TONE = {
  grief: "dull", loneliness: "dull", longing: "dull", nostalgia: "dull",
  guilt: "dull", decay: "dull", emptiness: "dull",
  joy: "bold", anger: "bold", danger: "bold", desire: "bold",
  power: "bold", wonder: "bold", hope: "bold", love: "bold",
};
const MAX_OFF_TONE = 1;

const data = { colors: [], feelings: [], keywords: [], references: [], obvious: [] };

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
  const files = ["colors", "feelings", "keywords", "references", "obvious"];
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
    k.patterns = k.forms.map(form => new RegExp(
      `(^|[^\\p{L}\\p{N}])${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}\\p{N}])`, "u"));
    k.moodList = list(k.moods, ";");
  });
}

// The written form of a keyword that appears in the scene, or null.
function matchedForm(k, text) {
  const i = k.patterns.findIndex(p => p.test(text));
  return i === -1 ? null : k.forms[i];
}

// ---------- Scene -> moods ----------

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
      if (!found[m].words.includes(form)) found[m].words.push(form);
    }
  }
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

function isBlocked(color, blocked) {
  const fam = color.color_family.toLowerCase();
  const rare = color.common_or_rare.toLowerCase() === "rare";
  return blocked.some(b => b.family === fam && !(b.rareOnly && rare));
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

function meaningsFor(mood, family) {
  const found = bookMeanings(mood, family);
  return found.length ? found : articleMeanings(mood, family);
}

// ---------- Moods -> one palette ----------

// Colors allowed for a mood: they need a source for that mood and must not be obvious.
function candidatesFor(mood, blocked) {
  const allowed = c => !isBlocked(c, blocked);
  const withSource = data.colors.filter(c => meaningsFor(mood, c.color_family.toLowerCase()).length);
  if (withSource.length) return withSource.filter(allowed).map(c => ({ color: c, mood, sourced: true }));
  // No book for this mood yet (longing, nostalgia): use the colors tagged with it,
  // plus every color in the mood's preferred tone.
  return data.colors
    .filter(c => list(c.core_moods || "", ";").includes(mood) || (TONE[mood] && c.tone === TONE[mood]))
    .filter(allowed)
    .map(c => ({ color: c, mood, sourced: false }));
}

const offTone = cand => TONE[cand.mood] && cand.color.tone && cand.color.tone !== TONE[cand.mood];

// The base color: prefer one that isn't blocked and matches the main mood's tone.
function pickBase(moods, blocked) {
  const pool = data.colors.filter(c => BASE_COLORS.includes(c.color_name));
  const tone = TONE[moods[0].mood];
  const tries = [
    c => !isBlocked(c, blocked) && (!tone || c.tone === tone),
    c => !isBlocked(c, blocked),
    () => true,
  ];
  for (const ok of tries) {
    const options = pool.filter(ok);
    if (options.length) return options[Math.floor(Math.random() * options.length)];
  }
  return null;
}

// The base color comes first. Each other slot picks a mood (stronger moods are picked
// more often), then a color for that mood, so the palette mixes the scene's moods.
function buildPalette(moods, blocked) {
  const pools = moods
    .map(m => ({
      ...m,
      cands: candidatesFor(m.mood, blocked)
        .map(c => ({ ...c, words: m.words, weight: Math.random() * (list(c.color.core_moods || "", ";").includes(m.mood) ? 1.5 : 1) }))
        .sort((a, b) => b.weight - a.weight),
    }))
    .filter(m => m.cands.length);

  const chosen = [], usedNames = new Set(), perFamily = {};
  let offToneCount = 0;
  const base = pickBase(moods, blocked);
  if (base) {
    chosen.push({ color: base, base: true });
    usedNames.add(base.color_name);
  }
  // Relax level 0: all rules. 1: allow more than 2 per family. 2: also allow more off-tone colors.
  const fits = (c, relax) => !usedNames.has(c.color.color_name) &&
    (relax >= 1 || (perFamily[c.color.color_family.toLowerCase()] || 0) < MAX_PER_FAMILY) &&
    (relax >= 2 || !offTone(c) || offToneCount < MAX_OFF_TONE);
  const take = c => {
    chosen.push(c);
    usedNames.add(c.color.color_name);
    const fam = c.color.color_family.toLowerCase();
    perFamily[fam] = (perFamily[fam] || 0) + 1;
    if (offTone(c)) offToneCount++;
  };

  for (const relax of [0, 1, 2]) {
    while (chosen.length < PALETTE_SIZE) {
      const open = pools.filter(m => m.cands.some(c => fits(c, relax)));
      if (!open.length) break;
      let r = Math.random() * open.reduce((sum, m) => sum + m.score, 0);
      const pick = open.find(m => (r -= m.score) <= 0) || open[open.length - 1];
      take(pick.cands.find(c => fits(c, relax)));
    }
  }
  return chosen;
}

// ---------- Showing it ----------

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

// "Why it fits": only facts from the data. The user's words, the mood, and who links the color to it.
function whyItFits(cand) {
  const fam = cand.color.color_family.toLowerCase();
  const start = cand.words.length === 1
    ? `Your word ${quote(cand.words)} points to ${cand.mood}`
    : `Your words ${quote(cand.words)} point to ${cand.mood}`;
  if (!cand.sourced) return `${start}. No book links a color to ${cand.mood} yet.`;
  const who = bookMeanings(cand.mood, fam).length ? "the books" : "a film study";
  return `${start}, and ${who} link ${fam} to ${cand.mood}.`;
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

function render(moods, palette, blocked) {
  $("message").textContent = "";
  $("moods").textContent = "Moods found: " + moods.map(m => m.mood).join(", ");
  $("left-out").textContent = leftOutText(blocked);
  const ul = $("palette");
  ul.replaceChildren();

  palette.forEach((cand, i) => {
    const c = cand.color;
    const hex = c.hex_code.startsWith("#") ? c.hex_code : "#" + c.hex_code;
    const li = el("li", "color");

    const swatch = el("div", "swatch");
    swatch.style.background = hex;
    li.append(swatch);

    const info = el("div");
    info.append(el("span", "role", ROLES[i] + (cand.base ? " · base color" : "")));
    info.append(el("h3", "", c.color_name));
    info.append(el("span", "hex", hex.toUpperCase()));

    if (cand.base) {
      info.append(el("p", "meaning", "A calm everyday color for walls, wood, floors or paper. It ties the other colors together."));
      li.append(info);
      ul.append(li);
      return;
    }
    if (cand.sourced) {
      for (const m of meaningsFor(cand.mood, c.color_family.toLowerCase())) {
        info.append(el("p", "meaning", `${c.color_family}: ${m.text}`));
        info.append(el("p", "source", m.source));
      }
    } else {
      info.append(el("p", "meaning no-source", "No book source yet."));
    }
    info.append(el("p", "why", "Why it fits: " + whyItFits(cand)));
    li.append(info);
    ul.append(li);
  });
  $("result").hidden = false;
}

function generate(event) {
  event.preventDefault();
  const scene = $("scene").value.trim();
  if (!scene) return showMessage("Describe your scene first.");

  const moods = findMoods(scene);
  if (!moods.length) {
    return showMessage("I couldn't find a scene in that. Try describing the mood, the place or the time of day.");
  }
  const blocked = allBlocks(scene, moods);
  const palette = buildPalette(moods, blocked);
  if (!palette.some(c => !c.base)) {
    return showMessage("Every color that fits this scene is on the too-obvious list. Try adding a mood, place or time of day.");
  }
  render(moods, palette, blocked);
}

loadData()
  .then(() => {
    $("generate").disabled = false;
    $("generate").textContent = "Generate palette";
    $("scene-form").addEventListener("submit", generate);
  })
  .catch(() => {
    $("generate").textContent = "Couldn't load colors";
    showMessage("The color files couldn't be loaded. Open the site through GitHub Pages or a local server.");
  });
