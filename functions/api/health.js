// /api/health — health endpoint (PROTOCOLO-MONITOREO): versión, uptime, contadores.
// Cero datos sensibles. Sin dependencias.
// La versión se lee de data.js (fuente única de APP_VERSION — regla 18: jamás hardcodeada acá).
export const onRequestGet = async (ctx) => {
  let version = "desconocida";
  try {
    const asset = await ctx.env.ASSETS.fetch(new URL("/data.js", ctx.request.url));
    const m = (await asset.text()).match(/APP_VERSION = "([^"]+)"/);
    if (m) version = m[1];
  } catch (e) { /* sin binding ASSETS la versión queda "desconocida"; el health sigue 200 */ }
  const data = {
    ok: true,
    app: "obracuatica-web",
    version,
    tiempo: new Date().toISOString(),
    memoria: "n/a (estático)",
    notas: "app estática + funciones de cobro; sin datos de usuarios en server"
  };
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
};
