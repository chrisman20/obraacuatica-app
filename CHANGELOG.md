# CHANGELOG — ObraAcuática

Formato: versiones del release (SW/`?v=`) con su ola. La fuente única de la versión
es `data.js` → `window.APP_VERSION` + `sw.js` CACHE + `?v=` de index (regla 18).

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
