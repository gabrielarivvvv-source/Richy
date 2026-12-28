import { useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import { CATEGORIES, addMovement, addRecurring, frequentExpenses, insightFor, loadMovements, loadRecurring, money, removeRecurring, suggestedCategory, todayKey } from "../store";
import { C, PrimaryButton } from "../study/LessonPlayer";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];
const DEFAULT_FREQUENT = [{ amount: 5, category: "Transporte" }, { amount: 15, category: "Café" }, { amount: 45, category: "Almuerzo" }];

/** Registro rápido: monto con teclado, frecuentes en un toque y categoría sugerida por la hora. */
export function QuickLog({ sym, onClose, onSaved, yesterday = false }: { sym: string; onClose: () => void; onSaved: () => void; yesterday?: boolean }) {
  const list = useMemo(() => loadMovements(), []);
  const learned = frequentExpenses(list);
  const frequent = learned.length ? learned : DEFAULT_FREQUENT;
  const [type, setType] = useState<"gasto" | "ingreso">("gasto");
  const [amount, setAmount] = useState("0");
  const [cat, setCat] = useState(suggestedCategory());
  const [saved, setSaved] = useState<{ text: string; now: number; before: number; amount: number; category: string; monthly: boolean } | null>(null);
  const [monthly, setMonthly] = useState(false);
  const [showFixed, setShowFixed] = useState(false);
  const [fixed, setFixed] = useState(() => loadRecurring());

  function press(k: string) {
    if (k === "del") return setAmount(a => (a.length > 1 ? a.slice(0, -1) : "0"));
    if (k === "." && amount.includes(".")) return;
    setAmount(a => (a === "0" && k !== "." ? k : (a + k).slice(0, 9)));
  }
  function save(a = Number(amount), c = type === "ingreso" ? "Ingreso" : cat) {
    if (!(a > 0)) return;
    const date = yesterday ? todayKey(new Date(Date.now() - 86400000)) : todayKey();
    const isMonthly = monthly && type === "gasto" && !yesterday;
    if (isMonthly) {
      const rec = addRecurring({ amount: a, category: c, day: new Date().getDate() });
      addMovement({ type, amount: a, category: c, date, recurringTag: `${rec.id}@${date.slice(0, 7)}` });
    } else {
      addMovement({ type, amount: a, category: c, date });
    }
    onSaved();
    const all = loadMovements();
    const ins = type === "gasto" ? insightFor(all, c, sym) : { text: `Ingreso anotado. Úsalo en tu presupuesto: decide hoy qué parte va al ahorro.`, now: 0, before: 0 };
    setSaved({ ...ins, amount: a, category: c, monthly: isMonthly });
  }

  if (saved) {
    const max = Math.max(saved.now, saved.before, 1);
    return (
      <Overlay>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 20px 24px", minHeight: "100%", boxSizing: "border-box" }}>
          <Moneda size={130} mood="feliz" />
          <h1 style={{ margin: "16px 0 0", fontSize: 26, fontWeight: 800 }}>¡Anotado!</h1>
          <p style={{ margin: "6px 0 0", fontSize: 15, color: C.soft }}>{saved.category} · {money(saved.amount, sym)}{yesterday ? " · ayer" : ""}</p>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <span style={{ padding: "8px 14px", borderRadius: 999, background: "rgba(232,182,76,0.14)", color: C.gold, fontWeight: 800, fontSize: 13 }}>+5 XP</span>
            <span style={{ padding: "8px 14px", borderRadius: 999, background: "rgba(251,146,60,0.14)", color: "#FB923C", fontWeight: 800, fontSize: 13 }}>Tu racha sigue</span>
          </div>
          <div style={{ width: "100%", boxSizing: "border-box", marginTop: 24, padding: 16, borderRadius: 18, background: C.card }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", color: C.lilac }}>TU DATO DE HOY</p>
            <p style={{ margin: "8px 0 0", fontSize: 17, lineHeight: 1.4, fontWeight: 800 }}>{saved.text}</p>
            {saved.before > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
                <Bar label="Semana pasada" value={saved.before} max={max} color="#4B3A70" sym={sym} />
                <Bar label="Esta semana" value={saved.now} max={max} color={saved.now <= saved.before ? C.green : "#FB7185"} sym={sym} />
              </div>
            )}
          </div>
          {saved.monthly && (
            <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.45, color: "#86EFAC", textAlign: "center" }}>Gasto fijo: se anotará solo el día {Math.min(28, new Date().getDate())} de cada mes.</p>
          )}
          <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.45, color: C.soft, textAlign: "center" }}>Tus gastos alimentan los ejercicios "Con tus números" de Profundiza.</p>
          <div style={{ flex: 1, minHeight: 20 }} />
          <button onClick={() => { setSaved(null); setAmount("0"); setMonthly(false); setFixed(loadRecurring()); }} style={{ width: "100%", padding: 15, borderRadius: 16, border: `2px solid ${C.line2}`, background: "transparent", color: "#C4B5FD", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "Manrope, sans-serif", marginBottom: 12 }}>Anotar otro</button>
          <PrimaryButton onClick={onClose}>LISTO</PrimaryButton>
        </div>
      </Overlay>
    );
  }

  if (showFixed) {
    return (
      <Overlay>
        <div style={{ padding: "22px 20px 24px", minHeight: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Gastos fijos</h1>
            <button onClick={() => setShowFixed(false)} aria-label="Volver" style={{ width: 44, height: 44, background: "none", border: "none", cursor: "pointer" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.mute} strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <p style={{ margin: "6px 0 16px", fontSize: 14, lineHeight: 1.5, color: C.soft }}>Se anotan solos cada mes, el día indicado. Para agregar uno, anota el gasto y marca "Se repite cada mes".</p>
          {fixed.length === 0 && <p style={{ fontSize: 14, color: C.mute }}>Todavía no tienes gastos fijos.</p>}
          {fixed.map(r => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: C.card, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{r.category} · {money(r.amount, sym)}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: C.mute }}>Día {r.day} de cada mes</p>
              </div>
              <button onClick={() => { removeRecurring(r.id); setFixed(loadRecurring()); }}
                style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.line2}`, background: "transparent", color: "#FDA4AF", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>Quitar</button>
            </div>
          ))}
        </div>
      </Overlay>
    );
  }

  return (
    <Overlay dim>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 20px 22px", borderRadius: "26px 26px 0 0", background: "#0E0A1C", borderTop: `1px solid ${C.line}`, maxHeight: "94%", overflowY: "auto", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: 12, background: C.card }} role="tablist">
            {(["gasto", "ingreso"] as const).map(t => (
              <button key={t} role="tab" aria-selected={type === t} onClick={() => setType(t)}
                style={{ padding: "7px 14px", borderRadius: 9, border: "none", cursor: "pointer", fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 13, background: type === t ? (t === "gasto" ? C.red : C.green) : "transparent", color: type === t ? "#fff" : C.mute }}>
                {t === "gasto" ? "Gasto" : "Ingreso"}
              </button>
            ))}
          </div>
          <button onClick={onClose} aria-label="Cerrar" style={{ width: 44, height: 44, background: "none", border: "none", cursor: "pointer" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.mute} strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 44, fontWeight: 800, color: C.text }} aria-live="polite">{sym} {amount}</p>
        <p style={{ margin: "2px 0 0", textAlign: "center", fontSize: 13, color: C.mute }}>{type === "gasto" ? cat : "Ingreso"} · {yesterday ? "Ayer" : "Hoy"}</p>

        {type === "gasto" && (
          <>
            <p style={{ margin: "14px 0 8px", fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", color: C.mute }}>TUS FRECUENTES · UN TOQUE</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {frequent.map(f => (
                <button key={f.category + f.amount} onClick={() => save(f.amount, f.category)}
                  style={{ padding: "10px 14px", borderRadius: 12, background: C.card2, border: `1.5px solid ${C.line2}`, color: C.text, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
                  {f.category} · {money(f.amount, sym)}
                </button>
              ))}
            </div>
            <p style={{ margin: "14px 0 8px", fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", color: C.mute }}>CATEGORÍA</p>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCat(c)} aria-pressed={c === cat}
                  style={{ flex: "0 0 auto", padding: "10px 14px", borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "Manrope, sans-serif", background: c === cat ? C.violet : C.card, border: `1.5px solid ${c === cat ? C.lilac : C.line}`, color: c === cat ? "#fff" : C.soft }}>{c}</button>
              ))}
            </div>
          </>
        )}

        {type === "gasto" && !yesterday && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, gap: 10 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: C.soft, cursor: "pointer" }}>
              <input type="checkbox" checked={monthly} onChange={e => setMonthly(e.target.checked)} style={{ width: 18, height: 18, accentColor: C.violet }} />
              Se repite cada mes
            </label>
            <button onClick={() => { setFixed(loadRecurring()); setShowFixed(true); }}
              style={{ background: "none", border: "none", color: "#C4B5FD", fontSize: 13, fontWeight: 700, textDecoration: "underline", cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
              Mis gastos fijos ({fixed.length})
            </button>
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 14 }}>
          {KEYS.map(k => (
            <button key={k} onClick={() => press(k)} aria-label={k === "del" ? "Borrar" : k}
              style={{ height: 50, borderRadius: 12, background: C.card, border: "none", color: C.text, fontSize: 20, fontWeight: 700, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
              {k === "del" ? "⌫" : k}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 14 }}>
          <PrimaryButton onClick={() => save()} disabled={!(Number(amount) > 0)}>GUARDAR</PrimaryButton>
        </div>
      </div>
    </Overlay>
  );
}

function Bar({ label, value, max, color, sym }: { label: string; value: number; max: number; color: string; sym: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: 96, fontSize: 12, color: C.mute }}>{label}</span>
      <div style={{ flex: 1, height: 12, borderRadius: 6, background: C.line }}><div style={{ width: `${(value / max) * 100}%`, height: 12, borderRadius: 6, background: color }} /></div>
      <span style={{ minWidth: 52, textAlign: "right", fontSize: 12, fontWeight: 700, color: C.text }}>{money(value, sym)}</span>
    </div>
  );
}

export function Overlay({ children, dim = false }: { children: React.ReactNode; dim?: boolean }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 90, background: dim ? "rgba(5,3,11,0.75)" : C.bg, color: C.text, fontFamily: "Manrope, sans-serif", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 448, position: "relative", overflowY: "auto" }}>{children}</div>
    </div>
  );
}
