import { useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import { CATEGORIES, loadMovements, money } from "../store";
import { C } from "../study/LessonPlayer";
import { byCategory, computeAlerts, inMonth, loadBudgets, monthKey, monthLabel, monthsBack, saveBudgets, sum } from "./data";

const COLORS = ["#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#f97316", "#a3e635", "#64748b"];

/** Finanzas con los movimientos reales del usuario, en su moneda. */
export function FinanzasTab({ sym, movVersion, onLog }: { sym: string; movVersion: number; onLog: () => void }) {
  const [tab, setTab] = useState<"resumen" | "presupuesto" | "alertas">("resumen");
  const [budgets, setBudgets] = useState(() => loadBudgets());
  const list = useMemo(() => loadMovements(), [movVersion]);
  const ym = monthKey();
  const gastos = sum(inMonth(list, ym, "gasto"));
  const ingresos = sum(inMonth(list, ym, "ingreso"));
  const cats = byCategory(list, ym);
  const hasData = list.length > 0;

  return (
    <div style={{ color: C.text, fontFamily: "Manrope, sans-serif", paddingTop: 6 }}>
      <div role="tablist" style={{ display: "flex", gap: 4, padding: 4, background: C.card, borderRadius: 14 }}>
        {(["resumen", "presupuesto", "alertas"] as const).map(t => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "Manrope, sans-serif", fontSize: 13, fontWeight: 800, background: tab === t ? C.violet : "transparent", color: tab === t ? "#fff" : C.soft }}>
            {t === "resumen" ? "Resumen" : t === "presupuesto" ? "Presupuesto" : "Alertas"}
          </button>
        ))}
      </div>

      {!hasData ? (
        <div style={{ marginTop: 16, padding: 22, borderRadius: 18, background: C.card, textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center" }}><Moneda size={90} mood="pensando" /></div>
          <p style={{ margin: "12px 0 0", fontSize: 18, fontWeight: 800 }}>Aún no hay movimientos</p>
          <p style={{ margin: "6px 0 16px", fontSize: 14, lineHeight: 1.5, color: C.soft }}>Anota tus gastos e ingresos y aquí verás en qué se va tu dinero, tu presupuesto y tus alertas.</p>
          <button onClick={onLog} style={{ padding: "12px 20px", borderRadius: 14, border: "none", background: C.violet, color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>+ Anotar mi primer gasto</button>
        </div>
      ) : tab === "resumen" ? (
        <Resumen sym={sym} gastos={gastos} ingresos={ingresos} cats={cats} list={list} />
      ) : tab === "presupuesto" ? (
        <Presupuesto sym={sym} cats={cats} budgets={budgets} setBudgets={(b) => { setBudgets(b); saveBudgets(b); }} />
      ) : (
        <Alertas sym={sym} alerts={computeAlerts(list, budgets)} />
      )}
    </div>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ marginTop: 12, padding: 18, borderRadius: 18, background: C.card, ...style }}>{children}</div>;
}

function Resumen({ sym, gastos, ingresos, cats, list }: { sym: string; gastos: number; ingresos: number; cats: [string, number][]; list: ReturnType<typeof loadMovements> }) {
  const months = monthsBack(6);
  const series = months.map(m => ({ m, inc: sum(inMonth(list, m, "ingreso")), exp: sum(inMonth(list, m, "gasto")) }));
  const max = Math.max(1, ...series.map(s => Math.max(s.inc, s.exp)));
  const total = cats.reduce((s, c) => s + c[1], 0) || 1;
  let acc = 0;
  const r = 40, circ = 2 * Math.PI * r;
  return (
    <>
      <Card>
        <p style={{ margin: 0, fontSize: 12, color: C.mute }}>Gastos de {monthLabel(monthKey()).toLowerCase()}</p>
        <p style={{ margin: "4px 0 0", fontSize: 30, fontWeight: 800 }}>{money(gastos, sym)}</p>
        <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 13 }}>
          <span style={{ color: "#86EFAC" }}>Ingresos {money(ingresos, sym)}</span>
          {ingresos > 0 && <span style={{ color: ingresos >= gastos ? "#86EFAC" : "#FDA4AF" }}>Saldo {money(ingresos - gastos, sym)}</span>}
        </div>
      </Card>
      {cats.length > 0 && (
        <Card>
          <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800 }}>Por categoría</p>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label="Gastos por categoría">
              <circle cx="55" cy="55" r={r} fill="none" stroke={C.line} strokeWidth="16" />
              {cats.map(([name, v], i) => {
                const len = (v / total) * circ;
                const el = <circle key={name} cx="55" cy="55" r={r} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="16"
                  strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-acc + circ / 4} />;
                acc += len;
                return el;
              })}
            </svg>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              {cats.slice(0, 6).map(([name, v], i) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
                  <span style={{ flex: 1, color: C.soft }}>{name}</span>
                  <span style={{ fontWeight: 800 }}>{money(v, sym)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
      <Card>
        <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800 }}>Ingresos vs gastos</p>
        <p style={{ margin: "0 0 12px", fontSize: 12, color: C.mute }}>Últimos 6 meses</p>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>
          {series.map(s => (
            <div key={s.m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 96 }}>
                <div title={`Ingresos ${money(s.inc, sym)}`} style={{ width: 9, height: `${(s.inc / max) * 96}px`, minHeight: s.inc ? 3 : 0, borderRadius: 3, background: "#10b981" }} />
                <div title={`Gastos ${money(s.exp, sym)}`} style={{ width: 9, height: `${(s.exp / max) * 96}px`, minHeight: s.exp ? 3 : 0, borderRadius: 3, background: "#ec4899" }} />
              </div>
              <span style={{ fontSize: 11, color: C.mute }}>{monthLabel(s.m)}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 10, fontSize: 12, color: C.soft }}>
          <span><span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: "#10b981", marginRight: 6 }} />Ingresos</span>
          <span><span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: "#ec4899", marginRight: 6 }} />Gastos</span>
        </div>
      </Card>
    </>
  );
}

function Presupuesto({ sym, cats, budgets, setBudgets }: { sym: string; cats: [string, number][]; budgets: Record<string, number>; setBudgets: (b: Record<string, number>) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const spent = Object.fromEntries(cats);
  const names = Array.from(new Set([...Object.keys(budgets), ...cats.map(c => c[0])]));
  const totalLimit = Object.values(budgets).reduce((s, v) => s + v, 0);
  const totalSpent = names.filter(n => budgets[n]).reduce((s, n) => s + (spent[n] || 0), 0);
  const unbudgeted = CATEGORIES.filter(c => !names.includes(c));
  function saveLimit(cat: string) {
    const n = Number(value.replace(/[^0-9.]/g, ""));
    const next = { ...budgets };
    if (n > 0) next[cat] = n; else delete next[cat];
    setBudgets(next); setEditing(null); setValue("");
  }
  return (
    <>
      {totalLimit > 0 && (
        <Card>
          <p style={{ margin: 0, fontSize: 12, color: C.mute }}>Disponible este mes en tus categorías con límite</p>
          <p style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 800, color: totalLimit - totalSpent >= 0 ? C.text : "#FDA4AF" }}>{money(totalLimit - totalSpent, sym)}</p>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: C.soft }}>de {money(totalLimit, sym)} presupuestados</p>
        </Card>
      )}
      <p style={{ margin: "16px 0 4px", fontSize: 13, color: C.soft }}>Toca una categoría para ponerle un límite al mes.</p>
      {names.map(cat => {
        const s = spent[cat] || 0, l = budgets[cat] || 0;
        const over = l > 0 && s > l;
        return (
          <div key={cat} style={{ marginTop: 10, padding: 16, borderRadius: 16, background: C.card }}>
            {editing === cat ? (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontWeight: 800, flex: 1 }}>{cat}</span>
                <span style={{ color: C.mute }}>{sym}</span>
                <input autoFocus inputMode="decimal" value={value} onChange={e => setValue(e.target.value)} aria-label={`Límite para ${cat}`}
                  style={{ width: 90, padding: 8, borderRadius: 10, border: `1.5px solid ${C.line2}`, background: C.bg, color: C.text, fontSize: 15, fontFamily: "Manrope, sans-serif" }} />
                <button onClick={() => saveLimit(cat)} style={{ padding: "8px 12px", borderRadius: 10, border: "none", background: C.violet, color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>Listo</button>
              </div>
            ) : (
              <button onClick={() => { setEditing(cat); setValue(l ? String(l) : ""); }} style={{ width: "100%", background: "none", border: "none", padding: 0, color: C.text, cursor: "pointer", textAlign: "left", fontFamily: "Manrope, sans-serif" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span style={{ fontWeight: 800 }}>{cat}</span>
                  <span style={{ fontWeight: 800, color: over ? "#FDA4AF" : l ? "#86EFAC" : C.soft }}>{money(s, sym)}{l ? ` / ${money(l, sym)}` : " · sin límite"}</span>
                </div>
                {l > 0 && (
                  <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: C.line }}>
                    <div style={{ width: `${Math.min(100, (s / l) * 100)}%`, height: 8, borderRadius: 4, background: over ? "#F43F5E" : s / l > 0.8 ? "#F59E0B" : C.green }} />
                  </div>
                )}
              </button>
            )}
          </div>
        );
      })}
      {unbudgeted.length > 0 && (
        <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {unbudgeted.map(c => (
            <button key={c} onClick={() => { setEditing(c); setValue(""); setBudgets({ ...budgets, [c]: budgets[c] || 0 }); }}
              style={{ padding: "8px 12px", borderRadius: 12, border: `1.5px dashed ${C.line2}`, background: "transparent", color: "#C4B5FD", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>+ {c}</button>
          ))}
        </div>
      )}
    </>
  );
}

function Alertas({ sym, alerts }: { sym: string; alerts: ReturnType<typeof computeAlerts> }) {
  if (!alerts.length) {
    return (
      <Card style={{ textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center" }}><Moneda size={72} mood="feliz" /></div>
        <p style={{ margin: "10px 0 0", fontSize: 16, fontWeight: 800 }}>Sin alertas por ahora</p>
        <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.5, color: C.soft }}>Richy revisa tus gastos y te avisa aquí de gastos hormiga, límites superados y categorías que suben.</p>
      </Card>
    );
  }
  return (
    <>
      {alerts.map((a, i) => (
        <Card key={i} style={{ border: `1px solid ${a.tone === "warn" ? "rgba(244,63,94,0.35)" : C.line}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{a.title}</p>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: a.tone === "warn" ? "#FDA4AF" : C.text, whiteSpace: "nowrap" }}>{money(a.amount, sym)}</p>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.45, color: C.soft }}>{a.desc}</p>
        </Card>
      ))}
    </>
  );
}
