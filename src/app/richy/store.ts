// Progreso (XP, racha, garras, lecciones) y movimientos, guardados en el dispositivo.
// Cuando exista la base de datos en la nube, este archivo es el único que hay que cambiar.
import { useCallback, useEffect, useState } from "react";

// ── Fechas ──
export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function daysBetween(a: string, b: string) {
  const pa = Date.parse(a + "T00:00:00"), pb = Date.parse(b + "T00:00:00");
  return Math.round((pb - pa) / 86400000);
}

function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? { ...fallback, ...JSON.parse(raw) } : fallback; } catch { return fallback; }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sin almacenamiento */ }
}

// ── Moneda local ──
const SYMBOLS: Record<string, string> = {
  "Guatemala": "Q", "Nicaragua": "C$", "Honduras": "L", "Costa Rica": "₡", "El Salvador": "$", "Panamá": "B/.",
  "México": "$", "Colombia": "$", "Argentina": "$", "Chile": "$", "Perú": "S/", "Venezuela": "$", "Ecuador": "$",
  "Cuba": "$", "Bolivia": "Bs", "República Dominicana": "RD$", "Paraguay": "₲", "Uruguay": "$U", "España": "€", "Puerto Rico": "$",
};
export function currencySymbol(country?: string) { return (country && SYMBOLS[country]) || "$"; }
export function money(amount: number, sym: string) {
  return `${sym}${amount.toLocaleString("es-MX", { maximumFractionDigits: 2 })}`;
}

// ── Progreso ──
export type StudyPlan = "year" | "six";
export interface Progress {
  xp: number;
  streak: number;
  lastActive: string;        // último día con actividad (lección, gasto o cierre)
  freezes: number;           // protectores de racha
  garras: number;            // vidas
  garrasDay: string;
  completed: string[];       // ids de lecciones completadas
  bonusDone: string[];       // ids de Profundiza completados
  plan: StudyPlan | null;
  lessonsToday: number;
  lessonsDay: string;
  dayClosed: string;         // último día cerrado
}
const PROGRESS_KEY = "richy_progress_v2";
const MAX_GARRAS = 5;
const emptyProgress: Progress = {
  xp: 0, streak: 0, lastActive: "", freezes: 1, garras: MAX_GARRAS, garrasDay: "", completed: [], bonusDone: [],
  plan: null, lessonsToday: 0, lessonsDay: "", dayClosed: "",
};

function refresh(p: Progress): Progress {
  const t = todayKey();
  let next = { ...p };
  if (next.garrasDay !== t) next = { ...next, garras: MAX_GARRAS, garrasDay: t };
  if (next.lessonsDay !== t) next = { ...next, lessonsToday: 0, lessonsDay: t };
  // Racha perdida si pasaron 2 días o más sin actividad (un día perdido lo cubre un protector)
  if (next.lastActive) {
    const gap = daysBetween(next.lastActive, t);
    if (gap === 2 && next.freezes > 0) next = { ...next, freezes: next.freezes - 1, lastActive: todayKey(new Date(Date.now() - 86400000)) };
    else if (gap >= 2) next = { ...next, streak: 0 };
  }
  return next;
}

export function useProgress() {
  const [p, setP] = useState<Progress>(() => refresh(load(PROGRESS_KEY, emptyProgress)));
  useEffect(() => { save(PROGRESS_KEY, p); }, [p]);

  const update = useCallback((fn: (p: Progress) => Progress) => setP(prev => fn(refresh(prev))), []);

  // Cualquier actividad del día (lección, gasto o cierre) mantiene la racha
  const markActive = useCallback((extraXp = 0) => update(prev => {
    const t = todayKey();
    let streak = prev.streak;
    if (prev.lastActive !== t) streak = prev.lastActive && daysBetween(prev.lastActive, t) === 1 ? streak + 1 : 1;
    return { ...prev, streak, lastActive: t, xp: prev.xp + extraXp };
  }), [update]);

  return { p, update, markActive, maxGarras: MAX_GARRAS };
}

export function dailyGoal(plan: StudyPlan | null) { return plan === "six" ? 2 : 1; }

// ── Movimientos ──
export interface Movement { id: string; type: "gasto" | "ingreso"; amount: number; category: string; date: string; createdAt: number; recurringTag?: string; }
const MOV_KEY = "richy_movements_v1";

export function loadMovements(): Movement[] {
  try { return JSON.parse(localStorage.getItem(MOV_KEY) || "[]"); } catch { return []; }
}
export function addMovement(m: Omit<Movement, "id" | "createdAt">) {
  const list = loadMovements();
  const item: Movement = { ...m, id: Math.random().toString(36).slice(2), createdAt: Date.now() };
  list.push(item);
  save(MOV_KEY, list);
  return item;
}

// Gastos frecuentes: los 3 montos+categorías que más se repiten
export function frequentExpenses(list: Movement[]) {
  const counts: Record<string, { amount: number; category: string; n: number }> = {};
  list.filter(m => m.type === "gasto").forEach(m => {
    const k = `${m.category}|${m.amount}`;
    counts[k] = counts[k] ? { ...counts[k], n: counts[k].n + 1 } : { amount: m.amount, category: m.category, n: 1 };
  });
  return Object.values(counts).filter(c => c.n >= 2).sort((a, b) => b.n - a.n).slice(0, 3);
}

function weekStart(offsetWeeks = 0) {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const day = (d.getDay() + 6) % 7; // lunes = 0
  d.setDate(d.getDate() - day - offsetWeeks * 7);
  return d.getTime();
}
export function spentInWeek(list: Movement[], category?: string, offsetWeeks = 0) {
  const from = weekStart(offsetWeeks), to = from + 7 * 86400000;
  return list.filter(m => m.type === "gasto" && (!category || m.category === category))
    .filter(m => { const t = Date.parse(m.date + "T12:00:00"); return t >= from && t < to; })
    .reduce((s, m) => s + m.amount, 0);
}
export function spentToday(list: Movement[]) {
  const t = todayKey();
  return list.filter(m => m.type === "gasto" && m.date === t).reduce((s, m) => s + m.amount, 0);
}

// Dato útil tras anotar: compara la categoría con la semana pasada
export function insightFor(list: Movement[], category: string, sym: string) {
  const now = spentInWeek(list, category, 0);
  const before = spentInWeek(list, category, 1);
  if (before > 0) {
    const pct = Math.round(((now - before) / before) * 100);
    const dir = pct <= 0 ? `${Math.abs(pct)}% menos` : `${pct}% más`;
    return { text: `Llevas ${money(now, sym)} en ${category.toLowerCase()} esta semana, ${dir} que la pasada.`, now, before };
  }
  return { text: `Llevas ${money(now, sym)} en ${category.toLowerCase()} esta semana. Desde la próxima semana, Richy te dirá si vas mejor o peor.`, now, before: 0 };
}

// Categoría sugerida según la hora
export function suggestedCategory(d = new Date()) {
  const h = d.getHours();
  if (h >= 5 && h < 10) return "Café";
  if (h >= 11 && h < 15) return "Almuerzo";
  if (h >= 18 && h < 22) return "Cena";
  return "Otro";
}
export const CATEGORIES = ["Almuerzo", "Café", "Cena", "Transporte", "Súper", "Salidas", "Salud", "Hogar", "Servicios", "Otro"];

// ── Gastos fijos (se anotan solos cada mes) ──
export interface Recurring { id: string; amount: number; category: string; day: number; }
const REC_KEY = "richy_recurring_v1";

export function loadRecurring(): Recurring[] {
  try { return JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch { return []; }
}
export function addRecurring(r: Omit<Recurring, "id">) {
  const list = loadRecurring();
  const item = { ...r, day: Math.min(28, Math.max(1, r.day)), id: Math.random().toString(36).slice(2) };
  list.push(item);
  save(REC_KEY, list);
  return item;
}
export function removeRecurring(id: string) {
  save(REC_KEY, loadRecurring().filter(r => r.id !== id));
}

/** Anota los gastos fijos de este mes cuyo día ya llegó y que aún no se anotaron. Devuelve cuántos anotó. */
export function applyRecurring(now = new Date()) {
  const recs = loadRecurring();
  if (!recs.length) return 0;
  const list = loadMovements();
  const ym = todayKey(now).slice(0, 7);
  let added = 0;
  recs.forEach(r => {
    if (now.getDate() < r.day) return;
    const tag = `${r.id}@${ym}`;
    if (list.some(m => m.recurringTag === tag)) return;
    const date = `${ym}-${String(r.day).padStart(2, "0")}`;
    list.push({ id: Math.random().toString(36).slice(2), type: "gasto", amount: r.amount, category: r.category, date, createdAt: Date.now(), recurringTag: tag });
    added++;
  });
  if (added) save(MOV_KEY, list);
  return added;
}
