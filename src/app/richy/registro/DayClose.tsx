import { useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import { addMovement, frequentExpenses, loadMovements, money, todayKey } from "../store";
import { C, PrimaryButton } from "../study/LessonPlayer";
import { Overlay } from "./QuickLog";

const DEFAULTS = [{ amount: 5, category: "Transporte" }, { amount: 15, category: "Café" }, { amount: 45, category: "Almuerzo" }, { amount: 20, category: "Súper" }];
const DAYS = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];

/** Cierre del día: anotar lo de hoy en segundos, o marcar que no hubo gastos. Ambas cosas cuentan para la racha. */
export function DayClose({ sym, onClose, onClosed, onOpenLog, onOpenYesterday }: {
  sym: string; onClose: () => void; onClosed: () => void; onOpenLog: () => void; onOpenYesterday: () => void;
}) {
  const list = useMemo(() => loadMovements(), []);
  const today = list.filter(m => m.date === todayKey() && m.type === "gasto");
  const learned = frequentExpenses(list);
  const chips = (learned.length >= 2 ? learned : DEFAULTS).slice(0, 4);
  const [on, setOn] = useState<Record<string, boolean>>({});
  const key = (c: { amount: number; category: string }) => `${c.category}|${c.amount}`;
  const picked = chips.filter(c => on[key(c)]);
  const total = today.reduce((s, m) => s + m.amount, 0) + picked.reduce((s, c) => s + c.amount, 0);

  function finish() {
    picked.forEach(c => addMovement({ type: "gasto", amount: c.amount, category: c.category, date: todayKey() }));
    onClosed();
  }

  return (
    <Overlay>
      <div style={{ padding: "22px 20px 24px", display: "flex", flexDirection: "column", minHeight: "100%", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: C.lilac }}>CIERRE DEL DÍA · {DAYS[new Date().getDay()]}</p>
          <button onClick={onClose} aria-label="Cerrar" style={{ width: 44, height: 44, background: "none", border: "none", cursor: "pointer" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.mute} strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, flex: 1 }}>¿Gastaste algo hoy?</h1>
          <Moneda size={56} mood="pensando" />
        </div>

        {today.length > 0 && (
          <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 14, background: C.card }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 800, color: "#86EFAC" }}>YA ANOTADO HOY</p>
            {today.map(m => (
              <p key={m.id} style={{ margin: "6px 0 0", fontSize: 14, fontWeight: 700 }}>{m.category} · {money(m.amount, sym)}{m.recurringTag ? <span style={{ fontWeight: 500, color: "#86EFAC" }}> · se anotó solo</span> : null}</p>
            ))}
          </div>
        )}

        <p style={{ margin: "18px 0 8px", fontSize: 13, fontWeight: 700, color: C.mute }}>Toca lo que gastaste hoy</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {chips.map(c => {
            const sel = !!on[key(c)];
            return (
              <button key={key(c)} onClick={() => setOn(o => ({ ...o, [key(c)]: !sel }))} aria-pressed={sel}
                style={{ padding: 14, borderRadius: 14, textAlign: "left", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "Manrope, sans-serif", background: sel ? "rgba(124,58,237,0.22)" : C.card, border: `2px solid ${sel ? C.lilac : C.line}`, color: sel ? "#fff" : C.soft }}>
                {c.category} · {money(c.amount, sym)}
              </button>
            );
          })}
        </div>
        <button onClick={onOpenLog} style={{ marginTop: 10, padding: 12, borderRadius: 14, border: `1.5px dashed ${C.line2}`, background: "transparent", color: "#C4B5FD", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>+ Otro gasto</button>
        <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 14, fontWeight: 800 }}>Total de hoy: {money(total, sym)}</p>

        <div style={{ flex: 1, minHeight: 20 }} />
        <div style={{ padding: "12px 14px", borderRadius: 14, background: "rgba(251,146,60,0.1)", display: "flex", gap: 10, alignItems: "center" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /></svg>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.4, color: "#FED7AA" }}>
            ¿Se te pasó ayer?{" "}
            <button onClick={onOpenYesterday} style={{ background: "none", border: "none", padding: 0, color: "#FED7AA", fontWeight: 800, textDecoration: "underline", cursor: "pointer", fontFamily: "Manrope, sans-serif", fontSize: 13 }}>Anótalo ahora</button>
          </p>
        </div>
        <div style={{ marginTop: 14 }}>
          <PrimaryButton onClick={finish} disabled={picked.length === 0 && today.length === 0}>GUARDAR Y CERRAR EL DÍA</PrimaryButton>
        </div>
        {today.length === 0 && picked.length === 0 && <button onClick={onClosed} style={{ marginTop: 12, padding: 14, borderRadius: 16, border: `2px solid ${C.line2}`, background: "transparent", color: "#C4B5FD", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>Hoy no gasté nada</button>}
      </div>
    </Overlay>
  );
}
