// Cálculos de Finanzas a partir de los movimientos reales del usuario.
import { loadMovements, loadRecurring, todayKey, type Movement } from "../store";

export const monthKey = (d = new Date()) => todayKey(d).slice(0, 7);

export function monthsBack(n: number) {
  const out: string[] = [];
  const d = new Date(); d.setDate(1);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(monthKey(x));
  }
  return out;
}

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
export const monthLabel = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1];

export function inMonth(list: Movement[], ym: string, type: "gasto" | "ingreso") {
  return list.filter(m => m.type === type && m.date.startsWith(ym));
}
export const sum = (list: Movement[]) => list.reduce((s, m) => s + m.amount, 0);

export function byCategory(list: Movement[], ym: string) {
  const out: Record<string, number> = {};
  inMonth(list, ym, "gasto").forEach(m => { out[m.category] = (out[m.category] || 0) + m.amount; });
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}

// ── Límites de presupuesto por categoría ──
const BUDGET_KEY = "richy_budgets_v1";
export function loadBudgets(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(BUDGET_KEY) || "{}"); } catch { return {}; }
}
export function saveBudgets(b: Record<string, number>) {
  try { localStorage.setItem(BUDGET_KEY, JSON.stringify(b)); } catch { /* sin almacenamiento */ }
}

// ── Alertas calculadas con datos reales ──
export interface Alert { title: string; desc: string; amount: number; tone: "warn" | "info" }

export function computeAlerts(list: Movement[], budgets: Record<string, number>): Alert[] {
  const ym = monthKey();
  const gastos = inMonth(list, ym, "gasto");
  const alerts: Alert[] = [];
  if (gastos.length >= 5) {
    const avg = sum(gastos) / gastos.length;
    const small = gastos.filter(m => m.amount <= avg * 0.35);
    if (small.length >= 5) {
      alerts.push({ title: "Gastos hormiga", desc: `${small.length} gastos pequeños este mes que suman más de lo que parece.`, amount: sum(small), tone: "warn" });
    }
  }
  Object.entries(budgets).forEach(([cat, limit]) => {
    const spent = sum(gastos.filter(m => m.category === cat));
    if (limit > 0 && spent > limit) {
      alerts.push({ title: `${cat}: límite superado`, desc: `Te pasaste ${Math.round(((spent - limit) / limit) * 100)}% de tu límite del mes.`, amount: spent - limit, tone: "warn" });
    }
  });
  const prev = monthsBack(2)[0];
  byCategory(list, ym).forEach(([cat, now]) => {
    const before = sum(inMonth(list, prev, "gasto").filter(m => m.category === cat));
    if (before > 0 && now > before * 1.3) {
      alerts.push({ title: `${cat} subió`, desc: `Llevas ${Math.round(((now - before) / before) * 100)}% más que todo el mes pasado.`, amount: now, tone: "warn" });
    }
  });
  const fixed = loadRecurring();
  if (fixed.length) {
    alerts.push({ title: "Gastos fijos", desc: `${fixed.length} ${fixed.length === 1 ? "gasto se anota solo" : "gastos se anotan solos"} cada mes.`, amount: fixed.reduce((s, r) => s + r.amount, 0), tone: "info" });
  }
  return alerts;
}

// ── Salud financiera: solo con datos reales suficientes ──
export interface Health { score: number; parts: { label: string; val: number }[] }

export function computeHealth(list = loadMovements(), budgets = loadBudgets()): Health | null {
  const now = Date.now();
  const days = new Set(list.filter(m => now - Date.parse(m.date + "T12:00:00") <= 14 * 86400000).map(m => m.date));
  if (days.size < 5) return null; // aún no hay datos suficientes
  const parts: { label: string; val: number }[] = [];
  parts.push({ label: "Constancia", val: Math.min(100, Math.round((days.size / 10) * 100)) });
  const ym = monthKey();
  const inc = sum(inMonth(list, ym, "ingreso"));
  const exp = sum(inMonth(list, ym, "gasto"));
  if (inc > 0) parts.push({ label: "Ahorro", val: Math.max(0, Math.min(100, Math.round(((inc - exp) / inc) / 0.2 * 100))) });
  const budgeted = Object.entries(budgets).filter(([, l]) => l > 0);
  if (budgeted.length) {
    const ok = budgeted.filter(([cat, l]) => sum(inMonth(list, ym, "gasto").filter(m => m.category === cat)) <= l).length;
    parts.push({ label: "Presupuesto", val: Math.round((ok / budgeted.length) * 100) });
  }
  const score = Math.round(parts.reduce((s, p) => s + p.val, 0) / parts.length);
  return { score, parts };
}
