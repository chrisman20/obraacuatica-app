# Cómo subir ObraAcuática a tu dominio

La app es **100% estática en el navegador** (HTML + JS + CSS + fotos, sin build) con un backend mínimo OPCIONAL en `functions/` (solo cobro y health — sin datos de usuarios). Se sube entera tal cual está la carpeta. Con HTTPS el dominio desbloquea además las PWA (instalable en el celular) y las passkeys biométricas.

## Opción A — Cloudflare Pages (recomendada; ya usás Cloudflare para apicuspartner.com)

1. Entrá a https://dash.cloudflare.com → Workers & Pages → Create application → Pages → **Upload assets** (direct upload, sin git).
2. Arrastrá TODO el contenido de esta carpeta (index.html, los .js, styles.css, img/, manifest, sw.js, icon.svg…).
3. Deploy. Te da una URL `obracuatica-xxx.pages.dev` que YA funciona.
4. En tu dominio: Custom domains → Add → `pileta.tudominio.com` → listo (HTTPS automático).

Por consola (wrangler), siempre con **staging por lista blanca** (⚠️ verificado 25/12/2026: wrangler 3.114 **NO respeta** `.assetsignore` en `pages deploy .` — ese día publicó PEDIDOS/DECISIONES/tests por error; el staging es la única garantía):

```bash
rm -rf /d/Tmp/obracuatica-deploy && mkdir -p /d/Tmp/obracuatica-deploy
git archive HEAD --format=tar -- . ':(exclude)*.md' ':(exclude)tests' ':(exclude)tools' \
  ':(exclude)*.zip' ':(exclude)_deploys*' ':(exclude).gitignore' ':(exclude).assetsignore' \
  | tar -x -C /d/Tmp/obracuatica-deploy
find /d/Tmp/obracuatica-deploy -type f | grep -Ei '\.(md|zip|mjs)$'   # debe imprimir CERO líneas
cd /d/Tmp/obracuatica-deploy && npx wrangler@3 pages deploy . --project-name obracuatica --branch main
```

(la carpeta `functions/` viaja con el staging y se detecta sola: publica /api/health y el webhook de cobro — sin secrets de MP responden 503 SIMULADO_INACTIVO, proveedor inactivo por diseño)

**Higiene post-deploy (regla 31):** los deployments viejos que quedaron con docs internos se borran con wrangler@4 (el @3 no tiene `deployment delete`; requiere Node 22 — hay portable en `D:/Instaladores/node-v22.20.0-win-x64-portable/node-v22.20.0-win-x64`):

```bash
npx wrangler@4 pages deployment list --project-name obracuatica
npx wrangler@4 pages deployment delete <id> --project-name obracuatica --force
```

**Verificación en vivo después de subir:** HTML con `?v=4.6` (16 refs) · `/api/health` con `"version":"4.6"` (sale de data.js) · `PEDIDOS.md` y `tests/` responden el fallback SPA (index.html, NO el documento) · assets clave 200. El borde puede servir la publicación anterior los primeros minutos (re-curl con cache-buster).

## Opción B — Netlify
1. https://app.netlify.com/drop → arrastrá la carpeta → URL live en 10 segundos.
2. Domain settings → Add custom domain.

## Opción C — GitHub Pages
1. Repo nuevo → subí los archivos → Settings → Pages → Branch: main → save.
2. URL: `usuario.github.io/obracuatica` (se puede apuntar subdominio propio).

## Checklist post-deploy
- [ ] Abrí el sitio en el CELULAR → menú del navegador → "Instalar aplicación" (PWA ✓)
- [ ] Cargá tu cuenta de dueño (🔐 Cuenta → Registrarse — el primero es dueño) con "recordarme" activado
- [ ] Probá una passkey (Face ID / huella) — en HTTPS funciona plena
- [ ] Botón derecho en una foto → verificar que cargan (carpeta `img/` subida)
- [ ] Andando, desactivá indexación si es uso interno (`<meta name="robots" content="noindex">` en index.html) o dejala indexada para captar clientes

## Cómo comercializarla (modelo sugerido)
- **Demo pública:** la app entera funciona gratis en el dominio → los interesados ven el producto completo.
- **Lo que no se ve sin cuenta:** las fórmulas de fábrica ya están blindadas al dueño.
- **Versión SaaS multiusuario (fase 2):** cuentas en servidor + login social real (Google/Apple/Telegram OAuth), proyectos guardados en la nube, panel de licencias por cliente. Ese paso requiere backend (p. ej. Cloudflare Workers + D1, barato) — es la evolución natural cuando el dominio esté vendiendo.

## Notas
- Cada navegador guarda SU sesión/precios localmente (localStorage): es una app por dispositivo. El backup total (🔓 Cuenta → panel del dueño) exporta TODO para pasar de máquina.
- `CREDITS-FOTOS.md`: licencias CC BY de las fotos — mantener el crédito al publicar, o reemplazar por fotos propias.
