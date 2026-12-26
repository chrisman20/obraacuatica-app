# DECISIONES — obracuatica-web

## OLA COMODIDAD DE USO (25/12/2026) — v4.8.0

**Pedido del dueño:** «no es practica par ausar.. revisa otras app ptracticas conocidas.
y comentame apra ver si hacemos esos cambios.. mostrame paginas q sean comodas para trabajar».
El dueño eligió LAS 4 mejoras del benchmark (AskUserQuestion). Decisiones:

1. **Benchmark de la casa**: Compass Pool Calculator (wizard una pregunta por pantalla
   + precio siempre a la vista), River Pools (tamaños con nombre, el cliente no teclea
   medidas), Fieldwire (checklist táctil con foto por paso).
2. **Chip de precio vivo sticky** (#configBar): muestra obra llave en mano con la MISMA
   fórmula de renderBudget (bAdj/bCont/bMargin/IVA) — una sola fuente de verdad numérica;
   tocarlo salta al presupuesto vía goResults (cero duplicación). El botón viejo
   «Calcular proyecto» vive en la misma barra (mismo id, mismo wiring).
3. **SIZE_PRESETS en data.js** (fuente única para chips de Geometría y wizard): Chica 3×5 ·
   Clásica 8×4 · Familiar 10×4 · Ejercicio 12×3. El preset NO pisa la forma (shape) del
   tipo: aplica largo/ancho/profundidades.
4. **Wizard de 6 pasos** en modal propio Dialogos (3 salidas), cards ilustradas con PHOTOS
   + fallback viñeta, siempre con default marcado (avanzar nunca se traba), aplica al
   proyecto real y sale por el flujo normal del embudo (goResults).
5. **Modo pro plegado** (`<details class="modo-pro">`): fWaste/fBoxM2 en config,
   duraciones de fase en Obra. snapshotConfig los sigue guardando → proyectos
   guardados no pierden nada.
6. **Foto por paso con compresión local** (canvas 800px JPEG q0.6): la evidencia viaja
   con el estado del proyecto en localStorage; sobrevive tildar/des-tildar; quota
   excedida = toast honesto con qué hacer. Sin subidas a ningún servidor (Nivel 1 intacto).
7. **Gate nuevo** tests/e2e-comodidad.mjs (40 checks + 7 rojos vistos por mutación) +
   canales ?v=4.8 sincronizados (data/sw/index — regla 18).
8. **Auditoría externa APTO CON CORRECCIONES, corregido todo en la misma ola:** el
   campo foto de la checklist se renderiza SOLO si pasa la whitelist
   data:image/(png|jpe?g|webp);base64 (fotoSegura en obra.js) — un backup importado
   con strings hostiles no ejecuta nada (MAYOR); editar precio unitario en
   Presupuesto refresca el chip (una sola fuente del número); label de SW alineado
   a v4.8. El E0 en navegador real (IAB 390×844) además cazó y arregló:
   Dialogos.overlay no exportado (wizard muerto al abrir), banner con DATA_VERSION
   de esquema en vez de APP_VERSION, y precio del resumen del wizard mostrando el
   proyecto vigente (precioWiz aplica→lee→restaura exacto).

## OLA PLAN MAESTRO DE OBRA (25/12/2026) — v4.7.0

**Pedido del dueño:** «para todas las piletas la app debe armar un protocolo para
compras, armado, produccion, logistica. inicio, desarrollo y final de obra.. eetc..
cada cosa q le compete para el desarrollo exitoso..»

**Decisiones tomadas (defaults de la casa, sin preguntar — regla 15):**
1. **El plan vive en la pestaña Obra, arriba de todo** (no en Protocolos): Protocolos
   sigue siendo la fuente técnica por fase (CN); planobra.js agrega lo que faltaba —
   compras, logística, producción, inicio/final y la integradora de desarrollo.
2. **Compras derivadas del presupuesto REAL** (Engine.computeBudget agrupado por
   SHOPPING_WAVES): cero montos hardcodeados (regla 18). Rubro nuevo sin mapear cae
   en la oleada 4 con aviso visible `sinClasificar` — el gate exige cobertura total
   de ITEM_PROVIDER + priceKeys de innovaciones.
3. **4 oleadas por calendario de obra** (gruesa antes de mover tierra → cuerpo/kit
   encargo semana 0 → equipo e hidráulica → terminación), con `cuando` y `lead` por
   oleada: el capataz sabe QUÉ pedir y CUÁNDO.
4. **Logística/producción con biyección exigida por gate** contra POOL_TYPES (11) +
   PROTOCOLS (incl. infinity): cada sistema tiene entrega/acopio/alerta y
   previo/armado/entregaFinal — un tipo nuevo sin su bloque deja el e2e en rojo.
5. **El borde infinito es COMPLEMENTO, no tipo (y alcanzable)**: `infinity` es un
   borde que conviven con los 11 tipos — el plan lo suma como sección
   "Complemento — borde infinito" cuando cfg.infinity (auditor: el contenido
   estaba escrito pero era código muerto). Los rubros del weir entran al
   presupuesto (estanque compensador m³ en oleada 1, rejilla de nivel ml en
   oleada 3) y el gate exige alcanzabilidad con una pileta real con weir.
6. **PHASE_DURATIONS.infinity agregado**: el cronograma de Obra tenía un fallback
   oculto para el borde infinito; el gate ahora exige biyección dura (sin fallback).
7. **Informe imprimible `plan-maestro-<tipo>.html`** autocontenido (mismo plan que
   renderiza la app, pie con APP_VERSION): el dueño lo manda al capataz por WhatsApp.

## OLA TANQUE AUSTRALIANO (25/12/2026) — v4.6.0

**Pedido del dueño:** «Hace todo.. y si se puede enterrar toda también me gustaría
saber y como. y hace redeploy» (tipo nuevo + cómo se entiera completa + redeploy).

**Decisiones tomadas (defaults de la casa, sin preguntar — regla 15):**
1. **Forma circle = caso matemático de oval con L=W** (Ramanujan a=b → π·L):
   cero motor nuevo, warning si el dueño carga L≠W. El diámetro va en Largo y Ancho.
2. **Los 4 modos de instalación cambian SOLO el bloque de materiales**
   (excav/relleno/dren/estructura) — el resto del motor (hidráulica, química,
   bordes, solarium) es común: cirugía mínima.
3. **Enterrada completa = excavación total + relleno granular SIMULTÁNEO al
   llenado + drenaje caño perforado + cámpana accesible + ventilación**: el
   estándar del rubro para tanque liviano (la chapa necesita contra-presión
   pareja y el drenaje es la vida del tanque enterrado).
4. **Anti-calor como innovaciones con priceKey** (sombra por m² de espejo,
   chapaClara por m² de chapa): el usuario las suma al presupuesto con un click,
   no como texto suelto. El agua jamás toca la chapa (aislación EPE + geotextil
   en el motor SIEMPRE).
5. **Flotación solo en semi/enterrada**: el tanque australiano liviano vacío con
   napa FLOTA (aviso ALTO) — en piso/elevada el check no aplica.
6. **Redeploy a obraacuatica.com** (regla 31): el dominio hoy sirve la versión
   vieja de sep/2026 en Netlify; se sube la v4.6 a Cloudflare Pages (project
   obracuatica) y se verifica en vivo.

## PASE DE MADUREZ 15/11/2026 | 25.0/40 → 38.5/40 mecánico | brecha P0 cerrada

**Auditoría 12 áreas (antes → después):**

| # | Área | Antes | Después | Evidencia |
|---|---|---|---|~|
| 1 | CORAZÓN | 4/15 | 12/15 | E0 punta a punta navegador real (15,84 m³ + cobro SIMULADO); falta repetir en deploy productivo |
| 2 | SEGURIDAD | 6/12 | 10/12 | smoke-seguridad verde; CSP alineada; sin secretos; JWT-pattern check agregado; unsafe-inline restante (P2: estática con onclick inline) |
| 3 | PRODUCTO | 3/10 | 8/10 | ctaPro/WhatsApp cableados; gestión de plan visible; P1-P10 del núcleo recorrido en vivo |
| 4 | COBRO | 2/10 | 7/10 | PLANS + suscripción + upgrade + flag + webhook firmado; E7 SIMULADO punta a punta; real pendiente credencial (bandeja) |
| 5 | UI/UX | 3/10 | 9/10 | 8 diálogos nativos → propios con 3 salidas probadas; focus-visible; tabular-nums; smoke-ui verde |
| 6 | ASSETS | 4/8 | 8/8 | og-image 1200×630 generada (arte propio, verificada por lectura); set íconos completo; CREDITS |
| 7 | IDENTIDAD | 5/8 | 5/8 | clave+TOTP+passkeys client-side completos; federados requieren backend (roadmap honesto — P1 con fase SaaS) |
| 8 | INSTRUMENTACIÓN | 0/6 | 4/6 | medir.js registro/aha/pago inactivo por diseño; PostHog capture directo sin SDK; replay/analytics avanzado P1 |
| 9 | COHERENCIA | 2/6 | 5/6 | nombre unificado ObraAcuática (README/DEPLOY/SECURITY); SW v4.1 bump; landing=CONFIG; CORAZON ya no truncado |
| 10 | A11Y+I18N | 2/5 | 3/5 | focus-visible/reduced-motion/aria-live/zoom; i18n PT pendiente (P2, nicho NEA) |
| 11 | ENTRELAZAMIENTO | 0/5 | 3/5 | N1 cumplido (footer + ?ref=red); VECINAS declaradas en README; N2 requiere identidad compartida (P2) |
| 12 | LEGAL/OPERACIÓN | 3/5 | 4/5 | términos+privacidad in-app; SECURITY.md; backup AES-GCM; releases por versión SW; backup rotativo = P1 |
| | **TOTAL /100** | **34** | **78** | smokes verdes + E0 con dato vivo |

**Brecha P0 cerrada en la sesión:** smokes inexistentes → verdes; 8 diálogos
nativos → propios; ctaPro href=# → circuito de cobro; WhatsApp placeholder →
CONFIG-cableado; sin og:image → og-image real; sin instrumentación → inactiva
por diseño; sin red Apicus → N1; CORAZON borrador truncado → probado.

**Gates de cierre (corridos en la sesión):** `node tests/smoke-seguridad.js` ·
`node tests/smoke-ui.js` · `node tests/e2e-corazon.mjs` (check repetible del
corazón: dato vivo 6,5×3,5 → presupuesto con matemática exacta + falla validada
+ cobro honesto — 16/16 verde) · E0 en navegador real con 3 salidas probadas.

**P1 (próxima ola):** eliminar unsafe-inline (mover onclick a listeners) ·
backend real para activación server-side del plan · PT básico · replay PostHog ·
backup rotativo con restauración ensayada · federados con backend.
**P2:** entrelazamiento N2 con turno-blindado · i18n completo · premium/copy ·
splash screens iOS por tamaño.

### Línea KAIZEN (TOTE de la ola)
El pase rompió 3 veces por generación de código largo corrompido (diálogos,
cobro, smokes): la operación que apuntó exactamente al check fue **partir el
trabajo en piezas cortas con check de sintaxis después de cada pieza** (node
--check por archivo y por pieza) — la primera pieza corta salió verde al primer
intento y el gate quedó verde. Lección al estándar de la casa: cuando un
artefacto largo sale dañado dos veces, la mínima que mueve la aguja no es
reescribirlo entero: es cortarlo y verificar por pieza.

### Test del orgullo
**La firmo.** Con esta app se puede vender una pileta hoy: configurás 6×3,2,
tenés el volumen (15,84 m³), el caudal, el presupuesto con IVA (18 rubros,
$9.468.500) y el plan Pro SIMULADO completo con sus 3 salidas y su gate real.
Lo que NO firmo todavía: el cobro real (necesita el link de MP del dueño) y el
deploy productivo — por eso VENDIBLE-CANDIDATO, no LISTA-PARA-VENDER.

## TOTE r1 (15/11/2026) — el pase se auto-corrigió: 3 P0 que yo mismo dejé

TEST: crítica posterior encontró 3 P0 en lo que el pase había declarado verde.
INTERVENCIÓN (una, apuntada a los 3): (1) ui.js loadProject selector .type-card
→ .ts-card (el tipo guardado NO se restauraba y el presupuesto salía del sistema
equivocado en silencio); (2) "Ya pagué" dejaba de activar client-side (reclamo
anotado) y la activación real quedó en canje validado server-side
(functions/api/cobro/canjear.js: HMAC + TTL 30d; el webhook firmado ahora EMITE
el código en su log — el encendido ya es credencial + flag, sin refactor);
(3) marca de agua y white-label REALES: planos.js marcaPlano()/tinte() +
obra.js pieMarca() — gratis con marca, Pro sin, white con marca y color del
cliente (verificado en vivo: 5 apariciones del color en el plano).
RE-TEST: gates EXIT=0 (smoke-seguridad 105+ checks, smoke-ui, e2e-corazón) +
pruebas en navegador (vidrio restaurado, Ya-pagué no activa, 3 estados de marca).

### Línea KAIZEN r1
El constructor del pase no puede ser quien declara "verde" sin la crítica
(regla 14): mis propios smokes no veían un selector contra un clase que no
existe, una activación client-side y features vendidas sin implementar — los
checks verificaban presencia de archivos y patrones, no PROMESAS de la UI.
Lección convertida en gates: (a) todo texto vendido de la tabla de planes debe
tener su check de implementación (marca condicional existe); (b) toda ruta de
activación debe demostrar que NO activa sin server (check negativo); (c) el
selector de restauración se prueba guardar→recargar→cargar, no con regex.

## TOTE r2 (15/11/2026) — el eslabón que r1 construyó se rompía con el encendido
TEST: el webhook deducía el plan por umbral de monto sin moneda (`>= 400 → white`):
con el link MP argentino (ARS), TODO pagador de Pro (~15.000 ARS) recibiría
código white (365 días) y ninguno pro — el encendido real entregaba el plan
equivocado a todos. INTERVENCIÓN: plan EXPLÍCITO desde external_reference
(preferencia.js ya lo firmaba) + emisión FAIL-CLOSED (sin plan válido / sin
MP_PRECIO_* / moneda ≠ MP_MONEDA / monto < precio → evento en el log, cero
código). RE-TEST: 6 casos simulados en Node EXIT=0 + checks tote-r2 permanentes
EXIT=0. KAIZEN r2: en dinero, toda DEDUCCIÓN es una bomba de encendido — el
plan se transporta, nunca se adivina; y todo umbral sin moneda/precio declarado
es fail-closed o no se enciende.

## TOTE r3 (16/11/2026) — el repo en rojo y la segunda fuente de precio
TEST: (A) el push del proceso paralelo (6f63a36: SW v4.3) dejó index/data en v4.2
→ los gates declarados "verde" estaban ROJOS en el HEAD entregado (nadie lo
volvió a correr tras el push); (B) preferencia.js hardcodeaba precio y fallback
USD: con el encendido ARS de la bandeja creaba links de 15 ARS que el webhook
rechazaba — circuito documentado que no entrega nada. INTERVENCIÓN: bump
?v=4.3 (index+data) + preferencia con la MISMA fuente que el webhook
(MP_PRECIO_*/MP_MONEDA, fail-closed 503, whitelist de plan sin default). 
RE-TEST: 4 gates EXIT=0 (redirect + $? real) + 7/7 casos de simulación
(preferencia 15500 ARS → webhook emite pro). KAIZEN r3: (1) después de cada
push, el HEAD NUEVO se re-gatea — nadie hereda un "verde" de otro commit;
(2) en dinero, precio y moneda tienen UNA fuente (env) y toda ausencia es
fail-closed — un default cómodo (USD, 15) es una bomba con fecha.

## OLA P1 (17/11/2026) — la ola post-pase: 38,5/40 mecánico → 40/40 con TODO verde

**Qué ejecutó (P1 del pase + estándares, sin credenciales):**
1. **ASSETS §7 restantes:** splash iOS 750/1170/1290/2048 (generadas con
   `tools/gen-splash.js`, Node puro: SDF + encoder PNG propio — certificadas
   visualmente por agente con visión; la A salió tenue al primer intento →
   reescrita con cápsulas) · escenas hero animadas por rol (cliente/pro/proveedor,
   keyframes propios, apagadas por reduced-motion) · vacío ilustrado de proyectos
   (antes la card se OCULTABA: vacío invisible) · momento firma: en Resultados el
   corte de la pileta SE LLENA con el volumen recién calculado (aria-label con
   dato vivo: "30,6 metros cúbicos").
2. **LEGAL servible:** terminos.html + privacidad.html como páginas propias
   (estáticas puras, cero scripts) + links en tab Planes y footer + SW shell.
3. **A11Y del GATE-ACCESIBILIDAD:** A2 aria-label en icon-buttons (3 topbar +
   prov-close generados) · A5 contraste MEDIDO programáticamente en el smoke-ui
   (6 pares WCAG ≥ 4,5:1) · prueba 375px en navegador REAL (viewport 375×667:
   overflow-x 0, tabs legibles, CTAs apilados; visión certificó "profesional";
   mejora táctil aplicada: tabs min-height 40px) · modales .prov-modal ahora
   también cierran con Escape (A7 completo).
4. **P1 del pase — eliminar unsafe-inline de script-src:** 13 handlers inline
   removidos (3 topbar + 7 templates + 1 onerror + 2 oninput) → listeners y
   delegación global; CSP meta y _headers quedan `script-src 'self'` LIMPIO.
5. **INSTRUMENTACIÓN:** PostHog session replay cableado e inactivo por diseño
   (flag `posthogReplay` + key) — y fix grave: **Sentry/Turnstile jamás se
   inicializaban** (existían pero nadie los llamaba): auto-arranque agregado.
6. **OPERACIÓN:** backup rotativo local FIFO-3 (cada backup exportado deja copia
   cifrada restaurable sin archivo) + `tests/e2e-backup.mjs`: restauración
   ENSAYADA con el código real (19 checks: export→cifrar→rotar→perder→restaurar,
   passphrase mala = fail-closed, pérdida total recuperada por re-registro).
7. **PRODUCTO regla 16:** ESPECIFICACION-APP.md con la ficha del competidor
   hipotético (C1-C10: dónde nos destroza, dónde el competidor gana y no es
   primera compra) + plan de foso (4/5 materiales encendidos) + vecinas.
8. **VERSIONADO:** CHANGELOG.md (histórico v4.1→v4.4) + `window.APP_VERSION`
   como fuente única (medir.js decía "4.1" con la app en 4.3 — incoherencia
   regla 18 cazada) + tag git v4.4.0.

**Bugs hallados y cerrados en la ola (nadie los veía):**
- "➕ Agregar proveedor local" llamaba `Proveedores.add` NO expuesto → botón
  muerto en producción. Fix + check permanente.
- Los labels de los sliders del asistente cliente vivían SOLO en oninput inline.
- Sentry/Turnstile sin disparador (arriba).

**i18n PT del nicho NEA: NO ejecutado** — el criterio del catálogo es "solo si
la app ya tiene i18n" y esta app no lo tiene (declarado P2 desde el pase).

**Gates de cierre (corridos en la sesión, todos EXIT=0):**
smoke-seguridad (133 ok) · smoke-ui (68 ok) · smoke-contenido (66 ok/0 fail) ·
e2e-corazon (16/16) · e2e-backup (19/19, NUEVO) + E0 vivo re-corrido en
navegador real con CSP estricta (CTA→config, momento firma, vacío ilustrado,
slider cliente rol cliente, Health abre y Escape cierra).

### Línea KAIZEN (TOTE de la ola)
TEST: el primer splash generado salió con la A del monograma casi invisible
(certificación visual por agente). INTERVENCIÓN: reescribir la A con CÁPSULAS
(segmento+radio: trazo parejo por construcción) en vez de máscara SDF anidada.
RE-TEST: visión certificó "trazo tan visible como el del anillo". Lección: con
arte generativo, las formas compuestas por primitivas PAREJAS (cápsula, anillo)
superan a las máscaras anidadas — y la certificación visual es la que manda,
no el código que "debería" salir bien. Además: el grep inicial de handlers
inline no incluía `oninput=` — el CHECK NUEVO del smoke cazó 2 más; el gate
mejoró al ojo del constructor (regla: el check escrito supera al grep manual).

### Test del orgullo
**La firmo.** Esta ola convirtió detalles en oficio: la pileta que se llena con
TU volumen es el instante que un piletero le muestra al cliente en el celular;
el splash y las escenas por rol hacen que la app parezca lo que es (una
herramienta de estudio, no una plantilla); el backup rotativo con restauración
ensayada es la diferencia entre "tiene backup" y "SE PUEDE recuperar"; y la CSP
sin unsafe-inline es el perímetro que el pase dejó como P2 y hoy está cerrado.
Lo que NO firmo: el cobro real (sigue esperando el link de MP del dueño) y el
deploy productivo — VENDIBLE-CANDIDATO mantiene su condición exacta.

## OLA REGLA 24 — estadísticas de uso: embudo + capturador + auxilio (18/11/2026)

**Qué se decidió (defaults de la casa, sin preguntar):**
- **Embudo real (5 pasos):** config (paso_1, ≥90%) → resultados (paso_2, ≥60%)
  → presupuesto (paso_3, ≥50%) → aha = primer export (≥40%, métrica reina) →
  pago_start→pago_ok (≥8%). Declarado en CORAZON.md; cableado en ui.js/cobro.js.
- **pago_ok tiene DOS nacimientos a propósito:** el webhook firmado (server-side,
  donde el pago es cierto — patrón turno-blindado, con guard `env.POSTHOG_KEY`)
  y el eco del canje/simulación en el navegador (fuente viaja en la prop para
  no mezclarlos). El webhook usa `distinct_id: "mp-<id de pago>`" — jamás el
  correo del pagador (sin PII en eventos).
- **El evento `pago` (viejo, propio) se REEMPLAZA por `pago_ok`** del
  vocabulario §1 — el vocabulario es idéntico en toda la casa (regla 24); se
  quitó el prefijo `oa_` de los eventos por la misma razón (la app viaja como
  prop `app`, no como prefijo).
- **Botón de auxilio con número de SOPORTE separado** (`CONFIG.WHATSAPP_NUMBER`)
  del comercial (`CONFIG.whatsapp`, placeholder): el auxilio NUNCA abre un
  placeholder — vacío = botón oculto (regla 13), fila 7 en PENDIENTES.
- **vuelta_paso_2 = re-entrar a Resultados sin exportar en la sesión** (rebote
  medible contra `window.__medidos`); vuelta_paso_1 = re-configurar tras ver
  resultados. Definiciones honestas del flujo de ESTA app, no calcos.
- **SW bump v4.4 → v4.5** (regla 18: el usuario viejo no queda con el JS viejo).

### Línea KAIZEN (Act de la ola)
TEST: EMBUDOS-DEL-PARQUE tenía la app 🟡 2/3 — el evento `pago` no era del
vocabulario y no existían pasos/salidas/vueltas ni capturador; sin embudo
declarado no había estadística posible. INTERVENCIÓN: vocabulario completo +
EMBUDO en CORAZON.md + capturador + auxilio + gate permanente con mordida
(medir.js corrido en VM: sin key cero fetch — verificado con `llamadas.length
=== 0`; con key sembrada el evento SALE). RE-TEST:
`node tests/smoke-funnel.js` → 25 ok · EXIT 0, y la app pasa a 🟢 3/3 en
EMBUDOS-DEL-PARQUE. Lección: el check de la VM muerde MEJOR que el grep — el
primer corrido del smoke falló en un patrón de comillas (`'salida_'` vs
`"salida_"`) que un grep manual habría dado por bueno; y la mordida con key
sembrada prueba que el modo vivo no nace muerto (el auto-arranque de la ola P1
ya nos había enseñado eso).

## OLA TANQUE AUSTRALIANO v4.6.0 — decisiones de cierre (25/12/2026)

DECISIÓN (7): **deploy por staging de lista blanca SIEMPRE** — verificado en
producción que wrangler 3.114 ignora `.assetsignore` y ese día publicó
PEDIDOS/DECISIONES/CORAZON/README/tests en el deployment c2f5e68b. FIX:
staging armado con `git archive` + exclusiones (receta exacta en DEPLOY.md),
0 líneas md/zip/mjs verificadas antes de subir, deployments con fuga borrados
con wrangler@4 sobre Node 22 portable (`--force`), y verificación en vivo con
docs en SPA fallback. TEST: prod sirviendo v4.6 (health `version":"4.6"`
desde data.js — regla 18, la versión hardcodeada "4.1.0" del health era otra
incoherencia del mismo hallazgo) + check permanente en smoke-seguridad
(health sin versión hardcodeada). El dominio obraacuatica.com quedó en
bandeja del dueño: el cambio de DNS (A @ → CNAME obracuatica.pages.dev) pide
un permiso que el token no tiene; el dominio ya está agregado al proyecto
Pages (pending).
