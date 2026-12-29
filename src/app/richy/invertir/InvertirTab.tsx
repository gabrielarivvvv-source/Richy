import { useState } from "react";
import { Moneda } from "../Moneda";
import { money } from "../store";
import { C } from "../study/LessonPlayer";
import { PaperTrading } from "./PaperTrading";

const TYPES = [
  { name: "Cuenta de ahorro", risk: "Muy bajo", color: "#10b981", desc: "Tu dinero disponible cuando quieras. Rinde poco, a veces menos que la inflación." },
  { name: "Depósito a plazo", risk: "Bajo", color: "#10b981", desc: "Dejas el dinero fijo un tiempo (3, 6 o 12 meses) a cambio de un interés mayor." },
  { name: "Bonos o letras del gobierno", risk: "Bajo", color: "#22c55e", desc: "Le prestas al gobierno de tu país por un plazo. Su seguridad depende de cada país." },
  { name: "Fondos de inversión", risk: "Medio", color: "#f59e0b", desc: "Juntas tu dinero con el de otras personas y un administrador lo invierte en varias cosas." },
  { name: "Acciones", risk: "Alto", color: "#f97316", desc: "Compras una parte de una empresa. Puede subir mucho o bajar mucho." },
];

const OPTIONS = [
  { name: "Guardarlo en casa", rate: 0, risk: "Sin rendimiento", color: "#9C8AB8", note: "Con la inflación, pierde poder de compra." },
  { name: "Cuenta de ahorro", rate: 3, risk: "Riesgo muy bajo", color: "#10b981", note: "Disponible cuando quieras." },
  { name: "Depósito a plazo", rate: 6, risk: "Riesgo bajo", color: "#22c55e", note: "Lo dejas fijo un tiempo." },
  { name: "Fondo de inversión", rate: 9, risk: "Riesgo medio", color: "#f59e0b", note: "Puede subir o bajar; el resultado no está garantizado." },
];

function futureValue(start: number, monthly: number, ratePct: number, years: number) {
  const n = years * 12, r = ratePct / 100 / 12;
  return r === 0 ? start + monthly * n : start * Math.pow(1 + r, n) + monthly * ((Math.pow(1 + r, n) - 1) / r);
}

/** Invertir en versión educativa: el usuario pone sus números y compara opciones; Richy no recomienda productos. */
export function InvertirTab({ sym }: { sym: string }) {
  const [start, setStart] = useState("");
  const [monthly, setMonthly] = useState("");
  const [years, setYears] = useState("");
  const [shown, setShown] = useState(false);
  const [tab, setTab] = useState<"bolsa" | "simulador" | "aprende">("bolsa");
  const num = (v: string) => Number(v.replace(/[^0-9.]/g, "")) || 0;
  const y = Math.min(50, num(years));
  const ready = (num(start) > 0 || num(monthly) > 0) && y > 0;
  const put = num(start) + num(monthly) * y * 12;
  const results = OPTIONS.map(o => ({ ...o, fv: futureValue(num(start), num(monthly), o.rate, y) }));
  const best = Math.max(...results.map(r => r.fv), 1);

  const field = (label: string, value: string, set: (v: string) => void, prefix: string, placeholder: string) => (
    <label style={{ display: "block", marginTop: 12 }}>
      <span style={{ fontSize: 13, color: C.soft }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "10px 12px", borderRadius: 12, background: C.bg, border: `1.5px solid ${C.line2}` }}>
        {prefix && <span style={{ color: C.mute, fontWeight: 800 }}>{prefix}</span>}
        <input inputMode="decimal" value={value} placeholder={placeholder} onChange={e => { set(e.target.value.replace(/[^0-9.]/g, "")); setShown(false); }}
          style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 17, fontWeight: 800, fontFamily: "Manrope, sans-serif" }} />
      </div>
    </label>
  );

  return (
    <div style={{ color: C.text, fontFamily: "Manrope, sans-serif", paddingTop: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Aprende a invertir</h2>
          <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5, color: C.soft }}>Practica con dinero ficticio y compara opciones, sin arriesgar nada.</p>
        </div>
        <Moneda size={60} mood="pensando" />
      </div>

      <div role="tablist" style={{ display: "flex", gap: 4, padding: 4, background: C.card, borderRadius: 14, marginTop: 14 }}>
        {([["bolsa", "Bolsa"], ["simulador", "Simulador"], ["aprende", "Tipos"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "Manrope, sans-serif", fontSize: 13, fontWeight: 800, background: tab === id ? C.violet : "transparent", color: tab === id ? "#fff" : C.soft }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "bolsa" && <PaperTrading sym={sym} />}
      {tab === "simulador" && (

      <div style={{ marginTop: 14, padding: 18, borderRadius: 18, background: C.card }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>Simulador: compara tus opciones</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, lineHeight: 1.45, color: C.soft }}>Pon tus propios números y mira qué pasaría con tu dinero en cada opción.</p>
        {field("¿Cuánto tienes para empezar?", start, setStart, sym, "0")}
        {field("¿Cuánto podrías ahorrar cada mes?", monthly, setMonthly, sym, "0")}
        {field("¿Por cuántos años?", years, setYears, "", "Ej. 5")}
        <button onClick={() => setShown(true)} disabled={!ready}
          style={{ width: "100%", marginTop: 16, padding: 14, borderRadius: 14, border: "none", background: ready ? C.violet : C.card2, color: ready ? "#fff" : "#6B5F85", fontWeight: 800, fontSize: 15, cursor: ready ? "pointer" : "default", fontFamily: "Manrope, sans-serif" }}>
          VER MIS OPCIONES
        </button>
        {shown && ready && (
          <div style={{ marginTop: 16 }}>
            <p style={{ margin: "0 0 4px", fontSize: 13, color: C.soft }}>En {y} {y === 1 ? "año" : "años"} habrás puesto <b style={{ color: C.text }}>{money(Math.round(put), sym)}</b>. Así terminaría en cada opción:</p>
            {results.map(r => (
              <div key={r.name} style={{ marginTop: 10, padding: 14, borderRadius: 14, background: C.bg }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{r.name}</span>
                  <span style={{ fontSize: 15, fontWeight: 800, color: r.color }}>{money(Math.round(r.fv), sym)}</span>
                </div>
                <div style={{ marginTop: 8, height: 8, borderRadius: 4, background: C.line }}>
                  <div style={{ width: `${(r.fv / best) * 100}%`, height: 8, borderRadius: 4, background: r.color }} />
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 12, color: C.mute }}>{r.risk} · ejemplo con {r.rate}% al año · {r.note}</p>
              </div>
            ))}
            <p style={{ margin: "12px 0 0", fontSize: 12, lineHeight: 1.45, color: C.mute }}>Los porcentajes son ejemplos para comparar, no ofertas reales. Las tasas cambian según el país, el banco y el momento. Antes de decidir, compara opciones reales y su riesgo.</p>
          </div>
        )}
      </div>

      )}
      {tab === "aprende" && (<>
      <p style={{ margin: "20px 0 4px", fontSize: 15, fontWeight: 800 }}>Tipos de inversión, de menor a mayor riesgo</p>
      <p style={{ margin: "0 0 6px", fontSize: 13, color: C.soft }}>Los nombres y las opciones cambian en cada país.</p>
      {TYPES.map(t => (
        <div key={t.name} style={{ marginTop: 10, padding: 16, borderRadius: 16, background: C.card }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t.name}</p>
            <span style={{ fontSize: 11, fontWeight: 800, padding: "4px 8px", borderRadius: 999, color: t.color, background: "rgba(255,255,255,0.05)" }}>Riesgo {t.risk.toLowerCase()}</span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.45, color: C.soft }}>{t.desc}</p>
        </div>
      ))}

      <div style={{ marginTop: 14, padding: "14px 16px", borderRadius: 16, background: "rgba(232,182,76,0.1)", fontSize: 13, lineHeight: 1.5, color: "#FDE9B8" }}>
        <b>Antes de invertir:</b> paga tus deudas con interés alto y arma un fondo de emergencia. Richy es una herramienta educativa: no recomienda productos ni reemplaza a un asesor financiero.
      </div>
      </>)}
    </div>
  );
}
