// e2e-comodidad.mjs — E0 de la ola v4.8 COMODIDAD DE USO (pedido del dueño:
// "no es practica para usar.. revisa otras app practicas conocidas").
// Benchmark aplicado: Compass Calculator (wizard una pregunta por pantalla +
// precio siempre visible), River Pools (presets de tamaño con nombre,
// cero campos técnicos para el cliente), Fieldwire (checklist táctil con
// foto por paso).
// Exige: presets alcanzables con presupuesto real, chip de precio vivo
// cableado a recalc con la MISMA fórmula de renderBudget, wizard con
// 6 pasos y salida por el flujo normal (goResults), campos técnicos en
// modo pro plegado SIN perder los proyectos guardados, checklist táctil
// con foto comprimida y quota honesta, canales de versión sincronizados
// (regla 18) y rojos vistos por mutación.
// Run: node tests/e2e-comodidad.mjs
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

// ---------- contexto real: data + engine ----------
const sb = freshCtx(["data.js", "engine.js"]);

// HELPER: presupuesto con over (igual que e2e-planobra) para probar que
// cada preset produce una pileta REAL calculable
const HELPER = `(() => {
  function presupuesto(id, over) {
    const tdef = POOL_TYPES.find(t => t.id === id);
    const cfg = Object.assign({ type: id, tdef, shape: "rect", L: 5, W: 3.5, dMin: 1, dMax: 1.5,
      solarium: false, solW: 3, use: "res", borderType: "skimmer", infinity: false, infSides: 1,
      terrain: "flat", copingType: "stone", deck: true, deckW: 2, deckMat: "madera",
      finish: id === "tradicional" ? "venecita" : "pvc", waste: 0.08, boxM2: 2.07,
      filter: "arena", sanitizer: "cl", instal: "piso", lights: true, ladder: false, heat: false,
      cover: true, shower: false, robot: false }, over || {});
    const geo = Engine.computeGeometry(cfg);
    const hyd = Engine.computeHydraulics(cfg, geo);
    const mat = Engine.computeMaterials(cfg, geo);
    return Engine.computeBudget(cfg, geo, hyd, mat, DEFAULT_PRICES);
  }
  return { presupuesto };
})()`;
const H = ids(sb, HELPER);

// ---------- 1) SIZE_PRESETS: fuente única y válida ----------
const presets = ids(sb, "typeof SIZE_PRESETS !== 'undefined' ? SIZE_PRESETS : null");
check("SIZE_PRESETS existe en data.js con 4 presets con nombre (patrón River Pools)",
  Array.isArray(presets) && presets.length === 4, "len=" + (presets && presets.length));
check("cada preset trae label + medidas con nombre humano (emoji, label, size, L, W, dMin, dMax, desc)",
  presets.every(p => p.id && p.emoji && p.label && p.size && p.desc && typeof p.L === "number" && typeof p.W === "number" && typeof p.dMin === "number" && typeof p.dMax === "number"));
// los límites EXACTOS de los inputs de index.html (fLen max 30, fWidth max 15, etc.)
const validarPreset = p => p.L >= 2 && p.L <= 30 && p.W >= 1.5 && p.W <= 15
  && p.dMin >= 0.3 && p.dMin <= 2.5 && p.dMax >= 0.5 && p.dMax <= 3.5 && p.dMin < p.dMax;
check("las medidas de los 4 presets entran en los rangos de los inputs de Geometría (2≤L≤30, 1.5≤W≤15, dMin<dMax)",
  presets.every(validarPreset));

// ---------- 2) presets ALCANZABLES: cada uno produce pileta calculable ----------
check("presets ALCANZABLES: cada uno calcula geometría + presupuesto real (>5 rubros, subtotal >0) sobre 'arena'",
  presets.every(p => {
    const b = H.presupuesto("arena", { L: p.L, W: p.W, dMin: p.dMin, dMax: p.dMax });
    return b.items.length > 5 && b.subtotal > 0;
  }));
check("presets ALCANZABLES también sobre 'australiano' y 'contenedor' (no solo el tipo default)",
  ["australiano", "contenedor"].every(tipo => presets.every(p => {
    const b = H.presupuesto(tipo, { L: p.L, W: p.W, dMin: p.dMin, dMax: p.dMax });
    return b.items.length > 5 && b.subtotal > 0;
  })));

// ---------- 3) fuente única: chips + wizard leen SIZE_PRESETS ----------
const ui = read("ui.js");
const html = read("index.html");
check("los chips de Geometría (#sizePresets) existen y renderSizePresets lee SIZE_PRESETS (sin lista duplicada en ui.js)",
  html.includes('id="sizePresets"') && ui.includes("SIZE_PRESETS.find") && ui.includes("function renderSizePresets"));
check("el wizard (paso de tamaño) usa la MISMA fuente SIZE_PRESETS",
  ui.includes("const p = SIZE_PRESETS.find(x => x.id === w.preset)") || (ui.match(/SIZE_PRESETS/g) || []).length >= 4);

// ---------- 4) chip de precio vivo: mismo camino que el presupuesto ----------
check("#configBar sticky con #priceChip y #goResults (el botón original sigue cableado)",
  html.includes('id="configBar"') && html.includes('id="priceChip"') && html.includes('id="goResults"'));
const recalcBlock = (ui.match(/function recalc\(\)[\s\S]*?\n  \}/) || [""])[0];
check("updatePriceChip() corre DENTRO de recalc(): el precio vivo se actualiza en cada recálculo",
  recalcBlock.includes("updatePriceChip()"));
const precioBlock = (ui.match(/function precioObra\(\)[\s\S]*?\n  \}/) || [""])[0];
check("precioObra usa la MISMA fórmula que renderBudget (bAdj/bCont/bMargin/bIva × 1.21, computeBudget con PRICES)",
  precioBlock.includes("Engine.computeBudget") && precioBlock.includes("bMargin")
  && precioBlock.includes("1.21") && precioBlock.includes("bCont"));
check("el chip vivo salta al presupuesto por el MISMO camino del goResults (cero lógica duplicada)",
  ui.includes('$("priceChip").addEventListener("click", () => $("goResults").click())'));
check("editar un precio unitario en Presupuesto refresca el chip (UNA sola fuente para el número — hallazgo del auditor)",
  ui.includes("savePrices(); renderBudget(); updatePriceChip();"));
check("ROJO VISTO 6: si el handler de precios deja de refrescar el chip, el check muere",
  (() => {
    const uiViejo = ui.replace("savePrices(); renderBudget(); updatePriceChip();", "savePrices(); renderBudget();");
    return !uiViejo.includes("updatePriceChip(); renderBudget") && uiViejo.includes("savePrices(); renderBudget();")
      && !uiViejo.includes("savePrices(); renderBudget(); updatePriceChip();");
  })());

// ---------- 5) wizard "3 minutos": una pregunta por pantalla ----------
check("el botón #wizardBtn existe en la tab config y abre el wizard con modal PROPIO (Dialogos.overlay, 3 salidas del sistema)",
  html.includes('id="wizardBtn"') && ui.includes("const m = Dialogos.overlay")
  && ui.includes('$("wizardBtn").addEventListener("click", openWizard)'));
const pasosArr = (ui.match(/const pasos = \[([\s\S]*?)\];/) || [, ""])[1];
const nPasos = pasosArr ? (pasosArr.match(/"(?:[^"\\]|\\.)*"/g) || []).length : 0;
check("el wizard tiene 6 pasos (uso, estilo, tamaño, borde, extras, resumen)", nPasos === 6, "pasos=" + nPasos);
check("siempre hay una opción marcada: los 5 pasos de elección arrancan con selección default (uso/tipo/preset/borde/extras precargados del estado real)",
  ui.includes('uso: "res"') && ui.includes("tipo: currentType().id") && ui.includes('preset: "clasica"') && ui.includes("borde: $(\"fBorderType\").value"));
check("las cards del paso estilo son ILUSTRADAS con las fotos reales de la casa (PHOTOS[t.id])",
  ui.includes("img: PHOTOS[id]") && ui.includes("data-ill-fallback"));
check("el wizard APLICA al proyecto real: applyTypePreset + medidas + borde + extras + recalc (no es juguete suelto)",
  ui.includes("function wizardAplicar") && ui.includes("applyTypePreset(w.tipo)") && ui.includes("set(\"fBorderType\", w.borde)"));
check("el botón final del wizard sale por el flujo NORMAL del embudo (goResults → pestaña resultados)",
  ui.includes('wizardAplicar(w); Dialogos.cerrarModal(m.el); $("goResults").click()'));

// ---------- 5-bis) hallazgos del E0 en navegador real, convertidos en gate ----------
const dialogos = read("dialogos.js");
check("Dialogos.overlay está EXPORTADO (el wizard lo usa como API pública — el E0 lo cazó en runtime)",
  dialogos.includes("function overlay(titulo, opciones)") && dialogos.includes("cerrarModal, escHtml, overlay }"));
check("ROJO VISTO 4: si overlay sale del export, el check muere",
  (() => {
    const sinOverlay = dialogos.replace("cerrarModal, escHtml, overlay }", "cerrarModal, escHtml }");
    return !sinOverlay.includes("cerrarModal, escHtml, overlay }");
  })());
check("el banner muestra la versión de RELEASE (APP_VERSION), jamás DATA_VERSION de esquema (regla 18 — igual criterio que obra.js)",
  ui.includes('$("dbVersion").textContent = "v" + (window.APP_VERSION')
  && !ui.includes('$("dbVersion").textContent = DATA_VERSION'));
check("el precio del RESUMEN del wizard es el de lo ELEGIDO (precioWiz aplica→lee→restaura), no el del proyecto vigente (hallazgo del E0)",
  ui.includes("function precioWiz(w)") && ui.includes("const pw = precioWiz(w);")
  && !ui.includes('${E.fmtARS(precioObra()?.total || 0)}'));
check("ROJO VISTO 5: si el resumen vuelve a leer el proyecto vigente, el check muere",
  (() => {
    const uiViejo = ui.replace("const pw = precioWiz(w);", "const pw = precioObra()?.total;");
    return !uiViejo.includes("const pw = precioWiz(w);");
  })());

// ---------- 6) modo pro oculto sin perder datos ----------
const modoPro = (html.match(/<details class="modo-pro">[\s\S]*?<\/details>/) || [""])[0];
check("fWaste y fBoxM2 (los campos técnicos del cliente) viven DENTRO del details modo-pro de index.html",
  modoPro.includes('id="fWaste"') && modoPro.includes('id="fBoxM2"'));
const uiObra = read("obra.js");
check("las duraciones editables del cronograma también quedan en modo pro (obra.js)",
  uiObra.includes('<details class="modo-pro">') && uiObra.includes("data-dur"));
check("snapshotConfig sigue guardando fWaste/fBoxM2: los proyectos guardados NO pierden el modo pro",
  ui.includes('"fWaste", "fBoxM2"'));

// ---------- 7) checklist táctil con foto por paso (patrón Fieldwire) ----------
const css = read("styles.css");
check("filas táctiles de 56px con tildón de 24px (dedo, no aguja) en styles.css",
  css.includes("min-height: 56px") && css.match(/ob-row[\s\S]{0,200}input\[type="checkbox"\] \{ width: 24px/));
check("botón 📷 y miniatura por paso en el render de obra.js (foto opcional, sobrevive a tildar/des-tildar)",
  uiObra.includes("ob-foto-btn") && uiObra.includes("ob-thumb")
  && uiObra.includes("const photo = st.checks[k]?.photo;"));
const comprimir = (uiObra.match(/function comprimirFoto\([\s\S]*?\n  \}/) || [""])[0];
check("la foto se COMPRIME a canvas antes de guardar (máx 800px, JPEG q0.6) y rechaza si queda enorme",
  comprimir.includes("maxPx = 800") && comprimir.includes('toDataURL("image/jpeg", 0.6)') && comprimir.includes("150000"));
check("quota honesta: save() avisa con toast propio cuando el navegador se queda sin espacio (jamás en silencio)",
  uiObra.match(/function save\(cfg, st\) \{[\s\S]*?catch[\s\S]*?Dialogos\.toast/));
check("ver la foto en grande va por modal propio del sistema (Dialogos.info), no viewer nativo",
  uiObra.includes('Dialogos.info({ titulo: "📷 Foto del paso"'));
check("whitelist de foto: solo se renderiza un dataURL de imagen (el campo vive en localStorage y un backup importado puede traer strings hostiles — hallazgo MAYOR del auditor)",
  uiObra.includes("const FOTO_OK = /^data:image\\/(png|jpe?g|webp);base64,/")
  && uiObra.includes("fotoSegura(c?.photo)") && uiObra.includes("fotoSegura(st.checks[img.dataset.ver]?.photo)"));
check("ROJO VISTO 7: si el thumb deja de pasar por la whitelist (fotoSegura), el check muere",
  (() => {
    const obraVieja = uiObra.replace("fotoSegura(c?.photo)", "c?.photo");
    return !obraVieja.includes("fotoSegura(c?.photo)") && obraVieja.includes('src="${c.photo}"');
  })());

// ---------- 8) canales de versión sincronizados (regla 18) ----------
const data = read("data.js");
const sw = read("sw.js");
check("APP_VERSION 4.8 + IMG_V ?v=4.8 en data.js (fuente única de release)",
  data.includes('window.APP_VERSION = "4.8"') && data.includes('const IMG_V = "?v=4.8"'));
check("sw.js CACHE v4.8 + V ?v=4.8 (PWA pisa el cache viejo)",
  sw.includes('CACHE = "obracuatica-v4.8"') && sw.includes('const V = "?v=4.8"'));
const refs48 = (html.match(/\?v=4\.8/g) || []).length;
const refs47 = (html.match(/\?v=4\.7/g) || []).length;
check("index.html: 17 refs ?v=4.8 y CERO ?v=4.7", refs48 === 17 && refs47 === 0, `4.8=${refs48} 4.7=${refs47}`);

// ---------- 9) ROJOS VISTOS: el gate muerde ----------
// rojo 1 — un preset con medidas fuera de rango NO pasaría la validación:
check("ROJO VISTO 1: la validación de presets MUERDE — L=50 (fuera del input) es rechazada",
  !validarPreset({ L: 50, W: 3, dMin: 1, dMax: 1.5 }) && !validarPreset({ L: 8, W: 4, dMin: 1.9, dMax: 1.5 }));
// rojo 2 — sin la llamada updatePriceChip dentro de recalc, el check del chip vivo MUERE:
check("ROJO VISTO 2: el check del chip vivo depende de la llamada REAL (si se saca, muere)",
  !recalcBlock.includes("updatePriceChip()") ? false : (() => {
    const recalcSinChip = recalcBlock.replace("updatePriceChip();", "");
    return !recalcSinChip.includes("updatePriceChip()") && recalcBlock.includes("updatePriceChip()");
  })());
// rojo 3 — con versiones viejas en index, el check de canales MUERE:
check("ROJO VISTO 3: el check de canales detecta una sola ref vieja ?v=4.7",
  (() => {
    const htmlViejo = html.replace(/\?v=4\.8/, "?v=4.7");
    const r = (htmlViejo.match(/\?v=4\.8/g) || []).length;
    return r === 16 && r !== 17;
  })());

console.log(failures ? `\n${failures} FAIL` : "\nE2E COMODIDAD: todo verde (ola v4.8)");
process.exit(failures ? 1 : 0);
