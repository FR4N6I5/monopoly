// Capa de red: guarda el estado de cada sala y avisa de los cambios.
// - Con SUPABASE_URL y SUPABASE_KEY en config.js → online de verdad (tabla `salas` + tiempo real).
// - Sin configurar → modo prueba: misma máquina, pestañas distintas (localStorage).
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";

// ?prueba=1 fuerza el modo prueba aunque haya Supabase (para probar en local con dados trucados)
const forzarPrueba = new URLSearchParams(location.search).get("prueba") === "1";
export const online = !!(SUPABASE_URL && SUPABASE_KEY) && !forzarPrueba;

function local() {
  const k = (code) => "monopoly-sala:" + code;
  const leer = (code) => { try { return JSON.parse(localStorage.getItem(k(code))); } catch (e) { return null; } };
  return {
    async crear(code, state) { if (leer(code)) return false; localStorage.setItem(k(code), JSON.stringify({ state, version: 1 })); return true; },
    async cargar(code) { return leer(code); },
    async guardar(code, version, state) {
      const r = leer(code); if (!r || r.version !== version) return null;
      localStorage.setItem(k(code), JSON.stringify({ state, version: version + 1 })); return version + 1;
    },
    escuchar(code, cb) {
      const f = (e) => { if (e.key === k(code) && e.newValue) { const r = JSON.parse(e.newValue); cb(r.state, r.version); } };
      addEventListener("storage", f); return () => removeEventListener("storage", f);
    },
  };
}

async function supa() {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm");
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  return {
    async crear(code, state) {
      const { data, error } = await sb.rpc("crear_sala", { p_code: code, p_state: state });
      if (error) throw error; return data === true;
    },
    async cargar(code) {
      const { data, error } = await sb.from("salas").select("state,version").eq("code", code).maybeSingle();
      if (error) throw error; return data;
    },
    async guardar(code, version, state) {
      const { data, error } = await sb.rpc("guardar_sala", { p_code: code, p_version: version, p_state: state });
      if (error) throw error; return data;   // versión nueva, o null si alguien guardó antes
    },
    escuchar(code, cb) {
      const ch = sb.channel("sala-" + code)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "salas", filter: "code=eq." + code }, (p) => cb(p.new.state, p.new.version))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
  };
}

export const red = online ? await supa() : local();
