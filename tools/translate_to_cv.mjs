/**
 * HOI4/DEC localisation RU -> Chuvash (cv) via MyMemory.
 * Preserves Paradox codes: §X, $KEY$, [Scripted], £icon£, \n, nesting quotes.
 * Cache: tools/_cache/cv_cache.json
 * Usage: node tools/translate_to_cv.mjs <src.yml> <dst.yml>
 *        node tools/translate_to_cv.mjs --batch-hoi4-ui
 *        node tools/translate_to_cv.mjs --batch-dec
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CACHE_PATH = path.join(__dirname, "_cache", "cv_cache.json");
const EMAIL = process.env.MYMEMORY_EMAIL || "pressfreedomcoalition-art@users.noreply.github.com";
const DELAY_MS = Number(process.env.CV_DELAY_MS || 350);
const HOI4_RU = process.env.HOI4_RU || "C:/Program Files (x86)/Steam/steamapps/common/Hearts of Iron IV/localisation/russian";
const DEC_RU = process.env.DEC_RU || "C:/git/decolonizaciya/localisation/russian";

fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
let cache = {};
if (fs.existsSync(CACHE_PATH)) {
  try { cache = JSON.parse(fs.readFileSync(CACHE_PATH, "utf8")); } catch { cache = {}; }
}
let dirty = 0;
function saveCache(force = false) {
  if (!force && dirty < 25) return;
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache));
  dirty = 0;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/** Latin lookalikes -> proper Chuvash Cyrillic */
function normalizeCv(s) {
  return s
    .replace(/Ç/g, "Ҫ").replace(/ç/g, "ҫ")
    .replace(/Ă/g, "Ӑ").replace(/ă/g, "ӑ")
    .replace(/Ĕ/g, "Ӗ").replace(/ĕ/g, "ӗ")
    .replace(/Ÿ/g, "Ӳ").replace(/ÿ/g, "ӳ")
    .replace(/Û/g, "Ӳ").replace(/û/g, "ӳ");
}

const PROT = [
  /§./g,
  /§!/g,
  /\[[^\]]+\]/g,
  /\$[^$]+\$/g,
  /£[^£]+£/g,
  /\\n/g,
  /\\t/g,
  /\|\|/g,
];

function protect(text) {
  const slots = [];
  let out = text;
  // Protect color blocks §X...§! roughly as whole tokens already via § and §!
  const re = /§.|§!|\[[^\]]+\]|\$[^$]+\$|£[^£]+£|\\n|\\t/g;
  out = out.replace(re, (m) => {
    const i = slots.length;
    slots.push(m);
    return `⟦${i}⟧`;
  });
  return { out, slots };
}
function unprotect(text, slots) {
  return text.replace(/⟦(\d+)⟧/g, (_, n) => slots[Number(n)] ?? "");
}

async function mymemoryChunk(protectedText) {
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", protectedText.slice(0, 450));
  url.searchParams.set("langpair", "ru|cv");
  url.searchParams.set("de", EMAIL);
  let translated = protectedText;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.responseStatus === 200 && json.responseData?.translatedText) {
        translated = json.responseData.translatedText;
        break;
      }
      const details = String(json.responseDetails || json.responseStatus || "");
      if (/MYMEMORY WARNING|LIMIT|quota/i.test(details)) {
        console.error("QUOTA:", details);
        saveCache(true);
        throw new Error("QUOTA:" + details);
      }
      await sleep(1000 * (attempt + 1));
    } catch (e) {
      if (String(e.message).startsWith("QUOTA:")) throw e;
      await sleep(1000 * (attempt + 1));
    }
  }
  return translated;
}

async function translateOne(text) {
  if (!text || !text.trim()) return text;
  // Skip pure code / numbers / URLs / scripted refs / Latin-only brands
  if (/^https?:\/\//i.test(text)) return text;
  if (/^[\d\s.,:%+\-–—]+$/.test(text)) return text;
  if (/^\[[^\]]+\]$/.test(text)) return text;
  if (/^[A-Za-z0-9][A-Za-z0-9 ._\-—–\/():+]*$/.test(text) && !/[А-Яа-яЁё]/.test(text)) return text;
  // Already Chuvash-lettered and no remaining Russian-only morphology markers → keep
  if (/[ӑӗҫӳӐӖҪӲ]/.test(text) && !/[ыЫэЭюЮяЯ]/.test(text.replace(/https?:\/\/\S+/g, ""))) {
    return normalizeCv(text);
  }
  if (cache[text] != null) return cache[text];

  const { out: protectedText, slots } = protect(text);
  let translated;
  if (protectedText.length <= 450) {
    translated = await mymemoryChunk(protectedText);
  } else {
    // Split on protected \n placeholders or raw paragraphs
    const parts = protectedText.split(/(⟦\d+⟧)/);
    const outParts = [];
    let buf = "";
    const flush = async () => {
      if (!buf) return;
      outParts.push(await mymemoryChunk(buf));
      await sleep(DELAY_MS);
      buf = "";
    };
    for (const p of parts) {
      if (/^⟦\d+⟧$/.test(p)) {
        await flush();
        outParts.push(p);
      } else if ((buf + p).length > 420) {
        await flush();
        if (p.length > 450) {
          // hard-split by sentences
          const sents = p.split(/(?<=[.!?…])\s+/);
          for (const s of sents) {
            if ((buf + " " + s).trim().length > 420) {
              await flush();
            }
            buf = (buf ? buf + " " : "") + s;
          }
        } else {
          buf = p;
        }
      } else {
        buf += p;
      }
    }
    await flush();
    translated = outParts.join("");
  }

  let final = normalizeCv(unprotect(translated, slots));
  cache[text] = final;
  dirty++;
  saveCache(false);
  return final;
}

function parseLocLines(content) {
  const lines = content.split(/\r?\n/);
  const out = [];
  for (const line of lines) {
    const m = line.match(/^(\s*)([A-Za-z0-9_.\-]+):(0|\d+)?\s*"(.*)"\s*$/);
    if (m) {
      out.push({ type: "entry", indent: m[1], key: m[2], version: m[3] ?? "", value: m[4], raw: line });
    } else {
      out.push({ type: "raw", raw: line });
    }
  }
  return out;
}

function unescapeLoc(s) {
  // HOI4 uses \" inside rarely; values are mostly raw with \n as two chars
  return s;
}
function escapeLoc(s) {
  return s.replace(/"/g, '\\"');
}

async function translateFile(src, dst) {
  console.log("FILE", src, "->", dst);
  const bom = fs.readFileSync(src);
  let content = bom[0] === 0xEF ? bom.slice(3).toString("utf8") : bom.toString("utf8");
  const rows = parseLocLines(content);
  const entries = rows.filter(r => r.type === "entry");
  console.log(" entries:", entries.length);
  let i = 0;
  for (const row of rows) {
    if (row.type !== "entry") continue;
    i++;
    if (i % 50 === 0) {
      console.log(`  ${path.basename(src)} ${i}/${entries.length}`);
      saveCache(true);
    }
    const val = row.value.replace(/\\"/g, '"');
    const hadCache = Object.prototype.hasOwnProperty.call(cache, val);
    const translated = await translateOne(val);
    if (!hadCache) await sleep(DELAY_MS);
    const ver = row.version !== "" ? `:${row.version}` : ":";
    // Keep literal \n in file; escape only real quotes
    row.raw = `${row.indent}${row.key}${ver} "${translated.replace(/"/g, '\\"')}"`;
  }
  const body = rows.map(r => r.raw).join("\n") + "\n";
  // ensure header
  const withBom = Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from(body, "utf8")]);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, withBom);
  saveCache(true);
  console.log("DONE", dst);
}

const HOI4_UI = [
  "frontend_l_russian.yml",
  "politics_l_russian.yml",
  "country_l_russian.yml",
  "waroverview_l_russian.yml",
  "war_l_russian.yml",
  "peace_l_russian.yml",
  "production_l_russian.yml",
  "trade_l_russian.yml",
  "alerts_l_russian.yml",
  "army_l_russian.yml",
  "navy_l_russian.yml",
  "air_l_russian.yml",
  "loading_tips_l_russian.yml",
  // larger files — second wave
  "core_l_russian.yml",
  "diplomacy_l_russian.yml",
  "unit_l_russian.yml",
  // skip mega lists in first run: countries/ideas/traits/victory_points
];

async function batchHoi4Ui() {
  const dstDir = path.join(ROOT, "localisation", "russian", "replace");
  for (const name of HOI4_UI) {
    const src = path.join(HOI4_RU, name);
    if (!fs.existsSync(src)) {
      console.warn("missing", src);
      continue;
    }
    const dst = path.join(dstDir, "zzz_CV_hoi4_" + name.replace("_l_russian.yml", "_l_russian.yml"));
    // zzz_CV_hoi4_frontend_l_russian.yml
    const dstName = "zzz_CV_hoi4_" + name;
    await translateFile(src, path.join(dstDir, dstName));
  }
}

async function batchDec() {
  const dstDir = path.join(ROOT, "localisation", "russian", "replace");
  const files = [
    ["DEC_l_russian.yml", "zzz_CV_DEC_l_russian.yml"],
    ["DEC_countries_l_russian.yml", "zzz_CV_DEC_countries_l_russian.yml"],
    ["DEC_parties_l_russian.yml", "zzz_CV_DEC_parties_l_russian.yml"],
    ["DEC_loading_tips_l_russian.yml", "zzz_CV_DEC_loading_tips_l_russian.yml"],
    ["DEC_states_l_russian.yml", "zzz_CV_DEC_states_l_russian.yml"],
    ["zzz_DEC_kcc_circassia_l_russian.yml", "zzz_CV_DEC_kcc_circassia_l_russian.yml"],
    ["replace/DEC_frontend_l_russian.yml", "zzz_CV_DEC_frontend_l_russian.yml"],
  ];
  for (const [srcRel, dstName] of files) {
    const src = path.join(DEC_RU, srcRel);
    if (!fs.existsSync(src)) { console.warn("missing", src); continue; }
    await translateFile(src, path.join(dstDir, dstName));
  }
}

const args = process.argv.slice(2);
if (args[0] === "--batch-hoi4-ui") {
  await batchHoi4Ui();
} else if (args[0] === "--batch-dec") {
  await batchDec();
} else if (args[0] === "--batch-all-hoi4") {
  const dstDir = path.join(ROOT, "localisation", "russian", "replace", "hoi4");
  fs.mkdirSync(dstDir, { recursive: true });
  const files = fs.readdirSync(HOI4_RU).filter(f => f.endsWith("_l_russian.yml")).sort();
  for (const name of files) {
    await translateFile(path.join(HOI4_RU, name), path.join(dstDir, "zzz_CV_" + name));
  }
} else if (args.length >= 2) {
  await translateFile(path.resolve(args[0]), path.resolve(args[1]));
} else {
  console.log("Usage: node translate_to_cv.mjs --batch-dec | --batch-hoi4-ui | --batch-all-hoi4 | <src> <dst>");
  process.exit(1);
}