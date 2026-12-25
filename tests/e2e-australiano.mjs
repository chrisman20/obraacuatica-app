// e2e-australiano.mjs — E0 del tipo 11 TANQUE AUSTRALIANO (ola v4.6, pedido del dueño).
// Recorre el motor con dato vivo (australiana Ø5 × 1,2 m) y exige: geometría circular
// exacta (π), los 4 modos de instalación con sus materiales, presupuesto con chapa+liner,
// innovaciones anti-calor por m² y protocolo de armado (incluida la enterrada completa).
// Run: node tests/e2e-australiano.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(__dirname, "..");
let failures = 0;
function check(name, cond, extra) {
  if (cond) console.log("ok   - " + name);
  else { failures++; console.error("FAIL - " + name + (extra ? " :: " + extra : "")); }
}
function makeSandbox() {
  const elements = {};
  const mkEl = (id, value) => ({ id, value: value != null ? value : "", checked: false,
    classList: { contains: () => false, add: () => {}, remove: () => {} }, textContent: "", disabled: false });
  const ids = { fBorderType: "skimmer", fShape: "circle", fLen: "5", fWidth: "5",
    fDepthMin: "1.2", fDepthMax: "1.2", fSolW: "3", fUse: "res", fTerrain: "flat",
    fCopingType: "stone", fDeck: "", fDeckW: "2", fDeckMat: "madera", fFinish: "pvc",
    fWaste: "8", fBoxM2: "2.07", fFilter: "arena", fSanitizer: "cl", fInstal: "piso",
    fLights: "", fLadder: "", fHeat: "", fCover: "on", fShower: "", fRobot: "" };
  for (const id of Object.keys(ids)) elements[id] = mkEl(id, ids[id]);
  const typeCards = [{ dataset: { type: "australiano" }, classList: { contains: s => s === "selected" } }];
  return {
    document: {
      getElementById: id => elements[id] || null,
      querySelector: sel => (String(sel).includes("ts-card") ? typeCards.find(c => c.classList.contains("selected")) : null),
      querySelectorAll: sel => (String(sel).includes("chip") ? [] : []),
    },
    window: {},
    localStorage: (() => { const store = {}; return {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
    }; })(),
    navigator: {},
    console, Math, Date, JSON, isNaN, parseFloat, parseInt, isFinite, Number, String, Array, Object, RegExp, Error,
  };
}
function freshCtx(files) {
  const box = makeSandbox();
  for (const file of files) {
    const code = fs.readFileSync(path.join(APP, file), "utf8");
    vm.runInNewContext(code, box, { filename: file });
  }
  const mods = vm.runInNewContext("({ Engine: typeof Engine !== 'undefined' ? Engine : null, POOL_TYPES: typeof POOL_TYPES !== 'undefined' ? POOL_TYPES : null, DEFAULT_PRICES: typeof DEFAULT_PRICES !== 'undefined' ? DEFAULT_PRICES : null })", box);
  return Object.assign(box, mods);
}
const read = f => fs.readFileSync(path.join(APP, f), "utf8");
const cfgBase = (tdef, over) => Object.assign({
  type: "australiano", tdef, shape: "circle", L: 5, W: 5, dMin: 1.2, dMax: 1.2,
  solarium: false, solW: 3, use: "res", borderType: "skimmer", infinity: false, infSides: 1,
  terrain: "flat", copingType: "stone", deck: false, deckW: 2, deckMat: "madera",
  finish: "pvc", waste: 0.08, boxM2: 2.07, filter: "arena", sanitizer: "cl", instal: "piso",
  lights: false, ladder: false, heat: false, cover: true, shower: false, robot: false, innovations: []
}, over || {});
const PI5 = Math.PI * 5;          // perímetro Ø5
const VOL = Math.PI * 2.5 * 2.5 * 1.2; // ≈ 23,56 m³

// ---------- E0: australiana Ø5 × 1,2 sobre piso ----------
const sb = freshCtx(["data.js", "engine.js"]);
check("motor carga", !!sb.Engine && typeof sb.Engine.computeGeometry === "function");
const tdef = sb.POOL_TYPES.find(t => t.id === "australiano");
check("tipo australiano existe en POOL_TYPES (tipo 11)", !!tdef);
const austModes = (() => { try { return vm.runInNewContext("Object.keys(AUST_INSTALL).join(',')", sb); } catch (e) { return "NO: " + e.message; } })();
check("AUST_INSTALL declarado con los 4 modos", austModes === "piso,semi,enterrada,elevada", "modos=" + austModes);
const geo = sb.Engine.computeGeometry(cfgBase(tdef));
check("E0 geometría circle Ø5: perímetro = π·D (15,71)", Math.abs(geo.perimeter - PI5) < 0.05, String(geo.perimeter));
check("E0 geometría circle Ø5×1,2: volumen = π·r²·h ≈ 23,56 m³", Math.abs(geo.volume - VOL) < 0.3, String(geo.volume));
const geoWarn = sb.Engine.computeGeometry(cfgBase(tdef, { L: 5, W: 4 }));
check("E0 warning circle con L≠W (el diámetro va en los dos campos)", Array.isArray(geoWarn.warns) && geoWarn.warns.some(w => w.includes("MISMO diámetro")), JSON.stringify(geoWarn.warns));
const matPiso = sb.Engine.computeMaterials(cfgBase(tdef), geo);
check("E0 chapa: m² = π·D·(h+0,25)·1,05 ≈ 23,9", Math.abs(matPiso.chapaM2 - PI5 * 1.45 * 1.05) < 0.5, String(matPiso.chapaM2));
check("E0 módulos de chapa: ceil(m²/3,7) = 7", matPiso.chapaModulos === 7, String(matPiso.chapaModulos));
check("E0 peso de chapa para el check de flotación (kg > 0)", matPiso.chapaKg > 0, String(matPiso.chapaKg));
check("E0 liner + aislación EPE por piso+pared (> 0)", matPiso.linerM2 > 0 && matPiso.aislM2 > 0, matPiso.linerM2 + "/" + matPiso.aislM2);

// ---------- Los 4 modos cambian SOLO la obra de tierra/estructura ----------
const matSemi = sb.Engine.computeMaterials(cfgBase(tdef, { instal: "semi" }), geo);
const matEnt = sb.Engine.computeMaterials(cfgBase(tdef, { instal: "enterrada" }), geo);
const matEle = sb.Engine.computeMaterials(cfgBase(tdef, { instal: "elevada" }), geo);
check("modo enterrada: excavación > semi > piso (cada vez más pozo)", matEnt.excavM3 > matSemi.excavM3 && matSemi.excavM3 > matPiso.excavM3, matPiso.excavM3 + "<" + matSemi.excavM3 + "<" + matEnt.excavM3);
check("modo enterrada: drenaje caño perforado ≈ perímetro + 4 ≈ 19,7 ml", Math.abs(matEnt.drenML - (PI5 + 4)) < 0.2, String(matEnt.drenML));
check("modo semi y enterrada: relleno granular perimetral > 0", matSemi.rellenoM3 > 0 && matEnt.rellenoM3 > 0, matSemi.rellenoM3 + "/" + matEnt.rellenoM3);
check("modo elevada: estructura por m² de espejo (torre 1 m³ = 1 t)", Math.abs(matEle.estructuraM2 - geo.floorArea) < 0.2 && matEle.excavM3 == null, String(matEle.estructuraM2));

// ---------- Presupuesto: chapa + liner + anti-calor por m² ----------
const budget = sb.Engine.computeBudget(cfgBase(tdef, { innovations: ["sombra", "chapaClara"] }), geo, sb.Engine.computeHydraulics(cfgBase(tdef), geo), matPiso, sb.DEFAULT_PRICES);
const items = budget.items;
const itChapa = items.find(i => i.key === "chapaAust");
const itLiner = items.find(i => i.key === "linerPVC");
check("presupuesto: ítem chapa galvanizada con módulos en la nota", !!itChapa && (itChapa.note || "").includes("módulos"), JSON.stringify(itChapa));
check("presupuesto: ítem liner PVC soldado en obra", !!itLiner && Math.abs(itLiner.qty - matPiso.linerM2) < 0.2, JSON.stringify(itLiner));
const itSombra = items.find(i => i.key === "sombraM2");
const itPintura = items.find(i => i.key === "pinturaChapa");
check("anti-calor: sombra por m² de espejo (qty ≈ floorArea)", !!itSombra && Math.abs(itSombra.qty - geo.floorArea) < 0.2, JSON.stringify(itSombra));
check("anti-calor: chapa pintada por m² de chapa (qty ≈ chapaM2)", !!itPintura && Math.abs(itPintura.qty - matPiso.chapaM2) < 0.2, JSON.stringify(itPintura));
const subtotal = items.reduce((s, i) => s + (i.qty * i.price), 0);
check("presupuesto: matemática exacta subtotal = SUM(cant × precio)", Math.abs(subtotal - budget.subtotal) < 1, "SUM=" + subtotal.toFixed(2) + " vs " + budget.subtotal);

// ---------- WIRING real en los canales (auditor hallazgo 5: texto ≠ cableado) ----------
const prot = read("protocols.js");
const indexHtml = read("index.html");
const ia = read("ia.js");
const uijs = read("ui.js");
// (a) biyección claves(PROTOCOLS sin complementos) ↔ POOL_TYPES.id — el select de protocolos y la pestaña Obra resuelven por id
const boxP = makeSandbox();
vm.runInNewContext(read("data.js"), boxP, { filename: "data.js" });
vm.runInNewContext(prot, boxP, { filename: "protocols.js" });
const wire = vm.runInNewContext("({ PROTOCOLS: typeof PROTOCOLS !== 'undefined' ? PROTOCOLS : null, tipos: POOL_TYPES.map(t => t.id) })", boxP);
const compl = ["infinity", "locked"]; // complementos sin tipo propio
const pKeys = Object.keys(wire.PROTOCOLS).filter(k => !compl.includes(k));
check("wiring: biyección PROTOCOLS ↔ POOL_TYPES (el select y la pestaña Obra resuelven por id)", pKeys.every(k => wire.tipos.includes(k)) && wire.tipos.every(id => pKeys.includes(id)), "protocolos=" + pKeys.join(",") + " | tipos=" + wire.tipos.join(","));
// (b) el protocolo del australiano resuelve por id con las 7 fases no vacías (título ya no dice "undefined")
const austP = wire.PROTOCOLS["australiano"];
check("wiring: PROTOCOLS.australiano con las 7 fases NO vacías", !!austP && ["pre", "struct", "water", "install", "startup", "maint", "winter"].every(f => Array.isArray(austP[f]) && austP[f].length > 0), JSON.stringify(austP ? Object.keys(austP) : null));
check("protocolos: enterrada completa (relleno SIMULTÁNEO + drenaje + cámpana) y torre 1 m³ = 1 t", prot.includes("SIMULTÁNEO al llenado") && prot.includes("cámpana") && prot.includes("1 m³ = 1 t") && prot.includes("radio de soga"));
check("protocolos: invernada — enterrada NUNCA vacía (flota)", prot.includes("FLOTA"));
// (c) cada referencia "pestaña N" apunta a un tab que existe en el index (el 5 es Planos; Protocolos es el 6)
const badPest = [];
for (const [f, src] of [["data.js", read("data.js")], ["ia.js", ia], ["index.html", indexHtml]]) {
  for (const m of src.matchAll(/pestaña (\d)/g)) if (!indexHtml.includes(">" + m[1] + " · ")) badPest.push(f + ":pestaña " + m[1]);
}
check("wiring: toda referencia 'pestaña N' existe como tab real del index", badPest.length === 0, badPest.join(", "));
// (d) planos conoce circle (contorno circular + disco de agua + cota Ø — no más rectángulo 5×5)
check("planos: caso circle con contorno circular, disco de agua y cota Ø", planosCircleOk(), "sin case circle en planos.js");
function planosCircleOk() {
  const p = read("planos.js");
  return p.includes('cfg.shape === "circle"') && p.includes("<circle cx=") && p.includes("Ø ");
}
// (e) chip chapaClara filtrado por tipo + duraciones propias + sin imperm en el tanque de liner
check("UI: chips de innovaciones filtrados por tipos (adiós botón muerto) + duraciones propias en Obra", uijs.includes("INNOVATIONS.filter(i => !i.tipos") && read("data.js").includes("australiano:  { pre: 1, struct: 1, water: 1, install: 0.5, startup: 0.5 }"));
check("motor: sin impermeabilizante en el tanque de liner (la estanqueidad es del liner sobre EPE)", read("engine.js").includes("delete m.impKg"));
check("ilustración: viñeta propia del australiano (chapa zigzag + deck + pérgola)", /australiano\s*\(\)/.test(read("ilustraciones.js")) && read("ilustraciones.js").includes("zigzag"));
check("asistente IA: rama del australiano con 4 estilos + anti-calor + flotación", ia.includes('"australiano"') && ia.includes("Los 4 estilos") && ia.includes("FLOTA"));
check("UI: selector de forma Redonda + modo de instalación (fInstal) presente", indexHtml.includes('value="circle"') && indexHtml.includes('id="fInstal"'));
check("UI: preset Ø5×1,2 + sincronización del cuadro australiano", uijs.includes("australiano: { shape: \"circle\"") && uijs.includes("syncTypeUI"));

// ---------- EL ROJO VISTO (regla 30): mutamos el motor EN MEMORIA y comprobamos que el dato cambia — la matemática de este gate muerde ----------
const engMutado = read("engine.js").replace("Math.ceil(m.chapaM2 / 3.7)", "Math.ceil(m.chapaM2 / 4.2)");
if (engMutado === read("engine.js")) { failures++; console.error("FAIL - rojo visto: la mutación no encontró el objetivo (el gate quedó sordo)"); }
const boxR = makeSandbox();
vm.runInNewContext(fs.readFileSync(path.join(APP, "data.js"), "utf8"), boxR, { filename: "data.js" });
vm.runInNewContext(engMutado, boxR, { filename: "engine-MUTADO.js" });
const EngR = vm.runInNewContext("Engine", boxR);
const geoR = EngR.computeGeometry(cfgBase(tdef));
const matR = EngR.computeMaterials(cfgBase(tdef), geoR);
check("rojo visto: con la división mutada (3,7→4,2) los módulos bajan a 6 — el check '=== 7' FALLARÍA", matR.chapaModulos === 6, String(matR.chapaModulos));

if (failures) { console.error(""); console.error("E2E AUSTRALIANO: " + failures + " fallo(s). El tipo 11 está rojo."); process.exit(1); }
console.log("");
console.log("E2E AUSTRALIANO: Ø5×1,2 punta a punta verde (geometría π + 4 modos + presupuesto + anti-calor + protocolos).");
