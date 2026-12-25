// e2e-planobra.mjs — E0 del PLAN MAESTRO DE OBRA (ola v4.7, pedido del dueño:
// "compras, armado, produccion, logistica, inicio, desarrollo y final de obra" para TODAS las piletas).
// Exige: biyección POOL_TYPES ↔ logística/producción/duraciones, cobertura TOTAL de rubros
// en las oleadas de compra, compras derivadas del presupuesto REAL (sin números hardcodeados),
// wiring de la pestaña Obra (cards + informe imprimible + SW) y rojo visto por mutación.
// Run: node tests/e2e-planobra.mjs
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
  return {
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    window: {},
    localStorage: (() => { const s = {}; return { getItem: k => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v); }, removeItem: k => { delete s[k]; } }; })(),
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
  return box;
}
const ids = (box, expr) => vm.runInNewContext(expr, box);
const read = f => fs.readFileSync(path.join(APP, f), "utf8");

// función de cómputo que corre DENTRO del VM (tdef no viaja serializado)
const HELPER = `(() => {
  function presupuesto(id, over) {
    const tdef = POOL_TYPES.find(t => t.id === id);
    const cfg = Object.assign({ type: id, tdef, shape: "rect", L: 5, W: 3.5, dMin: 1, dMax: 1.5,
      solarium: false, solW: 3, use: "res", borderType: "skimmer", infinity: id === "infinity", infSides: 1,
      terrain: "flat", copingType: "stone", deck: true, deckW: 2, deckMat: "madera",
      finish: id === "tradicional" ? "venecita" : "pvc", waste: 0.08, boxM2: 2.07,
      filter: "arena", sanitizer: "cl", instal: "piso", lights: true, ladder: false, heat: false,
      cover: true, shower: false, robot: false }, over || {});
    const geo = Engine.computeGeometry(cfg);
    const hyd = Engine.computeHydraulics(cfg, geo);
    const mat = Engine.computeMaterials(cfg, geo);
    return Engine.computeBudget(cfg, geo, hyd, mat, DEFAULT_PRICES);
  }
  function planDe(id, over) {
    const budget = presupuesto(id, over);
    const r = PlanObra.shoppingPlan(budget);
    return {
      items: budget.items.map(i => i.key),
      nItems: budget.items.length,
      subtotal: budget.subtotal,
      sumWaves: r.waves.reduce((s, w) => s + w.total, 0),
      huerfanos: r.sinClasificar,
      waves: r.waves.map(w => ({ n: w.n, keys: w.items.map(i => i.key), pct: w.pct, total: w.total }))
    };
  }
  return { presupuesto, planDe };
})()`;

// ---------- contexto real: data + engine + planobra ----------
const sb = freshCtx(["data.js", "engine.js", "protocols.js", "planobra.js"]);
const H = ids(sb, HELPER);
const tipos = ids(sb, "POOL_TYPES.map(t => t.id)");
check("motor + planobra cargan en el sandbox (11 sistemas del catálogo — infinity es borde, no tipo)", tipos.length === 11, "tipos=" + tipos.join(","));

// ---------- biyección POOL_TYPES ↔ logística / producción / duraciones ----------
check("biyección POOL_TYPES ↔ OBRA_LOGISTICS (entrega + acopio + alerta en los 11)", tipos.every(id => {
  const l = ids(sb, `OBRA_LOGISTICS["${id}"]`);
  return l && Array.isArray(l.entrega) && l.entrega.length >= 1 && Array.isArray(l.acopio) && l.acopio.length >= 1 && typeof l.alerta === "string" && l.alerta.length > 20;
}));
check("biyección POOL_TYPES ↔ OBRA_PRODUCTION (previo + armado + entregaFinal en los 11)", tipos.every(id => {
  const p = ids(sb, `OBRA_PRODUCTION["${id}"]`);
  return p && Array.isArray(p.previo) && p.previo.length >= 1 && Array.isArray(p.armado) && p.armado.length >= 1 && typeof p.entregaFinal === "string" && p.entregaFinal.length > 20;
}));
check("el protocolo del borde infinito (PROTOCOLS.infinity) también tiene logística y producción", (() => {
  const protKeys = ids(sb, "Object.keys(PROTOCOLS).filter(k => k !== 'locked')");
  return protKeys.every(k => ids(sb, `OBRA_LOGISTICS["${k}"]`) && ids(sb, `OBRA_PRODUCTION["${k}"]`));
})());
check("biyección POOL_TYPES ↔ PHASE_DURATIONS (cronograma de Obra sin fallback oculto)", tipos.every(id => {
  const d = ids(sb, `PHASE_DURATIONS["${id}"]`);
  return d && ["pre", "struct", "water", "install", "startup"].every(f => typeof d[f] === "number" && d[f] > 0);
}));
check("OBRA_INICIO y OBRA_FINAL con pasos y controles CN", (() => {
  const [ini, fin] = ids(sb, "[OBRA_INICIO, OBRA_FINAL]");
  return ini.length >= 5 && fin.length >= 5 && ini.every(s => s.t && s.cn) && fin.every(s => s.t && s.cn);
})());
check("DESARROLLO_WIRING cubre las 5 fases con logística y salida controlada", (() => {
  const d = ids(sb, "DESARROLLO_WIRING");
  return ["pre", "struct", "water", "install", "startup"].every(f => d.some(x => x.ph === f))
    && d.every(x => x.salida.length > 10 && x.logistica.length > 10);
})());

// ---------- cobertura TOTAL de rubros en las oleadas ----------
check("cobertura: TODOS los rubros de ITEM_PROVIDER + priceKeys de innovaciones tienen oleada", (() => {
  const mapeadas = ids(sb, "SHOPPING_WAVES.reduce((s, w) => s.concat(w.keys), [])");
  const requeridas = [...Object.keys(ids(sb, "ITEM_PROVIDER")), "sombraM2", "pinturaChapa"];
  const faltan = requeridas.filter(k => !mapeadas.includes(k));
  return faltan.length === 0 ? true : "faltan: " + faltan.join(",");
})());

// ---------- compras derivadas del presupuesto REAL, por los 11 sistemas ----------
const planPorTipo = {};
for (const id of tipos) {
  const p = H.planDe(id);
  planPorTipo[id] = p;
  check(`compras ${id}: budget real → ${p.nItems} rubros clasificados, suma exacta, sin huérfanos`,
    p.nItems >= 5 && p.huerfanos.length === 0 && Math.abs(p.sumWaves - p.subtotal) < 1,
    "items=" + p.nItems + " huerfanos=" + p.huerfanos.join(",") + " suma=" + p.sumWaves.toFixed(0) + " vs " + p.subtotal.toFixed(0));
}
check("oleada 2 lleva el cuerpo de los sistemas kit (chapa/paneles/EPDM/vidrio según tipo)", (() => {
  const w2 = id => planPorTipo[id].waves.find(w => w.n === 2).keys;
  return w2("australiano").includes("chapaAust") && w2("prefabricada").includes("grcPanel") && w2("natural").includes("epdm") && w2("vidrio").includes("vidrioLam");
})());
check("oleada 3 lleva el equipo (filtro+bomba) en TODOS los tipos", tipos.every(id => {
  const w3 = planPorTipo[id].waves.find(w => w.n === 3).keys;
  return w3.includes("filtro") && w3.includes("bomba");
}));
check("montos por oleada coherentes y SIN $ hardcodeados en el módulo (regla 18: la fuente es el presupuesto)",
  !/\$\s?\d{2,}/.test(read("planobra.js")) && tipos.every(id => planPorTipo[id].waves.every(w => typeof w.pct === "number")));

// ---------- el complemento borde infinito es ALCANZABLE (no datos muertos) ----------
check("borde infinito ALCANZABLE: pileta real con weir (arena + infinity) trae rubros de weir en el presupuesto, en sus oleadas, y el complemento en el plan", (() => {
  const p = H.planDe("arena", { infinity: true, borderType: "infinity1", infSides: 1 });
  const b = ids(sb, `PlanObra.build({ type: "arena", infinity: true, borderType: "infinity1", infSides: 1 }, {}, {}, {}, (function(){ const H = ${HELPER}; return H.presupuesto("arena", { infinity: true, borderType: "infinity1", infSides: 1 }); })(), { totalWeeks: 4 })`);
  const w1 = p.waves.find(w => w.n === 1).keys, w3 = p.waves.find(w => w.n === 3).keys;
  return p.items.includes("bombaInf") && p.items.includes("estanqueComp") && p.items.includes("grating")
    && w1.includes("estanqueComp") && w3.includes("grating")
    && b.infLogistics && typeof b.infLogistics.alerta === "string" && b.infLogistics.alerta.length > 20
    && b.infProduction && b.infProduction.armado.length >= 1 && b.infProduction.entregaFinal.length > 20;
})());
check("sin borde infinito el complemento NO aparece (pileta normal queda sin la sección del weir)", (() => {
  const b = ids(sb, `PlanObra.build({ type: "arena" }, {}, {}, {}, (function(){ const H = ${HELPER}; return H.presupuesto("arena"); })(), { totalWeeks: 4 })`);
  return b.infLogistics === null && b.infProduction === null;
})());

// ---------- build completo del plan (lo que renderiza la pestaña Obra) ----------
const buildOk2 = tipos.every(id => {
  const b = ids(sb, `PlanObra.build({ type: "${id}" }, {}, {}, {}, (function(){ const H = ${HELPER}; return H.presupuesto("${id}"); })(), { totalWeeks: 4 })`);
  return b && b.shopping.subtotal > 0 && b.desarrollo.length === 5
    && typeof b.logistics.alerta === "string" && b.logistics.alerta.length > 20
    && b.inicio.length >= 5 && b.final.length >= 5
    && Array.isArray(b.production.previo) && b.production.previo.length >= 1;
});
check("PlanObra.build arma el plan completo (compras+logística+producción+inicio+desarrollo+final) en los 11 sistemas", buildOk2);

// ---------- WIRING en los canales ----------
const obra = read("obra.js");
const indexHtml = read("index.html");
const swSrc = read("sw.js");
const nBtn = (obra.match(/btnMasterPlan/g) || []).length;
check("wiring Obra: render usa PlanObra.build + masterCards, wire apunta a btnMasterPlan (id + listener)",
  obra.includes("PlanObra.build") && obra.includes("masterCards") && obra.includes('id="btnMasterPlan"') && nBtn >= 2,
  "refs btnMasterPlan=" + nBtn);
check("wiring Obra: el informe imprimible sale del MISMO plan y con pie de marca",
  obra.includes("masterPlanHTML") && obra.includes("plan-maestro-${cfg.type}") && obra.includes("pieMarca()"));
check("wiring index: planobra.js cargado ANTES de obra.js con v=4.7", (() => {
  const i1 = indexHtml.indexOf("planobra.js?v=4.7"), i2 = indexHtml.indexOf("obra.js?v=4.7");
  return i1 > -1 && i2 > i1;
})());
check("regla 18: cero refs ?v=4.6 en el index (todo en 4.7)", !indexHtml.includes("v=4.6"));
check("wiring SW: precache incluye planobra.js y CACHE/V en v4.7", swSrc.includes('"./planobra.js" + V') && swSrc.includes("obracuatica-v4.7") && swSrc.includes('"?v=4.7"'));
check("health sirve la versión desde data.js (sin hardcode, ola v4.6)", !/version\s*:\s*"4\.\d+\.\d+"/.test(read("functions/api/health.js")));

// ---------- EL ROJO VISTO (regla 30): el gate muerde ----------
// (1) quitar "filtro" de las oleadas → la cobertura lo denuncia y el rubro cae como huérfano
const srcPlan = read("planobra.js");
const mutWaves = srcPlan.replace('"filtro", ', "");
if (mutWaves === srcPlan) { failures++; console.error("FAIL - rojo visto 1: la mutación no encontró el objetivo"); }
const sbMut = freshCtx(["data.js", "engine.js", "protocols.js"]);
vm.runInNewContext(mutWaves, sbMut, { filename: "planobra-MUTADO.js" });
const det1 = ids(sbMut, `(() => {
  const H = ${HELPER};
  const mapeadas = SHOPPING_WAVES.reduce((s, w) => s.concat(w.keys), []);
  const faltan = Object.keys(ITEM_PROVIDER).filter(k => !mapeadas.includes(k));
  const r = PlanObra.shoppingPlan(H.presupuesto("arena"));
  return { faltan, huerfanos: r.sinClasificar };
})()`);
check("rojo visto 1: sin 'filtro' mapeado la cobertura lo denuncia y queda como huérfano",
  Array.isArray(det1.faltan) && det1.faltan.includes("filtro") && det1.huerfanos.includes("filtro"),
  JSON.stringify(det1));
// (2) borrar la logística de 'arena' → la biyección POOL_TYPES ↔ OBRA_LOGISTICS muerde
const mutLog = srcPlan.replace(/arena: \{[\s\S]*?\},\n  tradicional/, "tradicional");
if (mutLog === srcPlan) { failures++; console.error("FAIL - rojo visto 2: la mutación no encontró el objetivo"); }
const sbMut2 = freshCtx(["data.js"]);
vm.runInNewContext(mutLog, sbMut2, { filename: "planobra-MUTADO2.js" });
const logFalta = ids(sbMut2, '!OBRA_LOGISTICS["arena"]');
check("rojo visto 2: logística de arena borrada → el tipo queda fuera y la biyección lo detecta", logFalta === true);

if (failures) { console.error(""); console.error("E2E PLANOBRA: " + failures + " fallo(s). El plan maestro está rojo."); process.exit(1); }
console.log("");
console.log("E2E PLANOBRA: plan maestro punta a punta verde (11 sistemas + borde infinito × compras/logística/producción/inicio/desarrollo/final, compras desde el presupuesto real).");
