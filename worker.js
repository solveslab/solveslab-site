// Saves sign-ups from /program/ and /class/. Everything else is served as static files.
const F = { kind: 10, lang: 2, name: 90, email: 120, role: 90, company: 120, group: 40, time: 60, pay: 60, what: 1500 };
const reply = (s, o) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/api/join") return url.pathname.startsWith("/api/") ? reply(404, { ok: false }) : env.ASSETS.fetch(req);
    if (req.method !== "POST") return reply(405, { ok: false });
    if (req.headers.get("origin") !== url.origin) return reply(403, { ok: false });
    let d;
    try { const t = await req.text(); if (t.length > 6000) return reply(413, { ok: false }); d = JSON.parse(t); } catch { return reply(400, { ok: false }); }
    if (!d || typeof d !== "object") return reply(400, { ok: false });
    if (d.site) return reply(200, { ok: true });
    const v = {};
    for (const k in F) v[k] = String(d[k] ?? "").replace(k === "what" ? /[^\S\n]+/g : /\s+/g, " ").trim().slice(0, F[k]);
    if (!v.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || d.ok !== true) return reply(400, { ok: false });
    const es = v.lang === "es", c = v.kind === "class", K = es
      ? ["Solicitud", "Nombre", "Puesto", "Empresa", "Correo", "Idioma", "Horario", "Precio", "Problema"]
      : ["Request", "Name", "Role", "Company", "Email", "Place and language", "Preferred dates", "Price answer", "What is happening"];
    const V = [es ? "Programa de solución de problemas" : "Problem solving program", v.name, v.role, v.company, v.email, v.group, v.time, c ? (es ? "Clase gratuita primero" : "Free class first") : v.pay, v.what];
    const text = "SOLVES LAB CASE\n\n" + K.map((k, i) => V[i] ? k + ": " + V[i] : "").filter(Boolean).join("\n");
    const mail = v.email.toLowerCase().replace(/[^a-z0-9@._+-]/g, "");
    try { await env.LIST.put(`${c ? "class" : "program"} ${new Date().toISOString().slice(0, 10)} ${mail}`, text, { expirationTtl: 31536000 }); }
    catch { return reply(500, { ok: false }); }
    return reply(200, { ok: true });
  }
};
