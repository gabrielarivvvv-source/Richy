import { useState } from "react";
import { Moneda } from "../Moneda";
import { money } from "../store";
import { C } from "../study/LessonPlayer";

const TYPES = [
  { name: "Cuenta de ahorro", risk: "Muy bajo", color: "#10b981", desc: "Tu dinero disponible cuando quieras. Rinde poco, a veces menos que la inflación." },
  { name: "Depósito a plazo", risk: "Bajo", color: "#10b981", desc: "Dejas el dinero fijo un tiempo (3, 6 o 12 meses) a cambio de un interés mayor." },
  { name: "Bonos o letras del gobierno", risk: "Bajo", color: "#22c55e", desc: "Le prestas al gobierno de tu país por un plazo. Su seguridad depende de cada país." },
  { name: "Fondos de inversión", risk: "Medio", color: "#f59e0b", desc: "Juntas tu dinero con el de otras personas y un administrador lo invierte en varias cosas." },
  { name: "Acciones", risk: "Alto", color: "#f97316", desc: "Compras una parte de una empresa. Puede subir mucho o bajar mucho." },
];

/** Invertir en versión educativa: simulador y tipos de instrumentos, sin recomendar productos. */
export function InvertirTab({ sym }: { sym: string }) {
  const [start, setStart] = useState(1000);
  const [monthly, setMonthly] = useState(200);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(5);
  const months = years * 12, r = rate / 100 / 12;
  const fv = r === 0 ? start + monthly * months : start * Math.pow(1 + r, months) + monthly * ((Math.pow(1 + r, months) - 1) / r);
  const put = start + monthly * months;
  const gain = fv - put;
  const pct = Math.max(0, Math.min(100, (put / Math.max(fv, 1)) * 100));

  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number, step: number, fmt: (n: number) => string) => (
    <label style={{ display: "block", marginTop: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
        <span style={{ color: C.soft }}>{label}</span><span style={{ fontWeight: 800 }}>{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => set(Number(e.target.value))} aria-label={label}
        style={{ width: "100%", marginTop: 6, accentColor: C.violet }} />
    </label>
  );

  return (
    <div style={{ color: C.text, fontFamily: "Manrope, sans-serif", paddingTop: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Aprende a invertir</h2>
          <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5, color: C.soft }}>Prueba cómo crece tu dinero con el tiempo, sin arriesgar nada.</p>
        </div>
        <Moneda size={60} mood="pensando" />
      </div>

      <div style={{ marginTop: 14, padding: 18, borderRadius: 18, background: C.card }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>Simulador de interés compuesto</p>
        {slider("Monto inicial", start, setStart, 0, 50000, 500, n => money(n, sym))}
        {slider("Aporte cada mes", monthly, setMonthly, 0, 5000, 50, n => money(n, sym))}
        {slider("Rendimiento anual", rate, setRate, 0, 15, 0.5, n => `${n}%`)}
        {slider("Años", years, setYears, 1, 30, 1, n => `${n} ${n === 1 ? "año" : "años"}`)}
        <div style={{ marginTop: 18, padding: 14, borderRadius: 14, background: C.bg }}>
          <p style={{ margin: 0, fontSize: 12, color: C.mute }}>Al final tendrías</p>
          <p style={{ margin: "2px 0 0", fontSize: 28, fontWeight: 800, color: C.gold }}>{money(Math.round(fv), sym)}</p>
          <div style={{ marginTop: 10, height: 12, borderRadius: 6, background: "#10b981", overflow: "hidden" }} role="img" aria-label="Parte aportada y parte ganada">
            <div style={{ width: `${pct}%`, height: 12, background: C.violet }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12 }}>
            <span style={{ color: "#C4B5FD" }}>Tú pusiste {money(Math.round(put), sym)}</span>
            <span style={{ color: "#86EFAC" }}>Interés ganado {money(Math.round(gain), sym)}</span>
          </div>
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 12, lineHeight: 1.45, color: C.mute }}>Es una simulación con rendimiento fijo. En la vida real los rendimientos cambian y algunas inversiones pueden perder valor.</p>
      </div>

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
    </div>
  );
}
