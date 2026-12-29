import { useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import { money } from "../store";
import { C } from "../study/LessonPlayer";

// Bolsa de práctica: dinero ficticio y empresas ficticias. Los precios se mueven solos cada día
// con una simulación (no son datos reales del mercado), así se aprende sin arriesgar nada.

interface Asset { id: string; name: string; kind: string; risk: "Bajo" | "Medio" | "Alto"; base: number; mu: number; sigma: number; desc: string }
const ASSETS: Asset[] = [
  { id: "bono", name: "Bono de práctica", kind: "Bono", risk: "Bajo", base: 100, mu: 0.0002, sigma: 0.001, desc: "Le prestas a un gobierno ficticio. Sube poco, pero casi no baja." },
  { id: "indice", name: "Fondo Índice 50", kind: "Fondo", risk: "Medio", base: 250, mu: 0.0004, sigma: 0.008, desc: "Reúne 50 empresas ficticias. Si a una le va mal, las otras amortiguan." },
  { id: "ceiba", name: "Banco Ceiba", kind: "Acción", risk: "Medio", base: 42, mu: 0.0003, sigma: 0.013, desc: "Banco ficticio. Gana cuando la gente pide préstamos y los paga." },
  { id: "cafe", name: "Café Volcán", kind: "Acción", risk: "Medio", base: 18, mu: 0.0003, sigma: 0.018, desc: "Productora ficticia de café. Le afecta el clima y el precio del café." },
  { id: "energia", name: "Energía Lago", kind: "Acción", risk: "Alto", base: 9, mu: 0.0002, sigma: 0.024, desc: "Energía ficticia. Su precio cambia mucho con el petróleo y el clima." },
  { id: "tecno", name: "TecnoMaya", kind: "Acción", risk: "Alto", base: 65, mu: 0.0007, sigma: 0.035, desc: "Tecnológica ficticia. Puede crecer rápido… o caer fuerte." },
];
const RISK_COLOR = { Bajo: "#10b981", Medio: "#f59e0b", Alto: "#f97316" };
const START_CASH = 10000;
const EPOCH = Date.parse("2026-12-01T00:00:00");
const KEY = "richy_bolsa_v1";

interface Holding { shares: number; cost: number }
interface Trade { day: number; asset: string; type: "compra" | "venta"; shares: number; price: number }
interface State { cash: number; holdings: Record<string, Holding>; trades: Trade[]; offset: number }
const empty: State = { cash: START_CASH, holdings: {}, trades: [], offset: 0 };

function load(): State { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return empty; } }
function persist(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento */ } }

// Generador pseudoaleatorio con semilla: el mismo día da el mismo precio para todos.
function rand(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function series(a: Asset, idx: number, toDay: number) {
  const out: number[] = [];
  let p = a.base;
  for (let d = -60; d <= toDay; d++) {
    const z = (rand(idx * 100003 + d * 7 + 1) + rand(idx * 100003 + d * 7 + 2) + rand(idx * 100003 + d * 7 + 3) - 1.5) * 2;
    p = p * Math.exp(a.mu + a.sigma * z);
    out.push(p);
  }
  return out; // el último es el precio de hoy
}

function Spark({ data, color, w = 90, h = 32, fluid = false }: { data: number[]; color: string; w?: number; h?: number; fluid?: boolean }) {
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / span) * h}`).join(" ");
  return <svg width={fluid ? "100%" : w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} aria-hidden="true"><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /></svg>;
}

export function PaperTrading({ sym }: { sym: string }) {
  const [st, setSt] = useState<State>(load);
  const [open, setOpen] = useState<string | null>(null);
  const [mode, setMode] = useState<"compra" | "venta">("compra");
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const today = Math.floor((Date.now() - EPOCH) / 86400000) + st.offset;

  const prices = useMemo(() => Object.fromEntries(ASSETS.map((a, i) => [a.id, series(a, i + 1, today)])), [today]);
  const price = (id: string) => prices[id][prices[id].length - 1];
  const change = (id: string) => { const s = prices[id]; return (s[s.length - 1] / s[s.length - 2] - 1) * 100; };
  const invested = Object.entries(st.holdings).reduce((s, [id, h]) => s + h.shares * price(id), 0);
  const total = st.cash + invested;
  const gain = total - START_CASH;

  function update(next: State) { setSt(next); persist(next); }

  function trade(a: Asset) {
    const p = price(a.id);
    const val = Number(amount.replace(/[^0-9.]/g, "")) || 0;
    if (val <= 0) return;
    const h = st.holdings[a.id] || { shares: 0, cost: 0 };
    if (mode === "compra") {
      if (val > st.cash) { setMsg("No tienes suficiente dinero de práctica para esa compra."); return; }
      const shares = val / p;
      update({ ...st, cash: st.cash - val, holdings: { ...st.holdings, [a.id]: { shares: h.shares + shares, cost: h.cost + val } }, trades: [...st.trades, { day: today, asset: a.id, type: "compra", shares, price: p }] });
      setMsg(`Compraste ${shares.toFixed(2)} de ${a.name} a ${money(Math.round(p * 100) / 100, sym)} cada una.`);
    } else {
      const maxVal = h.shares * p;
      const sell = Math.min(val, maxVal);
      if (sell <= 0) { setMsg("No tienes de esta inversión para vender."); return; }
      const shares = sell / p;
      const costPart = h.cost * (shares / h.shares);
      const left = h.shares - shares;
      const holdings = { ...st.holdings };
      if (left < 1e-6) delete holdings[a.id]; else holdings[a.id] = { shares: left, cost: h.cost - costPart };
      update({ ...st, cash: st.cash + sell, holdings, trades: [...st.trades, { day: today, asset: a.id, type: "venta", shares, price: p }] });
      const res = sell - costPart;
      setMsg(res >= 0 ? `Vendiste con una ganancia de ${money(Math.round(res), sym)}.` : `Vendiste con una pérdida de ${money(Math.round(-res), sym)}. Vender cuando baja convierte la pérdida en real.`);
    }
    setAmount("");
  }

  const a = ASSETS.find(x => x.id === open);
  if (a) {
    const s = prices[a.id].slice(-30);
    const h = st.holdings[a.id];
    const p = price(a.id);
    const up30 = (s[s.length - 1] / s[0] - 1) * 100;
    return (
      <div style={{ paddingTop: 6 }}>
        <button onClick={() => { setOpen(null); setMsg(null); setAmount(""); }} style={{ background: "none", border: "none", color: "#C4B5FD", fontWeight: 800, fontSize: 14, cursor: "pointer", padding: "6px 0", fontFamily: "Manrope, sans-serif" }}>← Volver a la bolsa</button>
        <div style={{ marginTop: 8, padding: 18, borderRadius: 18, background: C.card }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{a.name}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: C.mute }}>{a.kind} ficticio · riesgo <span style={{ color: RISK_COLOR[a.risk] }}>{a.risk.toLowerCase()}</span></p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{money(Math.round(p * 100) / 100, sym)}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, fontWeight: 800, color: change(a.id) >= 0 ? "#86EFAC" : "#FDA4AF" }}>{change(a.id) >= 0 ? "▲" : "▼"} {Math.abs(change(a.id)).toFixed(2)}% hoy</p>
            </div>
          </div>
          <div style={{ marginTop: 14 }}><Spark data={s} color={up30 >= 0 ? "#22C55E" : "#F43F5E"} w={300} h={110} fluid /></div>
          <p style={{ margin: "6px 0 0", fontSize: 12, color: C.mute }}>Últimos 30 días: {up30 >= 0 ? "+" : ""}{up30.toFixed(1)}%</p>
          <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.5, color: C.soft }}>{a.desc}</p>
          {h && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: C.bg, fontSize: 13 }}>
              Tienes {h.shares.toFixed(2)} · valen <b>{money(Math.round(h.shares * p), sym)}</b>{" "}
              <span style={{ color: h.shares * p >= h.cost ? "#86EFAC" : "#FDA4AF" }}>({h.shares * p >= h.cost ? "+" : ""}{money(Math.round(h.shares * p - h.cost), sym)})</span>
            </div>
          )}
        </div>
        <div style={{ marginTop: 12, padding: 18, borderRadius: 18, background: C.card }}>
          <div role="tablist" style={{ display: "flex", gap: 4, padding: 4, background: C.bg, borderRadius: 12 }}>
            {(["compra", "venta"] as const).map(m => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setMsg(null); }}
                style={{ flex: 1, padding: 9, borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 800, fontFamily: "Manrope, sans-serif", background: mode === m ? (m === "compra" ? C.green : C.red) : "transparent", color: mode === m ? "#fff" : C.soft }}>
                {m === "compra" ? "Comprar" : "Vender"}
              </button>
            ))}
          </div>
          <p style={{ margin: "12px 0 6px", fontSize: 13, color: C.soft }}>
            {mode === "compra" ? `¿Cuánto quieres invertir? Disponible: ${money(Math.round(st.cash), sym)}` : `¿Cuánto quieres vender? Tienes: ${money(Math.round((h?.shares || 0) * p), sym)}`}
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 12, background: C.bg, border: `1.5px solid ${C.line2}` }}>
              <span style={{ color: C.mute, fontWeight: 800 }}>{sym}</span>
              <input inputMode="decimal" value={amount} onChange={e => { setAmount(e.target.value.replace(/[^0-9.]/g, "")); setMsg(null); }} placeholder="0" aria-label="Monto"
                style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 17, fontWeight: 800, fontFamily: "Manrope, sans-serif" }} />
            </div>
            <button onClick={() => trade(a)} style={{ flexShrink: 0, padding: "0 16px", borderRadius: 12, border: "none", background: mode === "compra" ? C.green : C.red, color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
              {mode === "compra" ? "Comprar" : "Vender"}
            </button>
          </div>
          {msg && <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.45, color: "#FDE9B8" }}>{msg}</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 6 }}>
      <div style={{ padding: 18, borderRadius: 18, background: "linear-gradient(135deg,#1d1238,#151027)", border: `1px solid ${C.line2}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", color: C.gold }}>DINERO DE PRÁCTICA</p>
          <Moneda size={38} mood={gain >= 0 ? "feliz" : "pensando"} />
        </div>
        <p style={{ margin: "2px 0 0", fontSize: 30, fontWeight: 800 }}>{money(Math.round(total), sym)}</p>
        <p style={{ margin: "2px 0 0", fontSize: 13, fontWeight: 800, color: gain >= 0 ? "#86EFAC" : "#FDA4AF" }}>{gain >= 0 ? "▲ +" : "▼ "}{money(Math.round(gain), sym)} desde que empezaste con {money(START_CASH, sym)}</p>
        <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 13, color: C.soft }}>
          <span>Disponible {money(Math.round(st.cash), sym)}</span>
          <span>Invertido {money(Math.round(invested), sym)}</span>
        </div>
      </div>

      <p style={{ margin: "18px 0 8px", fontSize: 15, fontWeight: 800 }}>Inversiones ficticias</p>
      {ASSETS.map(x => {
        const ch = change(x.id), h = st.holdings[x.id];
        return (
          <button key={x.id} onClick={() => { setOpen(x.id); setMode("compra"); setMsg(null); }}
            style={{ width: "100%", marginTop: 8, padding: "12px 14px", borderRadius: 14, background: C.card, border: `1px solid ${h ? C.line2 : "transparent"}`, color: C.text, cursor: "pointer", display: "flex", alignItems: "center", gap: 10, textAlign: "left", fontFamily: "Manrope, sans-serif" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>{x.name}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: C.mute }}>{x.kind} · riesgo <span style={{ color: RISK_COLOR[x.risk] }}>{x.risk.toLowerCase()}</span>{h ? " · tienes" : ""}</p>
            </div>
            <Spark data={prices[x.id].slice(-30)} color={ch >= 0 ? "#22C55E" : "#F43F5E"} w={64} h={26} />
            <div style={{ textAlign: "right", minWidth: 78 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>{money(Math.round(price(x.id) * 100) / 100, sym)}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, fontWeight: 800, color: ch >= 0 ? "#86EFAC" : "#FDA4AF" }}>{ch >= 0 ? "+" : ""}{ch.toFixed(2)}%</p>
            </div>
          </button>
        );
      })}

      <div style={{ marginTop: 14, padding: 14, borderRadius: 14, background: C.card, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800 }}>Adelantar el tiempo</p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: C.mute }}>Mira qué pasa con tus inversiones en unos días{st.offset ? ` · vas ${st.offset} días adelante` : ""}.</p>
        </div>
        <button onClick={() => update({ ...st, offset: st.offset + 7 })} style={{ padding: "9px 12px", borderRadius: 10, border: "none", background: C.violet, color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>+1 semana</button>
      </div>

      <p style={{ margin: "12px 0 0", fontSize: 12, lineHeight: 1.5, color: C.mute }}>
        Todo es de práctica: el dinero, las empresas y los precios son ficticios y se mueven con una simulación. Sirve para aprender cómo se comportan el riesgo y la diversificación, no para predecir el mercado real.
      </p>
      <button onClick={() => { if (confirm("¿Reiniciar la bolsa de práctica? Vuelves a empezar con " + money(START_CASH, sym) + ".")) { update(empty); } }}
        style={{ marginTop: 10, background: "none", border: "none", color: "#FDA4AF", fontSize: 13, fontWeight: 700, textDecoration: "underline", cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
        Reiniciar con {money(START_CASH, sym)}
      </button>
    </div>
  );
}
