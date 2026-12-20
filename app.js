// Symbolic Palette — build step 2: the simplest page.
// Rules only, no AI: words in the scene -> moods -> colors -> book meanings.
// All data comes from the CSV files in the "database" folder.

const PALETTE_SIZE = 5;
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

const data = { colors: [], feelings: [], keywords: [], references: [] };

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
  const files = ["colors", "feelings", "keywords", "references"];
  const texts = await Promise.all(files.map(f =>
    fetch(`database/${f}.csv`).then(r => {
      if (!r.ok) throw new Error(f);
      return r.text();
    })));
  files.forEach((f, i) => { data[f] = parseCSV(texts[i]); });

  // Prepare each keyword's written forms once (English forms split by ",", Hebrew by "/").
  data.keywords.forEach(k => {
    const forms = [...list(k.english, ","), ...list(k.hebrew, "/")];
    k.patterns = forms.map(form => new RegExp(
      `(^|[^\\p{L}\\p{N}])${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}\\p{N}])`, "u"));
    k.moodList = list(k.moods, ";");
  });
}

// ---------- Scene -> moods ----------

function findMoods(scene) {
  const text = scene.toLowerCase();
  const scores = {};
  for (const k of data.keywords) {
    if (!k.patterns.some(p => p.test(text))) continue;
    const weight = k.type === "feeling" ? 2 : 1; // feeling words count double
    for (const m of k.moodList) scores[m] = (scores[m] || 0) + weight;
  }
  return Object.entries(scores)
    .map(([mood, score]) => ({ mood, score }))
    .sort((a, b) => b.score - a.score);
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

function candidatesFor(mood) {
  const withSource = data.colors.filter(c => meaningsFor(mood, c.color_family.toLowerCase()).length);
  if (withSource.length) return withSource.map(c => ({ color: c, mood, sourced: true }));
  // No book for this mood yet (longing, nostalgia): use the colors tagged with it,
  // plus every color in the mood's preferred tone.
  return data.colors
    .filter(c => list(c.core_moods || "", ";").includes(mood) || (TONE[mood] && c.tone === TONE[mood]))
    .map(c => ({ color: c, mood, sourced: false }));
}

const offTone = cand => TONE[cand.mood] && cand.color.tone && cand.color.tone !== TONE[cand.mood];

// Each of the 5 slots picks a mood (stronger moods are picked more often),
// then a color for that mood, so the palette mixes the scene's moods.
function buildPalette(moods) {
  const pools = moods
    .map(m => ({
      ...m,
      cands: candidatesFor(m.mood)
        .map(c => ({ ...c, weight: Math.random() * (list(c.color.core_moods || "", ";").includes(m.mood) ? 1.5 : 1) }))
        .sort((a, b) => b.weight - a.weight),
    }))
    .filter(m => m.cands.length);

  const chosen = [], usedNames = new Set(), perFamily = {};
  let offToneCount = 0;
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

function render(moods, palette) {
  $("message").textContent = "";
  $("moods").textContent = "Moods found: " + moods.map(m => m.mood).join(", ");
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
    info.append(el("span", "role", ROLES[i]));
    info.append(el("h3", "", c.color_name));
    info.append(el("span", "hex", hex.toUpperCase()));

    if (cand.sourced) {
      for (const m of meaningsFor(cand.mood, c.color_family.toLowerCase())) {
        info.append(el("p", "meaning", `${c.color_family}: ${m.text}`));
        info.append(el("p", "source", m.source));
      }
    } else {
      info.append(el("p", "meaning no-source", `Picked for ${cand.mood}. No book source yet.`));
    }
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
  render(moods, buildPalette(moods));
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
