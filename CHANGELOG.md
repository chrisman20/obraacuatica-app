# CHANGELOG — ObraAcuática

Formato: versiones del release (SW/`?v=`) con su ola. La fuente única de la versión
es `data.js` → `window.APP_VERSION` + `sw.js` CACHE + `?v=` de index (regla 18).

## v4.8.0 — OLA COMODIDAD DE USO (25/12/2026)

Pedido del dueño: «no es practica para usar.. revisa otras app practicas conocidas».
Benchmark aplicado: **Compass Calculator** (wizard una pregunta por pantalla, precio
siempre visible), **River Pools** (presets de tamaño con nombre, cero campos técnicos
para el cliente), **Fieldwire** (checklist táctil con foto por paso).

### Precio vivo + presets (patrón Compass / River Pools)
- **Barra de config sticky (#configBar)** con el **chip de precio vivo**: obra llave
  en mano SIEMPRE visible mientras configurás — misma fórmula exacta de renderBudget
  (bAdj/bCont/bMargin/IVA × 1.21 sobre Engine.computeBudget), se refresca en cada
  recalc. Tocar el chip salta al presupuesto por el MISMO camino de goResults
  (cero lógica duplicada).
- **Presets de tamaño con nombre** (SIZE_PRESETS en data.js, fuente única): Chica 3×5 ·
  Clásica 8×4 · Familiar 10×4 · Ejercicio 12×3 — un toque carga L/W/profundidades en
  Geometría. Validados contra los rangos reales de los inputs (gate).

### Wizard «Tu pileta en 3 minutos» (patrón Compass)
- 6 pasos, UNA pregunta por pantalla, con dots de progreso: uso → estilo → tamaño →
  borde → extras → resumen. Cards ilustradas con las fotos reales de la casa
  (PHOTOS, con fallback a viñeta propia si una imagen no carga).
- SIEMPRE hay una opción marcada: avanzar nunca se traba. Modal propio del sistema
  Dialogos (3 salidas: ✕ / fondo / Escape). Aplica al proyecto real (tipo + medidas +
  borde + extras + recalc) y sale por el flujo normal (goResults → resultados).
- El resumen muestra el borde ELEGIDO en el wizard (no el que estaba en el select).

### Modo pro oculto (patrón River Pools)
- fWaste y fBoxM2 (desperdicio de cortes, m² por caja) dentro de `<details class="modo-pro">`
  plegado en la tab config; las duraciones editables del cronograma ídem en Obra.
- snapshotConfig sigue guardando esos campos: los proyectos guardados NO pierden el modo pro.

### Checklist de obra táctil (patrón Fieldwire)
- Filas de **56px** con tildón de **24px** (dedo, no aguja).
- **📷 Foto por paso** (opcional): se comprime a canvas (máx 800px, JPEG q0.6 ≈ 40-80KB)
  antes de guardar; miniatura en la fila, visor en grande por modal propio. La foto
  SOBREVIVE tildar/des-tildar el paso. Quota honesta: si localStorage se llena,
  toast propio que dice qué hacer (jamás en silencio).

### Gates
- **tests/e2e-comodidad.mjs (nuevo, 40 checks + 7 rojos vistos)**: presets válidos y
  ALCANZABLES (cada preset calcula presupuesto real en 3 sistemas), fuente única de
  presets, chip cableado dentro de recalc con la fórmula de renderBudget, wizard de
  6 pasos con salida por el embudo, modo pro sin perder proyectos, compresión de foto,
  quota honesta, whitelist de foto, chip refrescado al editar precios, canales ?v=4.8
  sincronizados (regla 18) y mutaciones que matan el gate.
- Batería completa verde: e2e-comodidad · e2e-planobra · e2e-corazon · e2e-backup ·
  e2e-australiano · smoke-seguridad · smoke-ui · smoke-contenido · smoke-funnel.

### Fixes de la auditoría externa (APTO CON CORRECCIONES — corregido todo)
- **[MAYOR] Sink de inyección por el campo foto**: el campo photo vive en localStorage
  y `Auth.importAll` escribe strings arbitrarios desde un backup importado — el thumb
  y el visor ahora pasan por whitelist `data:image/(png|jpe?g|webp);base64,`
  (fotoSegura); cualquier otra cosa no se renderiza. Check permanente + rojo visto.
- **[MENOR] El chip quedaba con el precio viejo** tras editar un precio unitario en
  Presupuesto (el handler llamaba savePrices+renderBudget sin updatePriceChip) —
  una sola fuente para el número. Check permanente + rojo visto.
- **[MENOR] Label del check de SW en e2e-planobra decía v4.7** verificando v4.8 — alineado.
- **[MENOR] DECISIONES contaba otro gate** (29+3) que el real — alineado a 40+7.

### Fixes del E0 en navegador real (recorrido wizard punta a punta)
- **Dialogos.overlay estaba definido pero NO exportado** — el wizard abría y explotaba
  con `Dialogos.overlay is not a function` (los checks estáticos de grep no lo veían).
  Exportado en dialogos.js; el hallazgo quedó como gate permanente.
- **El banner mostraba DATA_VERSION ("v5.0" de esquema)** en vez de la versión de
  release — mismo criterio que ya aplicaba obra.js: al cliente se le muestra
  APP_VERSION (v4.8).
- **El precio del resumen mostraba el proyecto VIGENTE y no lo elegido en el wizard**
  (precioWiz: aplica por el mismo camino del botón final, lee el precio real y
  RESTAURA el proyecto exacto — cancelar o volver atrás no toca nada).

## v4.7.0 — OLA PLAN MAESTRO DE OBRA (25/12/2026)

### El plan completo de obra para TODAS las piletas (pedido del dueño)
- **planobra.js (nuevo módulo)**: la pestaña Obra arma el ciclo completo para los
  11 sistemas (+ protocolo del borde infinito): **compras por oleadas · logística ·
  producción/armado · inicio · desarrollo · final**.
- **Compras por oleadas (4)**: gruesa (antes de mover tierra) · cuerpo/kit principal
  (encargo semana 0) · equipo e hidráulica · terminación y extras. Cada rubro del
  presupuesto real (Engine.computeBudget) cae en su oleada con cantidades, proveedor
  sugerido (ITEM_PROVIDER) y subtotal — **cero números hardcodeados** (regla 18);
  rubro nuevo sin mapear cae en la 4 con aviso visible.
- **Logística por sistema**: entregas coordinadas (grúa, camión, lead times),
  acopio correcto en obra y la alerta que rompe cronogramas si se ignora.
- **Producción y armado por sistema**: qué se fabrica ANTES en fábrica/taller
  (paneles numerados, contenedor reforzado, kit paletizado contado...) y la
  secuencia de armado en obra + la entrega final propia de cada sistema.
- **Inicio (6 pasos) y Final (6 pasos)** con controles CN: contrato/anticipo,
  permisos, indagaciones, replanteo, oleadas 1-2 disparadas → prueba de
  estanqueidad final, química de arranque, capacitación, documentación,
  conformidad firmada, seguimiento a los 30 días.
- **Desarrollo fase a fase**: tabla integradora (fase → oleada que tiene que estar
  EN OBRA → logística del día → control de salida de la fase).
- **Informe imprimible** `plan-maestro-<tipo>.html` autocontenido con pie de marca.
- **Complemento del borde infinito ALCANZABLE**: si el proyecto lleva weir
  (cfg.infinity), el plan suma la logística + producción del borde como sección
  "Complemento — borde infinito" (antes existía como datos que nunca se mostraban
  — hallazgo MAYOR del auditor). El presupuesto de una pileta con weir ahora
  incluye los 3 rubros que faltaban: bomba de rebalse + **estanque compensador**
  (m³, oleada 1) + **rejilla de nivel** (ml, oleada 3).
- **PHASE_DURATIONS.infinity** agregado (el fallback oculto del cronograma ya no
  existe para ningún id de PROTOCOLS).
- **Gate nuevo tests/e2e-planobra.mjs (33 checks + 2 rojos vistos)**: biyecciones
  POOL_TYPES ↔ logística/producción/duraciones, cobertura TOTAL de rubros,
  compras desde presupuesto real en los 11 tipos (suma exacta), **alcanzabilidad
  del complemento del weir** (pileta con infinity trae rubros + sección; pileta
  normal no), wiring index/SW/obra.js y mutaciones que muerden.
- Correcciones de la auditoría externa (APTO CON CORRECCIONES MENORES): EPDM
  natural con solapes PEGADOS (cinta + primario, no soldados), spa sin promesa
  de compra que no lista su tabla, lead de plantas (4-8 semanas) en la oleada 4,
  sombraM2/pinturaChapa con proveedor, % unificado en render e informe, y
  **pieMarca con APP_VERSION** (el pie de informes decía v5.0 de esquema).
  Bono de la revisión: el nombre y teléfono del cliente del proyecto se
  interpolan escapados (vector de inyección preexistente cerrado).
- Versión en todos los canales (regla 18): APP_VERSION 4.7 · IMG_V 4.7 ·
  sw.js CACHE/V 4.7 · index ?v=4.7 con planobra.js cargado antes de obra.js.

## v4.6.0 — OLA TANQUE AUSTRALIANO (25/12/2026)

### Nuevo tipo 11: ⭕ Tanque australiano (pedido del dueño)
- **POOL_TYPES.australiano**: tanque circular de chapa ondulada galvanizada +
  losa H-21 + liner PVC armado 0,8-1,0 mm sobre aislación EPE. costRel 0,65,
  finishes pvc/micro/venecita, turnover 4 h.
- **Forma "Redonda"** nueva en fShape (circle): perímetro π·L + área π/4 con
  L=W=diámetro + warning si L≠W (el círculo se carga igual en los dos campos).
- **AUST_INSTALL — 4 modos de instalación** (select fInstal que cambia el motor):
  `piso` (losa superficial) · `semi` (50% enterrada: excavación media + cuna +
  relleno perimetral) · `enterrada` (completa: excavación total + relleno +
  **drenaje caño perforado + cámpana**) · `elevada` (estructura/torre por m²).
- **Materiales por modo** (computeMaterials): chapa m² (perímetro × altura+0,25 ×1,05)
  → módulos (3,7 m² c/u) + kg; liner y aislación por piso+pared; perfiles 2×perímetro;
  losa interna H-21; excav/relleno/dren según modo; estructura por m² en elevada.
- **Presupuesto**: 8 precios nuevos (chapaAust, linerPVC, aislEPE, perfilAust,
  relleno, drenPerf, sombraM2, pinturaChapa) + ítems por modo.
- **Anti-calor (2 innovaciones nuevas con priceKey por m²)**: `sombra`
  (pérgola/malla sobre el espejo, por floorArea) + `chapaClara` (pintura
  poliuretano claro exterior, por chapaM2) → 11 innovaciones en total.
- **Flotación adaptada**: el aviso ALTO de flotación (tanque liviano vacío +
  napa) aplica al australiano SOLO en semi/enterrada; el peso incluye la chapa kg.
- **Protocolos.australianos** (fase completa con CN): trazado con radio de soga,
  losa nivelada ±5 mm, armado por anillos con bulones, torre calculada 1 m³ = 1 t,
  liner soldado en obra + prueba de vacío + llenado 72 h, relleno SIMULTÁNEO al
  llenado (contra-presión pareja), drenaje accesible, bridas estancas
  skimmer/retornos, ventilación en enterrada, pintura sobre galvanizado con
  imprimación, invernada sin vaciar enterrada (flota).
- **Ilustración SVG propia** (sección circular: chapa zigzag + liner + deck +
  pérgola) + **rama del asistente IA** (los 4 estilos + anti-calor + flotación).
- Docs al día (regla 18): README (11 tipos · 11 innovaciones · 12 sistemas),
  APP_VERSION/IMG_V 4.6, sw.js CACHE/V 4.6, index ?v=4.6.

## v4.5.0 — OLA REGLA 24: estadísticas de uso (18/11/2026)

### Embudo (PROTOCOLO-ESTADISTICAS-DE-USO.md)
- **EMBUDO declarado en CORAZON.md** (5 pasos con umbrales): config (paso_1 ≥90%)
  → resultados (paso_2 ≥60%) → presupuesto (paso_3 ≥50%) → **aha** = primer
  export (≥40%) → pago_start→pago_ok (≥8%).
- **Vocabulario de la casa completo** en el front: `paso_1/2/3` · `vuelta_paso_1/2`
  (rebotes reales del flujo) · `salida_paso_N` (beforeunload + visibilitychange) ·
  `error_js` (capturador global con stack saneado a 200 chars, sin PII) ·
  `pago_start/pago_ok/pago_fail` (el evento viejo `pago` se reemplaza; el `pago_ok`
  nace TAMBIÉN server-side en el webhook firmado, con guard `POSTHOG_KEY`).
- **Eventos sin prefijo y con `app`+`v` como props** — vocabulario idéntico en
  toda la casa; sin key de PostHog los eventos quedan en `window.__medidos`
  (cola local) y NADA sale del navegador (regla 13, lo muerde el gate).

### Botón de auxilio (§7)
- Flotante 🛟 en toda pantalla: abre WhatsApp al soporte con mensaje pre-cargado
  `obracuatica v4.5 · paso_N (<paso>) · algo no anda: ...` (contexto automático:
  app + versión fuente única + paso vigente). **OCULTO sin
  `CONFIG.WHATSAPP_NUMBER`** (número de soporte, separado del comercial; bandeja
  del dueño — PENDIENTES fila 7).

### Gate permanente
- `tests/smoke-funnel.js` (§6 a-e): vocabulario cableado + capturador + cero
  network sin key (VM con fetch espiado + mordida con key sembrada) + embudo
  declarado + auxilio. 25 ok · EXIT 0. SW bump v4.4 → v4.5.

## v4.4.0 — OLA P1 post-pase (17/11/2026)

### Assets (estándar §7)
- **Splash screens iOS** 750/1170/1290/2048 generadas por `tools/gen-splash.js`
  (Node puro: SDF + PNG encoder — arte del agente, certificado visualmente) +
  `apple-touch-startup-image` con media queries en index.
- **Escenas hero animadas por tipo de usuario** en las role-cards (cliente: sol/agua/flotador ·
  pro: plano que se dibuja con cotas y grúa · proveedor: camioneta con ruedas y checklist) —
  CSS puro, apagadas por `prefers-reduced-motion`.
- **Vacío ilustrado** de proyectos guardados: el vacío enseña la salida (CTA al input de nombre).
- **Momento firma**: en Resultados, el corte de la pileta **se llena con el volumen recién
  calculado** (agua que sube + onda + burbujas + cifra en tabular-nums).

### Legal
- `terminos.html` y `privacidad.html` como **páginas servibles** (antes solo `<details>` en
  la tab Planes) + links en la tab y en el footer + cacheadas por el SW.

### Seguridad
- **CSP sin `unsafe-inline` en `script-src`** (meta + `_headers`): 11 handlers inline
  eliminados (3 topbar, 7 templates, 1 onerror) → listeners/delegación global.
- Fix: **"➕ Agregar proveedor local" estaba muerto** (llamaba `Proveedores.add`, no expuesto).
- Fix: **Sentry/Turnstile jamás se inicializaban** (las funciones existían pero nadie las
  llamaba) — auto-arranque en DOMContentLoaded; sin credencial = cero red.
- PostHog **session replay** cableado e inactivo por diseño (flag `posthogReplay`).

### Accesibilidad
- aria-label en botones solo-ícono (A2) · **contraste medido programáticamente** en el
  smoke-ui (A5, 6 pares ≥ 4.5:1) · **media query 375px** + prueba en navegador real.

### Operación
- **Backup rotativo local**: cada backup exportado deja copia cifrada (FIFO 3) restaurable
  sin archivo — `tests/e2e-backup.mjs` 19/19 (export→cifrar→rotar→perder→restaurar,
  fail-closed y no auto-incluido).

### Producto
- `ESPECIFICACION-APP.md`: ficha del competidor hipotético (C1-C10) + plan de foso + vecinas.

## v4.3.0 — TOTE r3 (16/11/2026)
Bump forzado por push paralelo + preferencia.js con fuente única de precio/moneda
(MP_PRECIO_*/MP_MONEDA fail-closed, sin fallback USD).

## v4.2.0 — segunda auditoría de contenido (15/11/2026)
5 fotos de hotel/landmark reemplazadas por renders de viñeta propia; vara elevada en
MANIFIESTO §regla 2; smoke-contenido 66 ok / 0 fail.

## v4.1.0 — pase de madurez + TOTE r1/r2 (15/11/2026)
Pase 34→78/100: smokes creados, 8 diálogos nativos → propios, circuito de cobro regla 21
(PLANS/suscripción/webhook firmado/canje HMAC), og-image, medir.js inactivo por diseño,
N1 red Apicus, TOTP+passkeys client-side. r1: selector .ts-card, Ya-pagué no activa,
marca condicional real. r2: plan explícito desde external_reference (fail-closed).

## ≤ v4.0 — historia previa
Ver DECISIONES.md (pase de madurez 15/11/2026 documenta el estado 34/100 de arranque).
