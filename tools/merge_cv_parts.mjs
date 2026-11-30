import fs from "fs";
import path from "path";

const outDir = "C:/git/decolonizaciya-chuvash/tools/_out";
const dstDir = "C:/git/decolonizaciya-chuvash/localisation/russian/replace";

function bomWrite(p, body) {
  fs.writeFileSync(
    p,
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(body, "utf8")])
  );
}

function mergeParts(prefix, dstName) {
  const parts = fs
    .readdirSync(outDir)
    .filter((f) => f.startsWith(prefix) && f.endsWith(".yml"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!parts.length) {
    console.log("no parts for", prefix);
    return false;
  }
  let body = "l_russian:\n";
  for (const f of parts) {
    let t = fs.readFileSync(path.join(outDir, f));
    let s = t[0] === 0xef ? t.slice(3).toString("utf8") : t.toString("utf8");
    const lines = s
      .split(/\r?\n/)
      .filter((l) => l.trim() && !/^l_russian\s*:/.test(l.trim()));
    body += lines.join("\n") + "\n";
  }
  bomWrite(path.join(dstDir, dstName), body);
  const entries = (body.match(/^\s+\S+:\s*"/gm) || []).length;
  console.log("merged", parts.length, "parts,", entries, "entries ->", dstName);
  return true;
}

function copyOut(name, dstName) {
  const src = path.join(outDir, name);
  if (!fs.existsSync(src)) return;
  let t = fs.readFileSync(src);
  const body = t[0] === 0xef ? t.slice(3).toString("utf8") : t.toString("utf8");
  bomWrite(path.join(dstDir, dstName), body.endsWith("\n") ? body : body + "\n");
  console.log("copied", dstName);
}

mergeParts("DEC_l_part", "zzz_CV_DEC_l_russian.yml");
mergeParts("hoi4_core_part", "zzz_CV_hoi4_core_l_russian.yml");
mergeParts("hoi4_dipl_part", "zzz_CV_hoi4_diplomacy_l_russian.yml");
mergeParts("hoi4_politics_part", "zzz_CV_hoi4_politics_l_russian.yml");
mergeParts("hoi4_alerts_part", "zzz_CV_hoi4_alerts_l_russian.yml");
mergeParts("hoi4_army_part", "zzz_CV_hoi4_army_l_russian.yml");
mergeParts("hoi4_prod_part", "zzz_CV_hoi4_production_l_russian.yml");
mergeParts("hoi4_peace_part", "zzz_CV_hoi4_peace_l_russian.yml");
mergeParts("hoi4_air_part", "zzz_CV_hoi4_air_l_russian.yml");
mergeParts("hoi4_unit_part", "zzz_CV_hoi4_unit_l_russian.yml");

copyOut("DEC_countries_l_russian.yml", "zzz_CV_DEC_countries_l_russian.yml");
copyOut("DEC_parties_l_russian.yml", "zzz_CV_DEC_parties_l_russian.yml");
copyOut("DEC_loading_tips_l_russian.yml", "zzz_CV_DEC_loading_tips_l_russian.yml");
copyOut("DEC_frontend_l_russian.yml", "zzz_CV_DEC_frontend_l_russian.yml");
copyOut("DEC_states_l_russian.yml", "zzz_CV_DEC_states_l_russian.yml");
copyOut("zzz_DEC_kcc_circassia_l_russian.yml", "zzz_CV_DEC_kcc_circassia_l_russian.yml");
copyOut("hoi4_trade_l_russian.yml", "zzz_CV_hoi4_trade_l_russian.yml");
copyOut("hoi4_navy_l_russian.yml", "zzz_CV_hoi4_navy_l_russian.yml");
copyOut("hoi4_country_l_russian.yml", "zzz_CV_hoi4_country_l_russian.yml");
copyOut("hoi4_waroverview_l_russian.yml", "zzz_CV_hoi4_waroverview_l_russian.yml");
copyOut("hoi4_war_l_russian.yml", "zzz_CV_hoi4_war_l_russian.yml");
copyOut("hoi4_loading_tips_l_russian.yml", "zzz_CV_hoi4_loading_tips_l_russian.yml");
