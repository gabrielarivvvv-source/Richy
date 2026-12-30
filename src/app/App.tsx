import { useState, useRef, useEffect } from "react";
import { crearCuenta, iniciarSesion, nubeActiva } from "./richy/nube/supabase";
import { Moneda } from "./richy/Moneda";
import { useProgress, currencySymbol, loadMovements, spentInWeek, money, todayKey, applyRecurring } from "./richy/store";
import { StudyTab } from "./richy/study/StudyTab";
import { QuickLog } from "./richy/registro/QuickLog";
import { DayClose } from "./richy/registro/DayClose";
import { FinanzasTab as FinanzasReal } from "./richy/finanzas/FinanzasTab";
import { InvertirTab as InvertirReal } from "./richy/invertir/InvertirTab";
import { computeHealth } from "./richy/finanzas/data";
import {
  Home, TrendingUp, BookOpen, PieChart, Target, Flame, Star, Zap,
  ChevronRight, ArrowUpRight, ArrowDownRight, Lock, CheckCircle, Play,
  Trophy, Wallet, ShoppingBag, Coffee, Car, Utensils, Wifi, Gift,
  User, Settings, Bell, Shield, CreditCard, HelpCircle, MessageCircle,
  X, ChevronDown, AlertTriangle, Lightbulb, Calendar, Heart,
  Plus, Minus, ChevronUp, Award, Map, Gem, BarChart2, Send,
  Sword, DollarSign, Repeat, Clock, BookMarked,
} from "lucide-react";
import {
  PieChart as RechartsPie, Pie, Cell, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, LineChart, Line,
} from "recharts";

// ─── Panther SVG ──────────────────────────────────────────────────────────────
function PantherLogo({ size = 40 }: { size?: number }) {
  // Mascota temporal: la moneda de Richy (la pantera se retomará más adelante)
  return <Moneda size={size * 0.9} mood="neutral" />;
}

function PawPrint({ opacity = 0.06 }: { opacity?: number }) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ opacity }}>
      <ellipse cx="12" cy="10" rx="5" ry="6" fill="#8b5cf6" />
      <ellipse cx="24" cy="7" rx="5" ry="6" fill="#8b5cf6" />
      <ellipse cx="36" cy="10" rx="5" ry="6" fill="#8b5cf6" />
      <ellipse cx="6" cy="22" rx="4" ry="5" fill="#8b5cf6" />
      <ellipse cx="24" cy="32" rx="14" ry="12" fill="#8b5cf6" />
    </svg>
  );
}

function PawBackground() {
  const positions = [
    { top: "8%", left: "82%", rotate: 30, opacity: 0.025 },
    { top: "35%", left: "6%", rotate: -15, opacity: 0.02 },
    { top: "62%", left: "88%", rotate: 20, opacity: 0.025 },
    { top: "80%", left: "20%", rotate: -30, opacity: 0.02 },
  ];
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {positions.map((p, i) => (
        <div key={i} className="absolute" style={{ top: p.top, left: p.left, transform: `rotate(${p.rotate}deg)` }}>
          <PawPrint opacity={p.opacity} />
        </div>
      ))}
    </div>
  );
}

function ClawScratch({ color = "#8b5cf6", opacity = 0.5 }: { color?: string; opacity?: number }) {
  return (
    <svg width="60" height="36" viewBox="0 0 60 36" fill="none" style={{ opacity }}>
      <path d="M4 2 Q8 8 6 18 Q5 26 8 34" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 1 Q19 9 17 20 Q15 29 19 35" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M28 2 Q30 10 28 21 Q26 30 30 35" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 4 Q41 12 39 22 Q37 30 41 34" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function XPBar({ xp, maxXp }: { xp: number; maxXp: number }) {
  const pct = Math.round((xp / maxXp) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg, #8b5cf6, #ec4899)" }} />
      </div>
      <span className="text-xs font-semibold text-muted-foreground" style={{ fontFamily: "DM Mono, monospace" }}>
        {xp}/{maxXp} XP
      </span>
    </div>
  );
}

// ─── ONBOARDING ──────────────────────────────────────────────────────────────
interface OnboardingData {
  name: string; age: string; country: string; situation: string;
  goals: string[]; level: string; income: string;
  savings: string; problems: string[];
}

// Currency-aware ranges por país
const currencyData: Record<string, { currency: string; income: string[]; savings: string[] }> = {
  "México":               { currency: "MXN", income: ["Menos de $8,000", "$8,000 – $20,000", "$20,000 – $45,000", "$45,000 – $100,000", "Más de $100,000"], savings: ["Sin ahorros", "Menos de $10,000", "$10,000 – $50,000", "$50,000 – $200,000", "Más de $200,000"] },
  "Colombia":             { currency: "COP", income: ["Menos de $1.500.000", "$1.500.000 – $3.000.000", "$3.000.000 – $8.000.000", "$8.000.000 – $20.000.000", "Más de $20.000.000"], savings: ["Sin ahorros", "Menos de $1.000.000", "$1.000.000 – $10.000.000", "$10.000.000 – $50.000.000", "Más de $50.000.000"] },
  "Argentina":            { currency: "ARS", income: ["Menos de $100.000", "$100.000 – $300.000", "$300.000 – $800.000", "$800.000 – $2.000.000", "Más de $2.000.000"], savings: ["Sin ahorros", "Menos de $100.000", "$100.000 – $500.000", "$500.000 – $2.000.000", "Más de $2.000.000"] },
  "España":               { currency: "EUR", income: ["Menos de €800", "€800 – €1.500", "€1.500 – €3.000", "€3.000 – €6.000", "Más de €6.000"], savings: ["Sin ahorros", "Menos de €1.000", "€1.000 – €10.000", "€10.000 – €50.000", "Más de €50.000"] },
  "Chile":                { currency: "CLP", income: ["Menos de $400.000", "$400.000 – $800.000", "$800.000 – $2.000.000", "$2.000.000 – $5.000.000", "Más de $5.000.000"], savings: ["Sin ahorros", "Menos de $500.000", "$500.000 – $5.000.000", "$5.000.000 – $20.000.000", "Más de $20.000.000"] },
  "Perú":                 { currency: "PEN", income: ["Menos de S/.1.000", "S/.1.000 – S/.2.500", "S/.2.500 – S/.6.000", "S/.6.000 – S/.15.000", "Más de S/.15.000"], savings: ["Sin ahorros", "Menos de S/.2.000", "S/.2.000 – S/.15.000", "S/.15.000 – S/.60.000", "Más de S/.60.000"] },
  "Venezuela":            { currency: "USD", income: ["Menos de $200", "$200 – $500", "$500 – $1.500", "$1.500 – $4.000", "Más de $4.000"], savings: ["Sin ahorros", "Menos de $500", "$500 – $3.000", "$3.000 – $15.000", "Más de $15.000"] },
  "Ecuador":              { currency: "USD", income: ["Menos de $500", "$500 – $1.200", "$1.200 – $3.000", "$3.000 – $7.000", "Más de $7.000"], savings: ["Sin ahorros", "Menos de $1.000", "$1.000 – $8.000", "$8.000 – $30.000", "Más de $30.000"] },
  "Guatemala":            { currency: "GTQ", income: ["Menos de Q2.000", "Q2.000 – Q5.000", "Q5.000 – Q12.000", "Q12.000 – Q30.000", "Más de Q30.000"], savings: ["Sin ahorros", "Menos de Q3.000", "Q3.000 – Q20.000", "Q20.000 – Q80.000", "Más de Q80.000"] },
  "Cuba":                 { currency: "CUP", income: ["Menos de $3.000", "$3.000 – $8.000", "$8.000 – $20.000", "$20.000 – $50.000", "Más de $50.000"], savings: ["Sin ahorros", "Menos de $5.000", "$5.000 – $30.000", "$30.000 – $100.000", "Más de $100.000"] },
  "Bolivia":              { currency: "BOB", income: ["Menos de Bs.1.500", "Bs.1.500 – Bs.4.000", "Bs.4.000 – Bs.10.000", "Bs.10.000 – Bs.25.000", "Más de Bs.25.000"], savings: ["Sin ahorros", "Menos de Bs.2.000", "Bs.2.000 – Bs.15.000", "Bs.15.000 – Bs.60.000", "Más de Bs.60.000"] },
  "República Dominicana": { currency: "DOP", income: ["Menos de RD$15.000", "RD$15.000 – RD$35.000", "RD$35.000 – RD$80.000", "RD$80.000 – RD$200.000", "Más de RD$200.000"], savings: ["Sin ahorros", "Menos de RD$20.000", "RD$20.000 – RD$100.000", "RD$100.000 – RD$500.000", "Más de RD$500.000"] },
  "Honduras":             { currency: "HNL", income: ["Menos de L5.000", "L5.000 – L12.000", "L12.000 – L30.000", "L30.000 – L80.000", "Más de L80.000"], savings: ["Sin ahorros", "Menos de L8.000", "L8.000 – L50.000", "L50.000 – L200.000", "Más de L200.000"] },
  "Paraguay":             { currency: "PYG", income: ["Menos de ₲1.500.000", "₲1.500.000 – ₲3.500.000", "₲3.500.000 – ₲8.000.000", "₲8.000.000 – ₲20.000.000", "Más de ₲20.000.000"], savings: ["Sin ahorros", "Menos de ₲2.000.000", "₲2.000.000 – ₲15.000.000", "₲15.000.000 – ₲60.000.000", "Más de ₲60.000.000"] },
  "El Salvador":          { currency: "USD", income: ["Menos de $400", "$400 – $900", "$900 – $2.500", "$2.500 – $6.000", "Más de $6.000"], savings: ["Sin ahorros", "Menos de $500", "$500 – $5.000", "$5.000 – $20.000", "Más de $20.000"] },
  "Guatemala":            { currency: "GTQ", income: ["Menos de Q3.000", "Q3.000 – Q7.000", "Q7.000 – Q15.000", "Q15.000 – Q40.000", "Más de Q40.000"], savings: ["Sin ahorros", "Menos de Q5.000", "Q5.000 – Q25.000", "Q25.000 – Q100.000", "Más de Q100.000"] },
  "Nicaragua":            { currency: "NIO", income: ["Menos de C$5.000", "C$5.000 – C$12.000", "C$12.000 – C$30.000", "C$30.000 – C$80.000", "Más de C$80.000"], savings: ["Sin ahorros", "Menos de C$8.000", "C$8.000 – C$50.000", "C$50.000 – C$200.000", "Más de C$200.000"] },
  "Costa Rica":           { currency: "CRC", income: ["Menos de ₡300.000", "₡300.000 – ₡700.000", "₡700.000 – ₡1.800.000", "₡1.800.000 – ₡5.000.000", "Más de ₡5.000.000"], savings: ["Sin ahorros", "Menos de ₡500.000", "₡500.000 – ₡4.000.000", "₡4.000.000 – ₡15.000.000", "Más de ₡15.000.000"] },
  "Panamá":               { currency: "PAB", income: ["Menos de $600", "$600 – $1.500", "$1.500 – $4.000", "$4.000 – $10.000", "Más de $10.000"], savings: ["Sin ahorros", "Menos de $1.000", "$1.000 – $8.000", "$8.000 – $40.000", "Más de $40.000"] },
  "Uruguay":              { currency: "UYU", income: ["Menos de $15.000", "$15.000 – $35.000", "$35.000 – $80.000", "$80.000 – $200.000", "Más de $200.000"], savings: ["Sin ahorros", "Menos de $20.000", "$20.000 – $150.000", "$150.000 – $600.000", "Más de $600.000"] },
  "Puerto Rico":          { currency: "USD", income: ["Menos de $1.000", "$1.000 – $2.500", "$2.500 – $5.500", "$5.500 – $12.000", "Más de $12.000"], savings: ["Sin ahorros", "Menos de $2.000", "$2.000 – $15.000", "$15.000 – $60.000", "Más de $60.000"] },
};
const defaultCurrency = { currency: "USD", income: ["Menos de $500", "$500 – $1.500", "$1.500 – $4.000", "$4.000 – $10.000", "Más de $10.000"], savings: ["Sin ahorros", "Menos de $1.000", "$1.000 – $8.000", "$8.000 – $40.000", "Más de $40.000"] };

function generatePlan(data: OnboardingData) {
  const phases: { icon: string; title: string; desc: string; weeks: string }[] = [];
  if (data.problems.includes("spending") || data.problems.includes("impulse"))
    phases.push({ icon: "💸", title: "Fase 1 — Controla tus gastos", desc: "Identifica y elimina gastos innecesarios. Activa los detectores de Richy.", weeks: "Semanas 1–4" });
  if (data.savings === "Sin ahorros" || data.problems.includes("save"))
    phases.push({ icon: "🛡️", title: "Fase 2 — Fondo de emergencia", desc: "Ahorra el equivalente a 3 meses de tus gastos esenciales.", weeks: "Meses 1–3" });
  if (data.goals.includes("invest") || data.goals.includes("retire"))
    phases.push({ icon: "📈", title: "Fase 3 — Primera inversión", desc: "Aprende los tipos de inversión de tu país y empieza con montos pequeños.", weeks: "Mes 3 en adelante" });
  phases.push({ icon: "🏆", title: "Fase Final — Patrimonio libre", desc: "Activos que generan dinero sin que trabajes.", weeks: "Año 2 en adelante" });
  return phases;
}

// Pantera que se asoma desde distintas esquinas/bordes
const peekPositions = [
  // paso 0 — esquina inferior derecha, asomándose hacia arriba
  { style: { position: "fixed" as const, bottom: -20, right: -10, transform: "scaleX(-1)" }, rotate: 0 },
  // paso 1 — esquina inferior izquierda
  { style: { position: "fixed" as const, bottom: -20, left: -10 }, rotate: 0 },
  // paso 2 — borde derecho, mitad de pantalla
  { style: { position: "fixed" as const, right: -30, top: "38%", transform: "rotate(90deg)" }, rotate: 0 },
  // paso 3 — esquina superior derecha asomándose hacia abajo
  { style: { position: "fixed" as const, top: -20, right: -10, transform: "rotate(180deg) scaleX(-1)" }, rotate: 0 },
  // paso 4 — borde izquierdo
  { style: { position: "fixed" as const, left: -30, top: "42%", transform: "rotate(-90deg)" }, rotate: 0 },
  // paso 5 — esquina superior izquierda
  { style: { position: "fixed" as const, top: -20, left: -10, transform: "rotate(180deg)" }, rotate: 0 },
  // paso 6 — inferior centro
  { style: { position: "fixed" as const, bottom: -18, left: "50%", transform: "translateX(-50%)" }, rotate: 0 },
];

function PeekingPanther({ step }: { step: number }) {
  const pos = peekPositions[step % peekPositions.length];
  return (
    <div style={{ ...pos.style, zIndex: 5, pointerEvents: "none" }}>
      <PantherLogo size={110} />
    </div>
  );
}

// ─── PANTHER FACE SVG ─────────────────────────────────────────────────────────
function PantherFaceSVG({ eyeOpen }: { eyeOpen: boolean }) {
  return (
    null
  );
}

// ─── WELCOME SCREEN ───────────────────────────────────────────────────────────
// ─── SPLASH SCREEN ────────────────────────────────────────────────────────────
function SplashScreen({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(false);
  const [out, setOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 120);
    const t2 = setTimeout(() => setOut(true), 1800);
    const t3 = setTimeout(() => onDone(), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        background: "#06030f",
        opacity: out ? 0 : 1,
        transition: "opacity 0.42s ease",
        zIndex: 9999,
      }}
    >
      <PawBackground />
      <h1
        style={{
          fontFamily: "'Manrope', sans-serif",
          fontSize: "3.25rem",
          fontWeight: 800,
          letterSpacing: "0.18em",
          color: "#ffffff",
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 0.7s ease, transform 0.7s cubic-bezier(0.32,0.72,0,1)",
          position: "relative",
          zIndex: 1,
          margin: 0,
        }}
      >
        RICHY
      </h1>
    </div>
  );
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [btnPressed, setBtnPressed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  function handleStart() {
    setBtnPressed(true);
    setTimeout(() => setLeaving(true), 140);
    setTimeout(() => onStart(), 520);
  }

  const curve = "cubic-bezier(0.32, 0.72, 0, 1)";

  return (
    <div
      className="fixed inset-0 select-none overflow-hidden flex flex-col items-center"
      style={{
        fontFamily: "'Manrope', sans-serif",
        background: "#06030f",
        opacity: leaving ? 0 : 1,
        transition: "opacity 0.38s ease",
      }}
    >
      <PawBackground />

      {/* Soft purple bloom — lives behind the panther, not around it */}
      <div style={{
        position: "absolute",
        top: "18%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "500px",
        height: "500px",
        background: "radial-gradient(circle, rgba(88,28,220,0.11) 0%, rgba(60,10,160,0.05) 45%, transparent 70%)",
        filter: "blur(56px)",
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
        transition: `opacity 1.1s ease 0.2s`,
      }} />

      {/* ── Vertical rhythm ── */}
      <div style={{ flex: "1.1 0 0" }} />

      {/* Panther — free-floating, no container */}
      <div style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(28px) scale(0.97)",
        transition: `opacity 0.9s ease 0.05s, transform 1s ${curve} 0.05s`,
        zIndex: 1,
        display: "flex",
        justifyContent: "center",
        width: "100%",
      }}>
        <Moneda size={200} mood="feliz" />
      </div>

      <div style={{ flex: "0 0 40px" }} />

      {/* Brand name */}
      <div style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: `opacity 0.7s ease 0.25s, transform 0.7s ${curve} 0.25s`,
        zIndex: 1,
        textAlign: "center",
      }}>
        <h1 style={{
          fontSize: "1.875rem",
          fontWeight: 700,
          letterSpacing: "-0.8px",
          color: "#ffffff",
          lineHeight: 1,
          margin: 0,
        }}>
          Richy
        </h1>
      </div>

      <div style={{ flex: "0 0 12px" }} />

      {/* Tagline */}
      <div style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: `opacity 0.7s ease 0.36s, transform 0.7s ${curve} 0.36s`,
        zIndex: 1,
        textAlign: "center",
      }}>
        <p style={{
          fontSize: "0.7rem",
          fontWeight: 400,
          color: "rgba(255,255,255,0.28)",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          margin: 0,
        }}>
          Tu dinero, bajo control
        </p>
      </div>

      <div style={{ flex: "1.8 0 0" }} />

      {/* CTA */}
      <div style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: `opacity 0.6s ease 0.5s, transform 0.6s ${curve} 0.5s`,
        zIndex: 1,
        paddingBottom: "max(env(safe-area-inset-bottom, 0px) + 48px, 56px)",
        display: "flex",
        justifyContent: "center",
      }}>
        <button
          onClick={handleStart}
          style={{
            width: "160px",
            height: "46px",
            borderRadius: "23px",
            background: btnPressed
              ? "#5b21b6"
              : "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)",
            color: "#fff",
            fontWeight: 500,
            fontSize: "0.875rem",
            letterSpacing: "0.03em",
            border: "1px solid rgba(167,139,250,0.15)",
            cursor: "pointer",
            boxShadow: btnPressed ? "none" : "0 2px 20px rgba(109,40,217,0.3)",
            transform: btnPressed ? "scale(0.95)" : "scale(1)",
            transition: "all 0.13s ease",
            fontFamily: "'Manrope', sans-serif",
          }}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

// ─── ONBOARDING FLOW ─────────────────────────────────────────────────────────

// ─── Shared step header ───────────────────────────────────────────────────────
function OnboardHeader({ step, total, onBack }: { step: number; total: number; onBack: () => void }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "52px 20px 20px", flexShrink: 0, position: "relative", zIndex: 1 }}>
        <button onClick={onBack} style={{ width: "36px", height: "36px", borderRadius: "12px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronDown className="w-4 h-4 text-white" style={{ transform: "rotate(90deg)" }} />
        </button>
        <span style={{ fontSize: "0.8rem", color: "#9c8ab8" }}>{step} de {total}</span>
        <div style={{ width: 36 }} />
      </div>
      <div style={{ margin: "0 20px 0", height: "3px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", flexShrink: 0, position: "relative", zIndex: 1 }}>
        <div style={{ height: "100%", width: `${(step / total) * 100}%`, background: "linear-gradient(90deg,#6d28d9,#8b5cf6)", borderRadius: "99px", transition: "width 0.4s ease" }} />
      </div>
    </>
  );
}

// Shared styles
const OB_BG = { background: "#06030f", fontFamily: "'Manrope', sans-serif" } as const;
const OB_SEL = { background: "rgba(109,40,217,0.18)", border: "1.5px solid rgba(124,58,237,0.6)" } as const;
const OB_DEF = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" } as const;
const OB_BTN_BASE: React.CSSProperties = { width: "100%", height: "54px", borderRadius: "16px", fontWeight: 600, fontSize: "0.95rem", color: "#fff", border: "none", transition: "all 0.15s ease", fontFamily: "'Manrope', sans-serif" };
const OB_BOTTOM: React.CSSProperties = { flexShrink: 0, padding: "16px 20px", paddingBottom: "max(calc(env(safe-area-inset-bottom) + 28px), 36px)", background: "linear-gradient(to top,#06030f 65%,transparent)", position: "relative", zIndex: 1 };

function Onboarding({ onComplete }: { onComplete: (data: OnboardingData) => void }) {
  type OBStep = "name" | "country" | "goals" | "experience" | "priority" | "account" | "register" | "login";
  const [step, setStep] = useState<OBStep>("name");
  const [userName, setUserName] = useState("");
  const [country, setCountry] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [priority, setPriority] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");

  const STEP_ORDER: OBStep[] = ["name", "country", "goals", "experience", "priority", "account"];
  const STEP_NUM: Partial<Record<OBStep, number>> = { name: 1, country: 2, goals: 3, experience: 4, priority: 5, account: 6, register: 6, login: 6 };
  const TOTAL = 6;

  function goBack() {
    if (step === "register" || step === "login") { setAuthError(""); setAuthInfo(""); setStep("account"); return; }
    const i = STEP_ORDER.indexOf(step);
    if (i > 0) setStep(STEP_ORDER[i - 1]);
  }

  function finish() {
    const levelMap: Record<string, string> = { debt: "basic", starting: "zero", "has-income": "basic", saves: "mid", invests: "mid", strategy: "advanced" };
    const goalsMap: Record<string, string> = { save: "emergency", organize: "organize", invest: "invest", debt: "debt", wealth: "wealth" };
    const problemsMap: Record<string, string> = { debt: "debt", save: "save", spending: "spending", income: "noplan", invest: "fear", goals: "noplan" };
    onComplete({
      name: userName.trim() || "Usuario",
      age: "",
      country,
      situation: "employed",
      goals: goals.map(g => goalsMap[g] ?? g),
      level: levelMap[experience] ?? "basic",
      income: "",
      savings: experience === "starting" ? "Sin ahorros" : "",
      problems: priority ? [problemsMap[priority] ?? priority] : ["noplan"],
    });
  }

  async function submitAuth(mode: "register" | "login") {
    setAuthError(""); setAuthInfo(""); setAuthBusy(true);
    const r = mode === "register"
      ? await crearCuenta(regEmail.trim(), regPassword, userName.trim())
      : await iniciarSesion(regEmail.trim(), regPassword);
    setAuthBusy(false);
    if (!r.ok) { setAuthError(r.error); return; }
    if (mode === "register" && r.confirmar) { setAuthInfo("Te enviamos un correo para confirmar tu cuenta. Puedes seguir usando Richy mientras tanto."); setTimeout(finish, 2500); return; }
    finish();
  }

  const n = STEP_NUM[step] ?? 0;

  // ── Name ──
  if (step === "name") {
    const valid = userName.trim().length >= 2;
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 flex flex-col px-5 pt-6" style={{ position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿Cómo te llamas?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "28px" }}>Así Richy puede personalizarse para ti.</p>
          <input
            autoFocus
            type="text"
            value={userName}
            onChange={e => setUserName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && valid) setStep("country"); }}
            placeholder="Escribe tu nombre"
            style={{
              width: "100%", height: "54px", borderRadius: "14px", padding: "0 18px",
              background: "rgba(255,255,255,0.05)",
              border: `1.5px solid ${userName.length > 0 ? "rgba(109,40,217,0.55)" : "rgba(255,255,255,0.09)"}`,
              color: "#fff", fontSize: "1rem", outline: "none", caretColor: "#a78bfa",
              fontFamily: "'Manrope', sans-serif", boxSizing: "border-box",
              transition: "border-color 0.15s ease",
            }}
          />
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={!valid} onClick={() => setStep("country")} style={{ ...OB_BTN_BASE, cursor: valid ? "pointer" : "default", background: valid ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: valid ? 1 : 0.4, boxShadow: valid ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>Continuar</button>
        </div>
      </div>
    );
  }

  // ── Country ──
  if (step === "country") {
    const opts = [
      { flag: "🇬🇹", label: "Guatemala", value: "Guatemala" },
      { flag: "🇳🇮", label: "Nicaragua", value: "Nicaragua" },
      { flag: "🇲🇽", label: "México", value: "México" },
      { flag: "🇨🇷", label: "Costa Rica", value: "Costa Rica" },
      { flag: "🇵🇦", label: "Panamá", value: "Panamá" },
      { flag: "🇺🇸", label: "Estados Unidos", value: "Estados Unidos" },
      { flag: "🌎", label: "Otro", value: "Otro" },
    ];
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 overflow-y-auto px-5 pt-6" style={{ scrollbarWidth: "none", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿De qué país eres?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "24px" }}>Personalizamos Richy para tu economía local.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "120px" }}>
            {opts.map(o => (
              <button key={o.value} onClick={() => setCountry(o.value)} style={{ width: "100%", padding: "16px 18px", borderRadius: "14px", textAlign: "left", display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", transition: "all 0.12s ease", ...(country === o.value ? OB_SEL : OB_DEF) }}>
                <span style={{ fontSize: "1.4rem", lineHeight: 1 }}>{o.flag}</span>
                <span style={{ fontSize: "0.95rem", fontWeight: 500, color: country === o.value ? "#ede8f5" : "#b8aed0", flex: 1 }}>{o.label}</span>
                {country === o.value && <CheckCircle className="w-4 h-4" style={{ color: "#a78bfa", flexShrink: 0 }} />}
              </button>
            ))}
          </div>
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={!country} onClick={() => setStep("goals")} style={{ ...OB_BTN_BASE, cursor: country ? "pointer" : "default", background: country ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: country ? 1 : 0.4, boxShadow: country ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>Continuar</button>
        </div>
      </div>
    );
  }

  // ── Goals ──
  if (step === "goals") {
    const opts = [
      { Icon: Wallet, label: "Ahorrar más", value: "save" },
      { Icon: BarChart2, label: "Organizar mis gastos", value: "organize" },
      { Icon: TrendingUp, label: "Aprender a invertir", value: "invest" },
      { Icon: CreditCard, label: "Salir de deudas", value: "debt" },
      { Icon: Trophy, label: "Crear patrimonio", value: "wealth" },
    ];
    function toggleGoal(v: string) { setGoals(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]); }
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 overflow-y-auto px-5 pt-6" style={{ scrollbarWidth: "none", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿Qué quieres lograr con Richy?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "24px" }}>Puedes elegir más de una opción.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "120px" }}>
            {opts.map(o => {
              const sel = goals.includes(o.value);
              return (
                <button key={o.value} onClick={() => toggleGoal(o.value)} style={{ width: "100%", padding: "16px 18px", borderRadius: "14px", textAlign: "left", display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", transition: "all 0.12s ease", ...(sel ? OB_SEL : OB_DEF) }}>
                  <o.Icon className="w-5 h-5" style={{ color: sel ? "#c4b5fd" : "#a78bfa", flexShrink: 0 }} aria-hidden="true" />
                  <span style={{ fontSize: "0.95rem", fontWeight: 500, color: sel ? "#ede8f5" : "#b8aed0", flex: 1 }}>{o.label}</span>
                  <div style={{ width: "22px", height: "22px", borderRadius: "7px", flexShrink: 0, background: sel ? "#6d28d9" : "transparent", border: `2px solid ${sel ? "#a78bfa" : "rgba(255,255,255,0.18)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {sel && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={goals.length === 0} onClick={() => setStep("experience")} style={{ ...OB_BTN_BASE, cursor: goals.length > 0 ? "pointer" : "default", background: goals.length > 0 ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: goals.length > 0 ? 1 : 0.4, boxShadow: goals.length > 0 ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>Continuar</button>
        </div>
      </div>
    );
  }

  // ── Experience ──
  if (step === "experience") {
    const opts = [
      { label: "Tengo deudas y quiero salir de ellas", value: "debt" },
      { label: "Estoy empezando", value: "starting" },
      { label: "Tengo ingresos pero no me organizo", value: "has-income" },
      { label: "Ya ahorro regularmente", value: "saves" },
      { label: "Ya invierto", value: "invests" },
      { label: "Quiero mejorar mi estrategia", value: "strategy" },
    ];
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 overflow-y-auto px-5 pt-6" style={{ scrollbarWidth: "none", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿Cómo describirías tu situación financiera?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "24px" }}>Sin juicios. Solo para adaptar tu experiencia.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "120px" }}>
            {opts.map(o => (
              <button key={o.value} onClick={() => setExperience(o.value)} style={{ width: "100%", padding: "16px 18px", borderRadius: "14px", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", cursor: "pointer", transition: "all 0.12s ease", ...(experience === o.value ? OB_SEL : OB_DEF) }}>
                <span style={{ fontSize: "0.95rem", fontWeight: 500, color: experience === o.value ? "#ede8f5" : "#b8aed0" }}>{o.label}</span>
                {experience === o.value && <CheckCircle className="w-4 h-4" style={{ color: "#a78bfa", flexShrink: 0 }} />}
              </button>
            ))}
          </div>
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={!experience} onClick={() => setStep("priority")} style={{ ...OB_BTN_BASE, cursor: experience ? "pointer" : "default", background: experience ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: experience ? 1 : 0.4, boxShadow: experience ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>Continuar</button>
        </div>
      </div>
    );
  }

  // ── Priority ──
  if (step === "priority") {
    const opts = [
      { label: "Pagar mis deudas", value: "debt" },
      { label: "Ahorrar", value: "save" },
      { label: "Gastar mejor", value: "spending" },
      { label: "Aumentar mis ingresos", value: "income" },
      { label: "Invertir", value: "invest" },
      { label: "Crear metas financieras", value: "goals" },
    ];
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 overflow-y-auto px-5 pt-6" style={{ scrollbarWidth: "none", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿Qué quieres mejorar primero?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "24px" }}>Tu prioridad define por dónde empieza Richy.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "120px" }}>
            {opts.map(o => (
              <button key={o.value} onClick={() => setPriority(o.value)} style={{ width: "100%", padding: "16px 18px", borderRadius: "14px", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", cursor: "pointer", transition: "all 0.12s ease", ...(priority === o.value ? OB_SEL : OB_DEF) }}>
                <span style={{ fontSize: "0.95rem", fontWeight: 500, color: priority === o.value ? "#ede8f5" : "#b8aed0" }}>{o.label}</span>
                {priority === o.value && <CheckCircle className="w-4 h-4" style={{ color: "#a78bfa", flexShrink: 0 }} />}
              </button>
            ))}
          </div>
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={!priority} onClick={() => setStep("account")} style={{ ...OB_BTN_BASE, cursor: priority ? "pointer" : "default", background: priority ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: priority ? 1 : 0.4, boxShadow: priority ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>Continuar</button>
        </div>
      </div>
    );
  }

  // ── Account ──
  if (step === "account") {
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 flex flex-col px-5 pt-6" style={{ position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>¿Quieres crear una cuenta?</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "32px" }}>Guarda tu progreso y accede desde cualquier dispositivo.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <button onClick={() => setStep("register")} style={{ width: "100%", padding: "18px", borderRadius: "16px", textAlign: "left", display: "flex", alignItems: "center", gap: "16px", cursor: "pointer", background: "rgba(109,40,217,0.14)", border: "1.5px solid rgba(124,58,237,0.4)", transition: "all 0.12s ease" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(109,40,217,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User className="w-5 h-5" style={{ color: "#a78bfa" }} />
              </div>
              <div>
                <p style={{ fontSize: "0.95rem", fontWeight: 600, color: "#fff", marginBottom: "2px" }}>Crear mi cuenta</p>
                <p style={{ fontSize: "0.8rem", color: "#9c8ab8" }}>Guarda tu perfil y metas</p>
              </div>
            </button>
            <button onClick={finish} style={{ width: "100%", padding: "18px", borderRadius: "16px", textAlign: "left", display: "flex", alignItems: "center", gap: "16px", cursor: "pointer", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", transition: "all 0.12s ease" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ChevronRight className="w-5 h-5" style={{ color: "#9c8ab8" }} />
              </div>
              <div>
                <p style={{ fontSize: "0.95rem", fontWeight: 600, color: "#c4b9d8", marginBottom: "2px" }}>Continuar sin registrarme</p>
                <p style={{ fontSize: "0.8rem", color: "#9c8ab8" }}>Explora la app sin cuenta</p>
              </div>
            </button>
            {nubeActiva && (
              <button onClick={() => setStep("login")} style={{ background: "none", border: "none", color: "#a78bfa", fontSize: "0.9rem", fontWeight: 600, padding: "14px", cursor: "pointer" }}>
                Ya tengo cuenta · Iniciar sesión
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Register ──
  if (step === "register" || step === "login") {
    const isLogin = step === "login";
    const valid = regEmail.includes("@") && regPassword.length >= 6 && !authBusy;
    const fields: { label: string; value: string; setter: (v: string) => void; type: string; placeholder: string }[] = [
      { label: "Correo electrónico", value: regEmail, setter: setRegEmail, type: "email", placeholder: "correo@ejemplo.com" },
      { label: "Contraseña", value: regPassword, setter: setRegPassword, type: "password", placeholder: "Mínimo 6 caracteres" },
    ];
    return (
      <div className="fixed inset-0 flex flex-col max-w-md mx-auto" style={OB_BG}>
        <PawBackground />
        <OnboardHeader step={n} total={TOTAL} onBack={goBack} />
        <div className="flex-1 overflow-y-auto px-5 pt-6" style={{ scrollbarWidth: "none", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", letterSpacing: "-0.4px", marginBottom: "6px" }}>{isLogin ? "Bienvenido de vuelta." : `Crea tu cuenta, ${userName.trim()}.`}</h2>
          <p style={{ fontSize: "0.85rem", color: "#9c8ab8", marginBottom: "28px" }}>{isLogin ? "Entra con tu correo y contraseña." : "Solo toma un momento."}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", paddingBottom: "120px" }}>
            {fields.map(f => (
              <div key={f.label}>
                <p style={{ fontSize: "0.75rem", color: "#9c8ab8", marginBottom: "8px", letterSpacing: "0.05em", textTransform: "uppercase" }}>{f.label}</p>
                <input type={f.type} value={f.value} onChange={e => f.setter(e.target.value)} placeholder={f.placeholder}
                  style={{ width: "100%", height: "52px", borderRadius: "14px", padding: "0 16px", background: "rgba(255,255,255,0.05)", border: `1.5px solid ${f.value.length > 0 ? "rgba(109,40,217,0.5)" : "rgba(255,255,255,0.09)"}`, color: "#fff", fontSize: "0.95rem", outline: "none", caretColor: "#a78bfa", fontFamily: "'Manrope', sans-serif", boxSizing: "border-box" }} />
              </div>
            ))}
            {authError && <p role="alert" style={{ fontSize: "0.85rem", color: "#fca5a5", background: "rgba(239,68,68,0.12)", borderRadius: "12px", padding: "12px 14px" }}>{authError}</p>}
            {authInfo && <p style={{ fontSize: "0.85rem", color: "#86efac", background: "rgba(16,185,129,0.12)", borderRadius: "12px", padding: "12px 14px" }}>{authInfo}</p>}
          </div>
        </div>
        <div style={OB_BOTTOM}>
          <button disabled={!valid} onClick={() => submitAuth(isLogin ? "login" : "register")} style={{ ...OB_BTN_BASE, cursor: valid ? "pointer" : "default", background: valid ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.06)", opacity: valid ? 1 : 0.4, boxShadow: valid ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>{authBusy ? "Un momento…" : isLogin ? "Iniciar sesión" : "Crear cuenta"}</button>
        </div>
      </div>
    );
  }

  return null;
}


// ─── DATA ─────────────────────────────────────────────────────────────────────
const spendingData = [
  { name: "Comida", value: 3200, budget: 4000, color: "#8b5cf6" },
  { name: "Transporte", value: 1800, budget: 2500, color: "#10b981" },
  { name: "Café", value: 900, budget: 800, color: "#f59e0b" },
  { name: "Compras", value: 2400, budget: 2000, color: "#ec4899" },
  { name: "Servicios", value: 1200, budget: 1500, color: "#06b6d4" },
  { name: "Entret.", value: 750, budget: 1000, color: "#f97316" },
];
const monthlyData = [
  { month: "Ene", ingresos: 28000, gastos: 18000 },
  { month: "Feb", ingresos: 28000, gastos: 20000 },
  { month: "Mar", ingresos: 30000, gastos: 17000 },
  { month: "Abr", ingresos: 28000, gastos: 22000 },
  { month: "May", ingresos: 32000, gastos: 19000 },
  { month: "Jun", ingresos: 34000, gastos: 16250 },
];
const investmentData = [
  { month: "Ene", value: 12000 }, { month: "Feb", value: 13200 },
  { month: "Mar", value: 12800 }, { month: "Abr", value: 14500 },
  { month: "May", value: 15200 }, { month: "Jun", value: 17800 },
];
const transactions = [
  { name: "Mercado Libre", amount: -850, date: "Hoy", category: "Compras", icon: ShoppingBag, color: "#ec4899" },
  { name: "Depósito nómina", amount: 34000, date: "Hoy", category: "Ingreso", icon: Wallet, color: "#10b981" },
  { name: "Starbucks", amount: -120, date: "Ayer", category: "Café", icon: Coffee, color: "#f59e0b" },
  { name: "Uber", amount: -280, date: "Ayer", category: "Transporte", icon: Car, color: "#8b5cf6" },
  { name: "Netflix", amount: -219, date: "15 jun", category: "Servicios", icon: Wifi, color: "#06b6d4" },
];
const holdings = [
  { name: "CETES 28D", amount: 25000, ret: 11.2, pos: true, badge: "Bajo riesgo" },
  { name: "S&P 500 ETF", amount: 42000, ret: 8.7, pos: true, badge: "Moderado" },
  { name: "BIVA MXN", amount: 15000, ret: -2.1, pos: false, badge: "Acciones" },
  { name: "Fondo GBM+", amount: 18500, ret: 14.3, pos: true, badge: "Alto rend." },
];
const goals = [
  { emoji: "🛡️", title: "Fondo de Emergencia", target: 97500, current: 31000, color: "#10b981", deadline: "Dic 2025", prob: 82 },
  { emoji: "✈️", title: "Viaje a Japón", target: 45000, current: 12800, color: "#06b6d4", deadline: "Mar 2026", prob: 67 },
  { emoji: "🏠", title: "Enganche casa", target: 500000, current: 47250, color: "#f59e0b", deadline: "Ene 2028", prob: 54 },
];

// ─── Salud Financiera (antes Índice Magnate, ahora más sobrio) ───────────────
function FinancialHealth({ score, parts }: { score: number; parts: { label: string; val: number }[] }) {
  const r = 44; const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#ef4444";
  const label = score >= 70 ? "Saludable" : score >= 40 ? "En desarrollo" : "Requiere atención";
  return (
    <div className="flex items-center gap-5">
      <div className="relative w-24 h-24 flex-shrink-0">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={r} stroke="rgba(139,92,246,0.12)" strokeWidth="8" fill="none" />
          <circle cx="48" cy="48" r={r} stroke={color} strokeWidth="8" fill="none"
            strokeDasharray={`${dash} ${circ}`} strokeDashoffset={circ * 0.25}
            strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black text-foreground">{score}</span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <div className="flex-1">
        <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-wider">Salud financiera</p>
        <p className="text-base font-bold text-foreground mb-3" style={{ color }}>{label}</p>
        <div className="space-y-2">
          {parts.map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-20">{item.label}</span>
              <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(139,92,246,0.15)" }}>
                <div className="h-full rounded-full" style={{ width: `${item.val}%`, background: color }} />
              </div>
              <span className="text-xs text-muted-foreground w-6 text-right">{item.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Constante de estilo de card premium — usado en todas las secciones
const card = {
  background: "#0d0920",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "14px",
} as const;

const cardElevated = {
  background: "#110e24",
  border: "1px solid rgba(255,255,255,0.09)",
  borderRadius: "14px",
} as const;

// ─── TAB: INICIO ─────────────────────────────────────────────────────────────
function HomeTab({ userData, streak, xp, sym, movVersion, dayClosedToday, onLog, onDayClose }: {
  userData: OnboardingData | null; streak: number; xp: number; sym: string; movVersion: number;
  dayClosedToday: boolean; onLog: () => void; onDayClose: () => void;
}) {
  const movements = loadMovements(); void movVersion;
  const weekSpent = spentInWeek(movements);
  const health = computeHealth(movements);
  const loggedToday = movements.some(m => m.date === todayKey());
  const monthIncome = movements.filter(m => m.type === "ingreso" && m.date.startsWith(todayKey().slice(0, 7))).reduce((t, m) => t + m.amount, 0);
  const isEvening = new Date().getHours() >= 18;
  const noSavings = !userData?.savings || userData.savings === "Sin ahorros";
  const country = userData?.country ?? "México";
  const currency = currencyData[country]?.currency ?? "MXN";
  const income = userData?.income ?? "";
  const savings = userData?.savings ?? "";
  const hasProblem = (id: string) => userData?.problems?.includes(id) ?? false;
  const hasGoal = (id: string) => userData?.goals?.includes(id) ?? false;

  // Derive a financial health score from onboarding answers
  let score = 40;
  if (!noSavings) score += 15;
  if (savings.includes("200") || savings.includes("000.000")) score += 10;
  if (!hasProblem("spending") && !hasProblem("impulse")) score += 10;
  if (!hasProblem("debt2")) score += 10;
  if (hasGoal("invest") || hasGoal("retire")) score += 5;
  if (userData?.level === "mid" || userData?.level === "advanced") score += 10;
  score = Math.min(score, 95);

  // Derive first step recommendation
  const firstAction = hasProblem("debt2")
    ? "Registra tus deudas actuales para que Richy calcule el mejor plan de pago"
    : noSavings
    ? "Registra tu primer ingreso para empezar a construir tu historial financiero"
    : hasProblem("spending")
    ? "Registra un gasto de hoy para que Richy identifique patrones"
    : "Conecta o registra tu primera cuenta para ver tu patrimonio real";

  const insightText = hasProblem("debt2")
    ? `Eliminar deudas antes de invertir puede ahorrarte miles en intereses. Richy te ayudará a priorizar cuál atacar primero según su tasa.`
    : noSavings
    ? `Comenzar desde cero es perfectamente válido. ${income ? `Con tu ingreso de ${income}, si` : "Si"} destinas el 10% al ahorro desde hoy, en 12 meses tendrás una base real.`
    : `Tu situación de partida es sólida. El siguiente paso es registrar tus movimientos para que Richy pueda darte análisis precisos y no estimaciones.`;

  return (
    <div className="space-y-3 pt-1">
      {/* Cierre del día */}
      {!dayClosedToday && (
        <button onClick={onDayClose} className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left"
          style={{ background: isEvening ? "rgba(124,58,237,0.18)" : "rgba(255,255,255,0.03)", border: `1px solid ${isEvening ? "rgba(167,139,250,0.5)" : "rgba(255,255,255,0.06)"}` }}>
          <Moneda size={36} mood="pensando" />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: "#ede8f5" }}>{isEvening ? "Cierra tu día en 10 segundos" : "Cierre del día"}</p>
            <p className="text-xs" style={{ color: "#9c8ab8" }}>¿Gastaste algo hoy? También cuenta para tu racha.</p>
          </div>
          <ChevronRight className="w-4 h-4" style={{ color: "#9c8ab8" }} />
        </button>
      )}

      {/* Patrimonio — estado honesto */}
      <div className="rounded-2xl px-6 pt-8 pb-6 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #110926 0%, #0e0720 100%)", border: "1px solid rgba(124,58,237,0.2)" }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-24 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)", filter: "blur(20px)" }} />

        <p className="text-xs uppercase tracking-widest mb-3 relative" style={{ color: "#9c8ab8", letterSpacing: "0.12em" }}>
          Patrimonio neto
        </p>

        {/* If no data yet, show honest empty state */}
        <div className="flex items-baseline gap-3 mb-1 relative">
          <span className="font-bold" style={{
            fontSize: "2.6rem", letterSpacing: "-1.5px",
            fontFamily: "'Manrope', sans-serif",
            color: noSavings ? "#9c8ab8" : "#ede8f5",
          }}>
            {noSavings ? "—" : savings}
          </span>
        </div>
        <p className="text-xs mb-6 relative" style={{ color: "#9c8ab8" }}>
          {noSavings
            ? "Registra tus cuentas para ver tu patrimonio real"
            : `Ahorros declarados en ${currency} · pendiente de verificar`}
        </p>

        <div className="grid grid-cols-2 gap-3 relative">
          <div className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-xs mb-1.5" style={{ color: "#9c8ab8" }}>Ingresos este mes</p>
            <p className="text-sm font-semibold" style={{ color: monthIncome || income ? "#ede8f5" : "#9c8ab8", fontFamily: "'Manrope', sans-serif" }}>
              {monthIncome ? money(monthIncome, sym) : income || "No registrado"}
            </p>
          </div>
          <div className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-xs mb-1.5" style={{ color: "#9c8ab8" }}>Gastos esta semana</p>
            <p className="text-sm font-semibold" style={{ color: weekSpent > 0 ? "#ede8f5" : "#9c8ab8", fontFamily: "'Manrope', sans-serif" }}>
              {weekSpent > 0 ? money(weekSpent, sym) : "Sin movimientos"}
            </p>
          </div>
        </div>

        {/* Setup CTA */}
        <button onClick={onLog} className="w-full mt-4 py-3 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background: "rgba(124,58,237,0.25)", border: "1px solid rgba(124,58,237,0.4)" }}>
          {movements.length > 0 ? "+ Anotar gasto" : "+ Registrar primer movimiento"}
        </button>
      </div>

      {/* Salud financiera */}
      <div className="rounded-2xl p-5" style={card}>
        <p className="text-xs uppercase tracking-widest mb-4" style={{ color: "#9c8ab8", letterSpacing: "0.1em" }}>
          Salud financiera
        </p>
        {health ? (
          <>
            <FinancialHealth score={health.score} parts={health.parts} />
            <p className="text-xs mt-3" style={{ color: "#9c8ab8" }}>Calculada con tus movimientos de las últimas dos semanas.</p>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0" style={{ border: "8px solid rgba(139,92,246,0.15)" }}>
              <span className="text-lg font-black" style={{ color: "#9c8ab8" }}>—</span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "#c8bfe0" }}>
              Anota tus gastos al menos 5 días y Richy calculará tu salud financiera con datos reales.
            </p>
          </div>
        )}
      </div>

      {/* Perspectiva Richy — personalizada */}
      <div className="rounded-2xl p-5" style={{ ...card, borderColor: "rgba(124,58,237,0.15)" }}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: "rgba(124,58,237,0.2)" }}>
            <TrendingUp className="w-3 h-3 text-primary" />
          </div>
          <p className="text-xs font-medium uppercase tracking-widest" style={{ color: "#9c8ab8" }}>Perspectiva Richy</p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: "#c8bfe0" }}>{insightText}</p>
      </div>

      {/* Primer paso */}
      <div className="rounded-2xl p-5" style={card}>
        <p className="text-xs uppercase tracking-widest mb-4" style={{ color: "#9c8ab8", letterSpacing: "0.1em" }}>Tu primer paso</p>
        <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)" }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "rgba(124,58,237,0.2)" }}>
            <Target className="w-4 h-4 text-primary" />
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "#c8bfe0" }}>{firstAction}</p>
        </div>

        {/* Acciones del día */}
        <div className="mt-4 space-y-3">
          {[
            { text: "Completa tu primer lección financiera", done: false },
            { text: "Registra al menos un ingreso o gasto", done: loggedToday },
            { text: "Revisa tu plan financiero personalizado", done: false },
          ].map((a, i) => (
            <div key={i} className="flex items-center gap-3 py-1">
              <div className="w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0" style={{ borderColor: "rgba(255,255,255,0.15)" }} />
              <p className="text-sm" style={{ color: "#ede8f5" }}>{a.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Metas del usuario */}
      {userData?.goals && userData.goals.length > 0 && (
        <div className="rounded-2xl p-5" style={card}>
          <p className="text-xs uppercase tracking-widest mb-4" style={{ color: "#9c8ab8", letterSpacing: "0.1em" }}>Tus metas</p>
          <div className="space-y-3">
            {userData.goals.slice(0, 3).map((goalId, i) => {
              const labels: Record<string, string> = {
                emergency: "Fondo de emergencia",
                invest: "Empezar a invertir",
                debt: "Salir de deudas",
                home: "Comprar propiedad",
                retire: "Retiro anticipado",
                organize: "Organizar mis gastos",
                wealth: "Crear patrimonio",
                travel: "Proyecto o viaje",
                other_goal: "Meta personalizada",
              };
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#7c3aed" }} />
                  <p className="text-sm flex-1" style={{ color: "#ede8f5" }}>{labels[goalId] ?? goalId}</p>
                  <span className="text-xs" style={{ color: "#9c8ab8" }}>Por definir</span>
                </div>
              );
            })}
          </div>
          <button className="w-full mt-4 py-2.5 rounded-xl text-xs font-semibold transition-all"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#a89bc4" }}>
            Configurar metas con montos y fechas
          </button>
        </div>
      )}

      {/* Progreso personal */}
      <div className="rounded-2xl p-5" style={card}>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs uppercase tracking-widest" style={{ color: "#9c8ab8", letterSpacing: "0.1em" }}>Progreso</p>
          <div className="flex items-center gap-1.5">
            <Flame className="w-3 h-3" style={{ color: "#f97316" }} />
            <span className="text-xs" style={{ color: "#f97316" }}>{streak} día{streak !== 1 ? "s" : ""}</span>
          </div>
        </div>
        <div className="space-y-3.5">
          {[
            { label: "Perfil completado", pct: 100, val: "Listo" },
            { label: "Nivel — Pantera Novata", pct: Math.min(Math.round((xp / 500) * 100), 100), val: `${xp} / 500 XP` },
          ].map((item, i) => (
            <div key={i}>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs" style={{ color: "#a89bc4" }}>{item.label}</span>
                <span className="text-xs" style={{ color: item.pct === 100 ? "#22c55e" : "#9c8ab8" }}>{item.val}</span>
              </div>
              <div className="h-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                <div className="h-full rounded-full" style={{ width: `${item.pct}%`, background: item.pct === 100 ? "#22c55e" : "#7c3aed" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actividad — vacía */}
      <div className="rounded-2xl p-5" style={card}>
        <p className="text-xs uppercase tracking-widest mb-4" style={{ color: "#9c8ab8", letterSpacing: "0.1em" }}>Actividad reciente</p>
        <div className="flex flex-col items-center py-6 gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.04)" }}>
            <Wallet className="w-5 h-5" style={{ color: "#9c8ab8" }} />
          </div>
          <p className="text-sm text-center" style={{ color: "#9c8ab8" }}>
            Aún no hay movimientos registrados.<br />Empieza registrando un ingreso o gasto.
          </p>
          <button onClick={onLog} className="px-5 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ background: "#7c3aed" }}>
            + Agregar movimiento
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: FINANZAS ───────────────────────────────────────────────────────────
function FinanzasTab() {
  const [sub, setSub] = useState("resumen");
  const total = spendingData.reduce((a, b) => a + b.value, 0);
  const totalBudget = spendingData.reduce((a, b) => a + b.budget, 0);
  const overBudget = spendingData.reduce((a, b) => a + Math.max(0, b.value - b.budget), 0);
  const overCats = spendingData.filter(c => c.value > c.budget).map(c => c.name).join(" y ");
  const detectors = [
    { emoji: "☕", title: "Gastos Hormiga", desc: "Pequeños gastos que suman mucho", amount: "$2,340/mes", alert: true },
    { emoji: "🛒", title: "Compras Impulsivas", desc: "3 compras no planeadas este mes", amount: "$1,850", alert: true },
    { emoji: "📱", title: "Suscripciones", desc: "Netflix, Spotify, iCloud, Disney+", amount: "$628/mes", alert: false },
    { emoji: "📊", title: "Categoría excesiva", desc: "Compras 20% sobre tu presupuesto", amount: "$2,400", alert: true },
  ];
  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex gap-1 p-1 rounded-2xl" style={{ background: "rgba(45,22,84,0.6)" }}>
        {["resumen", "presupuesto", "análisis", "alertas"].map(s => (
          <button key={s} onClick={() => setSub(s)}
            className="flex-1 py-2 rounded-xl text-xs font-black capitalize transition-all"
            style={{
              background: sub === s ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "transparent",
              color: sub === s ? "white" : "#9c8ab8",
            }}>{s}</button>
        ))}
      </div>

      {sub === "resumen" && (
        <>
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-xs text-muted-foreground font-semibold mb-1">Gastos de junio</p>
            <p className="text-3xl font-black text-foreground">${total.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mb-3">de ${totalBudget.toLocaleString()} presupuestados</p>
            <div className="h-2.5 rounded-full bg-secondary overflow-hidden mb-1">
              <div className="h-full rounded-full" style={{ width: `${Math.min((total/totalBudget)*100,100)}%`, background: total > totalBudget ? "#ef4444" : "#10b981" }} />
            </div>
            {overBudget > 0
              ? <p className="text-xs text-red-400 font-bold">{overCats} se pasaron por ${overBudget.toLocaleString()}</p>
              : <p className="text-xs text-emerald-400 font-bold">Vas dentro de tu presupuesto</p>}
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-4">Por categoría</p>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie><Pie data={spendingData} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3} dataKey="value">
                    {spendingData.map((e) => <Cell key={`cell-${e.name}`} fill={e.color} />)}
                  </Pie></RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5">
                {spendingData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground flex-1">{item.name}</span>
                    <span className="text-xs font-black text-foreground">${item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {sub === "presupuesto" && (
        <div className="space-y-3">
          {spendingData.map((cat, i) => {
            const budget = cat.budget;
            const pct = Math.min((cat.value / budget) * 100, 100);
            const over = cat.value > budget;
            return (
              <div key={i} className="bg-card rounded-2xl p-4 border border-border">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-black text-foreground">{cat.name}</span>
                  <span className={`text-xs font-bold ${over ? "text-red-400" : "text-emerald-400"}`}>
                    ${cat.value.toLocaleString()} / ${budget.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: over ? "#ef4444" : cat.color }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {sub === "análisis" && (
        <>
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-3">Ingresos vs Gastos</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={4}>
                  <XAxis dataKey="month" tick={{ fill: "#9c8ab8", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: "#1c0d3a", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 12, color: "#f0e6ff", fontSize: 11 }} />
                  <Bar key="bar-ingresos" dataKey="ingresos" name="Ingresos" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar key="bar-gastos" dataKey="gastos" name="Gastos" fill="#ec4899" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-1">Patrimonio Neto</p>
            <div className="grid grid-cols-3 gap-3 mt-3">
              <div className="text-center"><p className="text-lg font-black text-emerald-400">$147,250</p><p className="text-xs text-muted-foreground">Activos</p></div>
              <div className="text-center"><p className="text-lg font-black text-red-400">-$24,000</p><p className="text-xs text-muted-foreground">Pasivos</p></div>
              <div className="text-center"><p className="text-lg font-black text-primary">$123,250</p><p className="text-xs text-muted-foreground">Neto</p></div>
            </div>
          </div>
        </>
      )}

      {sub === "alertas" && (
        <div className="space-y-3">
          <div className="rounded-2xl p-3 border border-red-500/30 bg-red-500/8">
            <p className="text-xs font-black text-red-400 tracking-widest mb-2">🚨 DETECTORES ACTIVOS</p>
          </div>
          {detectors.map((d, i) => (
            <div key={i} className="bg-card rounded-2xl p-4 border border-border flex items-start gap-3">
              <span className="text-2xl">{d.emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-black text-foreground">{d.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{d.desc}</p>
                <p className={`text-sm font-black mt-1 ${d.alert ? "text-red-400" : "text-foreground"}`}>{d.amount}</p>
              </div>
              {d.alert && <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── TAB: METAS ──────────────────────────────────────────────────────────────
function MetasTab() {
  const [userGoals, setUserGoals] = useState<Array<{
    id: string; emoji: string; title: string; target: number; current: number;
    color: string; deadline: string;
  }>>(() => {
    // Cargar las metas guardadas en este dispositivo
    try {
      const saved = JSON.parse(localStorage.getItem("richy_goals_v1") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  // Guardar cada vez que cambien
  useEffect(() => {
    try { localStorage.setItem("richy_goals_v1", JSON.stringify(userGoals)); } catch { /* sin almacenamiento */ }
  }, [userGoals]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", target: "", deadline: "", emoji: "🎯" });

  const emojiOpts = ["🎯","🏠","✈️","🛡️","🚗","🎓","💍","🌴","📈","💰"];

  function addGoal() {
    if (!form.title || !form.target) return;
    setUserGoals(prev => [...prev, {
      id: Date.now().toString(),
      emoji: form.emoji,
      title: form.title,
      target: Number(form.target.replace(/,/g, "")),
      current: 0,
      color: ["#7c3aed","#10b981","#06b6d4","#f59e0b","#ef4444"][prev.length % 5],
      deadline: form.deadline || "Sin fecha",
    }]);
    setForm({ title: "", target: "", deadline: "", emoji: "🎯" });
    setShowForm(false);
  }

  if (showForm) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => setShowForm(false)} className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <ChevronDown className="w-4 h-4 rotate-90" style={{ color: "#9c8ab8" }} />
          </button>
          <h2 className="text-base font-bold text-white">Nueva meta financiera</h2>
        </div>

        {/* Emoji picker */}
        <div>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#9c8ab8" }}>Ícono</p>
          <div className="flex gap-2 flex-wrap">
            {emojiOpts.map(e => (
              <button key={e} onClick={() => setForm(f => ({ ...f, emoji: e }))}
                className="w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all"
                style={{ background: form.emoji === e ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.05)", border: `1.5px solid ${form.emoji === e ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.08)"}` }}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#9c8ab8" }}>Nombre de la meta</p>
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Ej: Fondo de emergencia"
            className="w-full rounded-xl px-4 py-3.5 text-white text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: `1.5px solid ${form.title ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.08)"}`, caretColor: "#7c3aed", fontFamily: "'Manrope', sans-serif" }} />
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#9c8ab8" }}>Monto objetivo</p>
          <input value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))}
            placeholder="Ej: 50000"
            type="number"
            className="w-full rounded-xl px-4 py-3.5 text-white text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: `1.5px solid ${form.target ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.08)"}`, caretColor: "#7c3aed", fontFamily: "'Manrope', sans-serif" }} />
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "#9c8ab8" }}>Fecha objetivo (opcional)</p>
          <input value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
            placeholder="Ej: Dic 2025"
            className="w-full rounded-xl px-4 py-3.5 text-white text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", caretColor: "#7c3aed", fontFamily: "'Manrope', sans-serif" }} />
        </div>

        <button onClick={addGoal} disabled={!form.title || !form.target}
          className="w-full py-4 rounded-2xl font-bold text-white text-base mt-2"
          style={{ background: form.title && form.target ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "rgba(255,255,255,0.05)", opacity: form.title && form.target ? 1 : 0.4, boxShadow: form.title && form.target ? "0 4px 20px rgba(109,40,217,0.35)" : "none" }}>
          Crear meta
        </button>
      </div>
    );
  }

  if (userGoals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
          style={{ background: "rgba(124,58,237,0.12)", border: "1.5px solid rgba(124,58,237,0.25)" }}>
          <Target className="w-9 h-9" style={{ color: "#7c3aed" }} />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Aún no has creado una meta</h3>
        <p className="text-sm mb-8 max-w-xs" style={{ color: "#9c8ab8", lineHeight: 1.6 }}>
          Define hacia dónde quieres llevar tu dinero. Una meta concreta es el primer paso hacia la libertad financiera.
        </p>
        <button onClick={() => setShowForm(true)}
          className="w-full max-w-xs py-4 rounded-2xl font-bold text-white text-base"
          style={{ background: "linear-gradient(135deg,#6d28d9,#7c3aed)", boxShadow: "0 4px 20px rgba(109,40,217,0.35)" }}>
          Crear mi primera meta
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {userGoals.map(g => {
        const pct = g.target > 0 ? Math.round((g.current / g.target) * 100) : 0;
        return (
          <div key={g.id} className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-start gap-3 mb-3">
              <span className="text-2xl">{g.emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-white">{g.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Calendar className="w-3 h-3" style={{ color: "#9c8ab8" }} />
                  <p className="text-xs" style={{ color: "#9c8ab8" }}>Meta: {g.deadline}</p>
                </div>
              </div>
            </div>
            <div className="flex justify-between text-xs mb-1.5">
              <span style={{ color: "#9c8ab8" }}>${g.current.toLocaleString()}</span>
              <span className="font-bold text-white">{pct}%</span>
              <span style={{ color: "#9c8ab8" }}>${g.target.toLocaleString()}</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden mb-3" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${g.color},${g.color}99)` }} />
            </div>
            <div className="flex gap-2">
              <div className="flex-1 rounded-xl p-2.5 text-center" style={{ background: g.color + "15", border: `1px solid ${g.color}25` }}>
                <p className="text-xs font-bold" style={{ color: g.color }}>${(g.target - g.current).toLocaleString()} restante</p>
              </div>
              <button className="px-4 rounded-xl text-xs font-bold text-white" style={{ background: `linear-gradient(135deg,${g.color},${g.color}aa)` }}>
                + Aportar
              </button>
            </div>
          </div>
        );
      })}
      <button onClick={() => setShowForm(true)} className="w-full rounded-2xl p-4 flex items-center justify-center gap-2 text-sm font-bold transition-colors"
        style={{ border: "1.5px dashed rgba(124,58,237,0.35)", color: "#7c3aed" }}>
        <Plus className="w-4 h-4" /> Nueva meta
      </button>
    </div>
  );
}

// ─── TAB: INVERTIR ───────────────────────────────────────────────────────────
function InvertirTab() {
  const [sub, setSub] = useState("portfolio");
  const [savings, setSavings] = useState(2000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(10);
  const projected = Math.round(savings * 12 * ((Math.pow(1 + rate / 100, years) - 1) / (rate / 100)));
  const simData = Array.from({ length: years }, (_, i) => ({
    year: `Año ${i + 1}`,
    value: Math.round(savings * 12 * ((Math.pow(1 + rate / 100, i + 1) - 1) / (rate / 100))),
  }));

  return (
    <div className="space-y-4">
      <div className="flex gap-1 p-1 rounded-2xl" style={{ background: "rgba(45,22,84,0.6)" }}>
        {["portfolio", "simulador", "riesgo"].map(s => (
          <button key={s} onClick={() => setSub(s)}
            className="flex-1 py-2 rounded-xl text-xs font-black capitalize transition-all"
            style={{ background: sub === s ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "transparent", color: sub === s ? "white" : "#9c8ab8" }}>
            {s}
          </button>
        ))}
      </div>

      {sub === "portfolio" && (
        <>
          <div className="relative rounded-3xl p-5 overflow-hidden"
            style={{ background: "linear-gradient(135deg,#064e3b,#059669,#10b981)" }}>
            <div className="absolute top-2 right-4 opacity-15"><PawPrint opacity={1} /></div>
            <p className="text-emerald-200 text-xs font-semibold mb-1">Portafolio total</p>
            <h2 className="text-3xl font-black text-white mb-1">$100,500</h2>
            <div className="flex items-center gap-2 mb-3">
              <ArrowUpRight className="w-4 h-4 text-emerald-300" />
              <span className="text-emerald-300 font-black text-sm">+$8,700 este mes (+9.48%)</span>
            </div>
            <div className="h-20">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={investmentData}>
                  <defs>
                    <linearGradient id="grad-portfolio" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area key="area-portfolio" type="monotone" dataKey="value" stroke="#ffffff" strokeWidth={2} fill="url(#grad-portfolio)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-3">
            {holdings.map((h, i) => (
              <div key={i} className="bg-card rounded-2xl p-4 border border-border flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-foreground">{h.name}</p>
                    <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{h.badge}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">${h.amount.toLocaleString()}</p>
                </div>
                <span className={`text-sm font-black ${h.pos ? "text-emerald-400" : "text-red-400"}`}>
                  {h.pos ? "+" : ""}{h.ret}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {sub === "simulador" && (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-4">Simulador de Interés Compuesto</p>
            {[
              { label: "Ahorro mensual", val: savings, setter: setSavings, min: 500, max: 20000, step: 500, fmt: (v: number) => `$${v.toLocaleString()}` },
              { label: "Años", val: years, setter: setYears, min: 1, max: 30, step: 1, fmt: (v: number) => `${v} años` },
              { label: "Rendimiento anual", val: rate, setter: setRate, min: 1, max: 20, step: 1, fmt: (v: number) => `${v}%` },
            ].map((s, i) => (
              <div key={i} className="mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-muted-foreground font-semibold">{s.label}</span>
                  <span className="text-xs font-black text-primary">{s.fmt(s.val)}</span>
                </div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={s.val}
                  onChange={e => s.setter(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ accentColor: "#8b5cf6", background: `linear-gradient(to right, #8b5cf6 ${((s.val - s.min) / (s.max - s.min)) * 100}%, #2d1654 0)` }} />
              </div>
            ))}
            <div className="rounded-2xl p-4 text-center mt-2" style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.2),rgba(168,85,247,0.2))" }}>
              <p className="text-xs text-muted-foreground mb-1">Tendrías al final</p>
              <p className="text-3xl font-black text-primary">${projected.toLocaleString()}</p>
              <p className="text-xs text-emerald-400 font-bold mt-1">
                vs ${(savings * 12 * years).toLocaleString()} sin invertir
              </p>
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-3">Proyección</p>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simData}>
                  <defs>
                    <linearGradient id="grad-simulator" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fill: "#9c8ab8", fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(years / 4)} />
                  <YAxis hide />
                  <Area key="area-simulator" type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} fill="url(#grad-simulator)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {sub === "riesgo" && (
        <div className="space-y-3">
          <div className="bg-card rounded-2xl p-4 border border-border">
            <p className="text-sm font-black text-foreground mb-3">Tu perfil de riesgo</p>
            <div className="flex items-center gap-3 p-3 rounded-xl mb-3" style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)" }}>
              <span className="text-3xl">🎯</span>
              <div>
                <p className="text-sm font-black text-accent">Moderado</p>
                <p className="text-xs text-muted-foreground">Buscas balance entre crecimiento y seguridad</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-black tracking-widest mb-3">RADAR DE RIESGO</p>
            <div className="space-y-2">
              {[
                { label: "Renta variable", pct: 60, color: "#8b5cf6" },
                { label: "Renta fija", pct: 30, color: "#10b981" },
                { label: "Efectivo", pct: 10, color: "#f59e0b" },
              ].map((r, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24">{r.label}</span>
                  <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${r.pct}%`, backgroundColor: r.color }} />
                  </div>
                  <span className="text-xs font-black" style={{ color: r.color }}>{r.pct}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card rounded-2xl p-4 border border-border space-y-2">
            <p className="text-sm font-black text-foreground mb-3">Escenarios futuros</p>
            {[
              { label: "Optimista (15%/año)", val: "$1,234,000", color: "#10b981" },
              { label: "Base (10%/año)", val: "$765,000", color: "#8b5cf6" },
              { label: "Conservador (6%/año)", val: "$420,000", color: "#f59e0b" },
            ].map((sc, i) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-xl" style={{ background: sc.color + "10" }}>
                <span className="text-xs text-muted-foreground">{sc.label}</span>
                <span className="text-sm font-black" style={{ color: sc.color }}>{sc.val}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TAB: APRENDE ─────────────────────────────────────────────────────────────
// ─── EDUCATION DATA ──────────────────────────────────────────────────────────
type QuizType = "multi" | "tf";
interface LessonQuiz { type: QuizType; question: string; options: string[]; correct: number; }
interface LessonData {
  id: string; title: string; xp: number; duration: string;
  story: string; character: string;
  explain: string;
  example: string;
  quiz: LessonQuiz;
  tip: string;
}
interface LearningPath {
  id: string; title: string; subtitle: string; color: string; icon: string; gradient: string;
  lessons: LessonData[];
}

const learningPaths: LearningPath[] = [
  {
    id: "fundamentos", title: "Fundamentos del dinero", subtitle: "El punto de partida", color: "#7c3aed",
    icon: "💡", gradient: "linear-gradient(135deg,#3b0764,#6d28d9)",
    lessons: [
      { id: "f1", title: "¿Qué es el dinero?", xp: 20, duration: "2 min",
        character: "Carlos, 24 años, acaba de recibir su primer sueldo de $18,000 y no sabe qué hacer con él.",
        story: "Carlos cobró su primer sueldo. Emocionado, compró ropa, salió a cenar y le prestó a un amigo. A los 10 días: $0. Ninguna emergencia, ningún ahorro, ningún plan.",
        explain: "El dinero es una herramienta de intercambio. No es bueno ni malo — depende de cómo lo usas. La mayoría lo trata como un fin: algo para gastar. Los que construyen riqueza lo tratan como un medio: algo para hacer trabajar.",
        example: "Carlos gana $18,000/mes. Si gasta todo: en 30 años habrá ganado $6.48 millones y tendrá $0. Si ahorra el 20% e invierte al 10% anual: tendrá $4.1 millones acumulados.",
        quiz: { type: "multi", question: "¿Cómo tratan el dinero las personas que construyen riqueza?", options: ["Como algo para gastar", "Como un medio para hacerlo trabajar", "Como una fuente de estrés", "Como algo que guardar bajo el colchón"], correct: 1 },
        tip: "Hoy mismo, escribe en tu teléfono: ¿para qué quiero el dinero? Una respuesta clara cambia tus decisiones automáticamente." },
      { id: "f2", title: "Ingresos vs gastos", xp: 20, duration: "3 min",
        character: "Valentina, 28 años, gana bien pero siempre llega con lo justo al fin de mes.",
        story: "Valentina gana $35,000 al mes. Tiene buen trabajo, viste bien, sale los fines de semana — pero nunca le sobra nada. Su problema no es el ingreso. Es el flujo.",
        explain: "El flujo de efectivo es la diferencia entre lo que entra y lo que sale. Puede ser positivo (ingresos > gastos) o negativo (gastos > ingresos). Puedes ganar mucho y tener flujo negativo. Puedes ganar poco y tener flujo positivo.",
        example: "Valentina: Ingreso $35,000. Renta $10,000 + comida $5,000 + transporte $3,000 + ropa $4,000 + salidas $6,000 + servicios $2,500 + gastos hormiga $4,500 = $35,000. Flujo: $0.",
        quiz: { type: "multi", question: "¿Qué define el flujo de efectivo personal?", options: ["Solo cuánto ganas", "Solo cuánto gastas", "La diferencia entre ingresos y gastos", "Tu saldo bancario"], correct: 2 },
        tip: "Esta semana anota TODOS tus gastos en una nota de teléfono. Solo anótalos — sin juzgar. El primer paso es ver la realidad." },
      { id: "f3", title: "Necesidades vs deseos", xp: 25, duration: "2 min",
        character: "Diego, 31 años, compra cosas que no necesita y después no puede pagar el dentista.",
        story: "Diego compró unos audífonos de $4,500 'porque los necesitaba para trabajar'. Dos meses después, necesitó ir al dentista ($5,000) y no tenía el dinero. Tenía audífonos. No tenía dientes.",
        explain: "Necesidad: algo sin lo cual tu vida o trabajo básico no funciona. Deseo: algo que quieres porque mejora tu comodidad o placer. La frontera entre ambos es donde se pierde la mayoría del dinero.",
        example: "Transporte para llegar al trabajo = necesidad. Uber en lugar de metro para no sudar = deseo. Comida = necesidad. Comida en restaurante de lujo = deseo. Teléfono funcional = necesidad. El modelo más nuevo = deseo.",
        quiz: { type: "multi", question: "¿Cuál de estos es un DESEO disfrazado de necesidad?", options: ["Agua potable", "Internet para trabajar en casa", "El iPhone más nuevo cuando el tuyo funciona bien", "Renta del departamento"], correct: 2 },
        tip: "Antes de cada compra mayor a $500, espera 48 horas. Si después de ese tiempo aún lo necesitas, cómpralo. Eliminarás el 60% de las compras impulsivas." },
      { id: "f4", title: "Mi primer presupuesto", xp: 30, duration: "4 min",
        character: "Sofía, 26 años, quiere controlar su dinero pero no sabe por dónde empezar.",
        story: "Sofía intentó hacer un presupuesto tres veces. Las tres veces lo abandonó al tercer día. El problema: lo hacía demasiado complicado. Un presupuesto efectivo cabe en una servilleta.",
        explain: "Un presupuesto es simplemente un plan para tu dinero antes de que llegue. No es una restricción — es una decisión anticipada. El presupuesto más simple funciona con 3 categorías: necesidades, deseos, ahorro.",
        example: "Ingreso $20,000. Regla 50/30/20: Necesidades $10,000 (renta+comida+transporte). Deseos $6,000 (salidas, ropa, suscripciones). Ahorro $4,000 (fondo de emergencia, inversión). Total: $20,000. Flujo: $0.",
        quiz: { type: "multi", question: "¿Cuál es la función principal de un presupuesto?", options: ["Restringir tus gastos", "Planificar tu dinero antes de que llegue", "Llevar contabilidad perfecta", "Ahorrar todo lo posible"], correct: 1 },
        tip: "Haz tu presupuesto del próximo mes HOY. Solo tres líneas: necesidades, deseos, ahorro. El papel más simple que hagas este mes tendrá el mayor impacto." },
      { id: "f5", title: "Registrar gastos diarios", xp: 25, duration: "3 min",
        character: "Marco, 29 años, siente que el dinero se le evapora sin saber cómo.",
        story: "Marco calculó que con su sueldo debería sobrarle $5,000 al mes. Pero nunca sobraba nada. Decidió anotar cada gasto durante 7 días. Descubrió que gastaba $2,400 en café, snacks y compras pequeñas que nunca contaba.",
        explain: "Los gastos hormiga son pequeños gastos frecuentes que individualmente parecen insignificantes pero en conjunto destruyen tu presupuesto. Son invisibles porque no los percibimos como gastos 'de verdad'.",
        example: "Café diario: $60 × 22 días = $1,320/mes. Snack en OXXO: $45 × 15 días = $675. Agua embotellada: $30 × 22 días = $660. Total invisible: $2,655/mes → $31,860/año. Ese dinero podría ser tu fondo de emergencia en 3 meses.",
        quiz: { type: "tf", question: "Registrar gastos durante 7 días es suficiente para descubrir patrones de consumo que no conocías.", options: ["Verdadero", "Falso"], correct: 0 },
        tip: "Descarga cualquier app gratuita de gastos o usa notas de voz. Durante los próximos 7 días, registra CADA peso que sale de tu bolsillo. No juzgues — solo observa." },
      { id: "f6", title: "Metas financieras básicas", xp: 30, duration: "3 min",
        character: "Ale, 27 años, quiere ahorrar pero no sabe para qué ni cuánto.",
        story: "Ale ahorraba 'lo que podía'. Algunos meses $500, otros $0. Nunca llegaba a ningún lado porque no sabía a dónde iba. Cuando definió una meta concreta — $30,000 para su fondo de emergencia antes de diciembre — ahorró $5,000 en el primer mes.",
        explain: "Una meta financiera sin número y fecha es solo un deseo. Con número y fecha se convierte en un plan. La especificidad activa tu cerebro para tomar decisiones consistentes.",
        example: "Deseo: 'Quiero ahorrar más'. Meta: 'Quiero tener $30,000 en mi fondo de emergencia para el 31 de diciembre'. Si ya tienes $5,000, faltan $25,000 en ~6 meses = $4,167 por mes. Ahora sí tienes un número diario, semanal y mensual.",
        quiz: { type: "multi", question: "¿Cuál es una meta financiera correctamente formulada?", options: ["Ahorrar más este año", "Gastar menos en lujos", "Tener $50,000 en mi fondo de emergencia para junio del año siguiente", "Invertir cuando pueda"], correct: 2 },
        tip: "Escribe tu primera meta financiera ahora: [MONTO] para [PROPÓSITO] antes del [FECHA]. Ponla como fondo de pantalla de tu teléfono." },
      { id: "f7", title: "El valor del tiempo", xp: 30, duration: "3 min",
        character: "Rodrigo, 23 años, dice que aún es joven para preocuparse por el dinero.",
        story: "Rodrigo tiene 23 años. Su amigo Luis tiene 33. Ambos deciden invertir $2,000 al mes al 10% anual. Rodrigo empieza hoy. Luis empieza en 10 años. A los 63, Rodrigo tiene $14.2M. Luis tiene $4.5M. La diferencia: 10 años de espera.",
        explain: "El tiempo es el ingrediente más poderoso de las finanzas. Cada año que esperas para empezar a invertir te cuesta exponencialmente más que el año anterior. A los 23 tienes la ventaja más valiosa: el tiempo.",
        example: "$2,000/mes al 10% anual: empezando a los 23 = $14.2M a los 63. Empezando a los 33 = $4.5M a los 63. Empezando a los 43 = $1.3M a los 63. Cada 10 años de retraso divide tu riqueza final por ~3.",
        quiz: { type: "multi", question: "¿Cuál es el ingrediente más poderoso para construir riqueza?", options: ["Ganar mucho dinero", "Invertir grandes cantidades", "El tiempo", "Elegir las inversiones correctas"], correct: 2 },
        tip: "No esperes tener 'suficiente' para empezar. Empieza con lo que tienes hoy — aunque sea $500. El tiempo que ganas vale más que el monto con que empiezas." },
      { id: "f8", title: "Flujo de efectivo positivo", xp: 35, duration: "4 min",
        character: "Rebeca, 32 años, gana $60,000 al mes pero siempre está estresada por dinero.",
        story: "Rebeca gana más que el 95% de la gente de su edad. Pero tiene créditos, suscripciones que olvidó cancelar, y gastos que crecieron con cada aumento de sueldo. Gana más — y gasta más. Flujo: casi $0.",
        explain: "El flujo de efectivo positivo significa que entra más de lo que sale. Es el estado financiero fundamental. Sin flujo positivo, no hay ahorro, no hay inversión, no hay libertad. El flujo se construye reduciendo gastos, aumentando ingresos, o ambos.",
        example: "Rebeca identifica $15,000 en gastos que puede recortar: cancela 8 suscripciones ($1,800), deja de comer fuera a diario ($4,200), refinancia un crédito ($2,500), elimina gastos hormiga ($3,000), reduce el plan de telefonía ($500). Flujo mensual: +$11,000. Nuevo activo: tiempo.",
        quiz: { type: "tf", question: "Ganar más dinero automáticamente mejora tu flujo de efectivo.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Revisa hoy tus últimos 3 estados de cuenta bancarios. Busca cualquier cargo que ya no recuerdes. Cancela todo lo que no uses activamente. El dinero más fácil de conseguir es el que ya se va sin que lo notes." },
      { id: "f9", title: "Hábitos financieros", xp: 25, duration: "2 min",
        character: "Tomás, 30 años, quiere cambiar sus finanzas pero no sabe qué hábito empezar.",
        story: "Tomás leyó 5 libros de finanzas personales. Sabe perfectamente qué hacer. Pero no lo hace. El problema no es el conocimiento — es la falta de hábitos que automaticen las buenas decisiones.",
        explain: "Un hábito financiero es una acción que haces de manera automática, sin pensar. Los hábitos eliminan la necesidad de fuerza de voluntad. Las personas con excelentes finanzas no tienen más disciplina — tienen mejores sistemas automáticos.",
        example: "Hábito poderoso: cada día 1 del mes, automáticamente se transfieren $3,000 a la cuenta de ahorro antes de que puedas gastarlos. En 12 meses: $36,000 ahorrados sin una sola decisión consciente. En 10 años con inversión: más de $600,000.",
        quiz: { type: "multi", question: "¿Por qué los hábitos financieros son más poderosos que la disciplina?", options: ["Son más difíciles de seguir", "Eliminan la necesidad de fuerza de voluntad", "Solo funcionan para personas ricas", "Requieren mucho tiempo"], correct: 1 },
        tip: "Elige UN solo hábito financiero para implementar esta semana. Solo uno. Ejemplo: revisar tu saldo bancario cada mañana. La consistencia en una acción pequeña genera más resultado que intentar cambiar todo a la vez." },
      { id: "f10", title: "El costo real de las cosas", xp: 30, duration: "3 min",
        character: "Paola, 27 años, compra en mensualidades porque 'así se siente más barato'.",
        story: "Paola compró una laptop de $18,000 en 24 mensualidades sin intereses. Después compró un sofá en $800/mes por 18 meses. Después un teléfono: $600/mes por 24 meses. Ahora debe $2,600/mes durante dos años, en objetos que ya no la emocionan.",
        explain: "El costo real de algo no es su precio — es su precio más el costo de oportunidad. Ese dinero podría haber estado invirtiéndose. Además, las cuotas crean la ilusión de que algo es barato cuando en realidad estás comprometiendo tu flujo futuro.",
        example: "$18,000 hoy VS $750/mes por 24 meses = mismo precio total. Pero si esos $750/mes los hubieras invertido al 10% anual por 2 años: $19,800 + rendimientos. El costo real de esa laptop no es $18,000 — es $18,000 + el crecimiento que perdiste.",
        quiz: { type: "tf", question: "Comprar en mensualidades 'sin intereses' siempre es la decisión financiera más inteligente.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Antes de comprometerte a cualquier mensualidad, pregunta: ¿Puedo pagar esto de contado? Si no puedes, probablemente no deberías comprarlo en ese momento." },
      { id: "f11", title: "Tu patrimonio neto", xp: 35, duration: "4 min",
        character: "Fernando, 35 años, nunca ha calculado cuánto vale realmente.",
        story: "Fernando tiene coche, departamento rentado, ropa de marca y vacaciones en Instagram. Parece rico. Pero cuando calculó su patrimonio neto por primera vez, fue una revelación: activos $45,000 — pasivos $320,000 = patrimonio neto: -$275,000.",
        explain: "Patrimonio neto = activos - pasivos. Activos: lo que tienes (ahorros, inversiones, propiedades, vehículos). Pasivos: lo que debes (hipoteca, deudas, créditos). El patrimonio neto es el número real que mide tu riqueza — no tus gastos ni tu estilo de vida.",
        example: "Fernando: Activos: efectivo $5,000 + inversiones $20,000 + coche $20,000 = $45,000. Pasivos: crédito coche $85,000 + tarjetas $35,000 + préstamo personal $200,000 = $320,000. Patrimonio neto: -$275,000. Su trabajo inmediato: aumentar activos y eliminar pasivos.",
        quiz: { type: "multi", question: "¿Cómo se calcula el patrimonio neto?", options: ["Ingresos menos gastos", "Activos menos pasivos", "Total ahorrado en el año", "Inversiones totales"], correct: 1 },
        tip: "Calcula tu patrimonio neto ahora mismo. Suma todo lo que tienes (ahorros + inversiones + valor de objetos vendibles). Suma todo lo que debes. Resta. Ese número, no tu sueldo, define dónde estás hoy." },
      { id: "f12", title: "La trampa del estilo de vida", xp: 35, duration: "3 min",
        character: "Natalia, 33 años, cada vez que le suben el sueldo también le suben los gastos.",
        story: "Natalia ganó su primer sueldo de $12,000. Ahorra $1,500. Le subieron a $18,000 — ahorra $1,500. Ahora gana $35,000 — ahorra $1,500. Sus gastos crecieron con cada aumento. Este fenómeno tiene nombre: inflación de estilo de vida.",
        explain: "La inflación de estilo de vida ocurre cuando aumentas tus gastos en proporción a tus ingresos, manteniendo el mismo porcentaje de ahorro o ninguno. Es la razón por la que personas de alto ingreso tienen tan poco patrimonio.",
        example: "Natalia a $35,000 con sus gastos actuales ahorra $1,500 (4.3%). Si en lugar de eso hubiera fijado sus gastos en $18,000 cuando ganaba eso, hoy ahorraría $17,000/mes (48.6%). En 5 años: $1.02M ahorrados vs $90,000. La diferencia está en frenar la inflación del estilo de vida.",
        quiz: { type: "multi", question: "¿Qué es la inflación de estilo de vida?", options: ["Cuando la inflación del país afecta tu vida", "Cuando tus gastos aumentan al mismo ritmo que tus ingresos", "Cuando inviertes en activos lujosos", "Cuando tienes demasiadas deudas"], correct: 1 },
        tip: "La próxima vez que te suban el sueldo, decide de antemano: el 50% del aumento extra va directo a ahorro/inversión antes de tocarlo. Vive como si el aumento fuera la mitad de lo que es." },
    ],
  },
  {
    id: "ahorro", title: "Ahorro inteligente", subtitle: "Construye tu base", color: "#10b981",
    icon: "🏦", gradient: "linear-gradient(135deg,#064e3b,#059669)",
    lessons: [
      { id: "a1", title: "Por qué ahorrar", xp: 20, duration: "2 min",
        character: "Simón, 25 años, dice que ahorrará cuando gane más.",
        story: "Simón gana $15,000. 'Con esto no se puede ahorrar.' A los 30 gana $25,000. 'Aún no es suficiente.' A los 35 gana $40,000 y tiene deudas de $200,000. El mejor momento para empezar era ayer. El segundo mejor momento es ahora.",
        explain: "El ahorro no depende de cuánto ganas — depende de cuánto guardas. El hábito de ahorrar se forma con montos pequeños. Una persona que ahorra el 15% de $10,000 tiene mejor disciplina financiera que quien ahorra 0% de $100,000.",
        example: "Simón a 25 ahorra $1,500/mes (10%). En 10 años, sin invertir: $180,000. Con inversión al 8% anual: $271,000. A los 35 ya tiene una base real. Si espera hasta los 35 para empezar: necesita ahorrar $3,800/mes para llegar al mismo punto a los 45.",
        quiz: { type: "tf", question: "El mejor momento para empezar a ahorrar es cuando ganas más dinero.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Esta semana abre una cuenta de ahorro separada de tu cuenta de gastos. Deposita $500 — aunque sea eso. El hábito importa más que el monto inicial." },
      { id: "a2", title: "Fondo de emergencia", xp: 30, duration: "3 min",
        character: "Carmen, 29 años, tuvo que sacar dinero de su inversión cuando se enfermó.",
        story: "Carmen llevaba 2 años invirtiendo en CETES. Construyó $80,000. Entonces le diagnosticaron algo que requirió cirugía: $45,000. Tuvo que vender su inversión y perder los rendimientos. Todo porque no tenía fondo de emergencia.",
        explain: "El fondo de emergencia es tu colchón financiero. No es para vacaciones ni para aprovechar ofertas — es exclusivamente para imprevistos: pérdida de empleo, enfermedades, reparaciones urgentes. Sin él, cualquier crisis destruye tus ahorros e inversiones.",
        example: "Si tus gastos mensuales esenciales son $12,000: fondo mínimo = $36,000 (3 meses). Fondo ideal = $72,000 (6 meses). Construirlo ahorrando $3,000/mes: mínimo en 12 meses, ideal en 24. Mientras lo construyes, mantenlo en CETES 28 días (11% anual, liquidez inmediata).",
        quiz: { type: "multi", question: "¿Para qué sirve exclusivamente el fondo de emergencia?", options: ["Aprovechar oportunidades de inversión", "Imprevistos como pérdida de empleo o enfermedad", "Vacaciones planeadas", "Compras grandes"], correct: 1 },
        tip: "Calcula tus gastos mensuales esenciales. Multiplica por 3. Ese es tu primer objetivo de ahorro. Abre una cuenta separada y etiquétala 'EMERGENCIAS — NO TOCAR'." },
      { id: "a3", title: "Regla 50/30/20", xp: 25, duration: "3 min",
        character: "Luisa, 28 años, quiere un presupuesto simple que realmente pueda seguir.",
        story: "Luisa intentó presupuestos con 15 categorías. Duró una semana. Luego probó la regla 50/30/20. Seis meses después, ahorra consistentemente por primera vez en su vida.",
        explain: "50% necesidades (renta, comida, transporte, servicios básicos). 30% deseos (salidas, entretenimiento, ropa, restaurantes). 20% ahorro e inversión. Si tu situación lo requiere, ajusta: 60/20/20 o 50/20/30. Lo que no se negocia es el 20% de ahorro.",
        example: "Ingreso neto: $25,000. Necesidades (50%): $12,500 → renta $7,000 + comida $3,000 + transporte $2,500. Deseos (30%): $7,500 → salidas $3,000 + ropa $2,000 + suscripciones $1,000 + varios $1,500. Ahorro (20%): $5,000 → fondo emergencia $2,500 + inversión $2,500.",
        quiz: { type: "multi", question: "En la regla 50/30/20, ¿qué porcentaje mínimo debe ir al ahorro?", options: ["10%", "15%", "20%", "30%"], correct: 2 },
        tip: "Aplica la regla 50/30/20 a tu ingreso de este mes. Si los porcentajes no funcionan con tu realidad, ajústalos — pero mantén siempre al menos un 10% de ahorro sin importar qué." },
      { id: "a4", title: "Ahorrar sin dejar de vivir", xp: 25, duration: "3 min",
        character: "Ricardo, 26 años, intentó ahorrar siendo muy restrictivo y lo abandonó en 3 semanas.",
        story: "Ricardo decidió no salir, no gastar en nada, comer solo en casa. Duró 3 semanas y luego explotó: gastó en 2 días lo que había ahorrado en 3 semanas. El ahorro extremo no funciona — el ahorro sostenible sí.",
        explain: "El ahorro efectivo no requiere privarte de todo. Requiere diferenciar qué gastos te dan verdadera satisfacción de cuáles son automáticos e inconscientes. Optimiza los gastos inconscientes — no los que genuinamente disfrutan.",
        example: "Ricardo revisó sus gastos: canceló 3 suscripciones que casi no usaba (-$450/mes), redujo sus salidas de 4 a 2 por fin de semana pero eligió mejores lugares (-$1,500/mes), cocinó en casa 4 días a la semana (-$800/mes). Resultado: $2,750/mes ahorrados sin sentirse privado.",
        quiz: { type: "tf", question: "La manera más efectiva de ahorrar es eliminar todos los gastos de placer y entretenimiento.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Identifica tus 3 gastos más grandes. Para cada uno, pregunta: ¿este gasto me da satisfacción real o es automático? Optimiza los automáticos, protege los que genuinamente disfrutas." },
      { id: "a5", title: "Automatizar el ahorro", xp: 30, duration: "2 min",
        character: "Elena, 31 años, ahorra 'lo que sobra' y nunca sobra nada.",
        story: "Elena tiene buenas intenciones. Cada mes piensa: 'Este mes sí ahorro.' Pero el dinero se gasta solo. Un mes decidió probar algo diferente: el mismo día que llega su nómina, automáticamente se transfieren $4,000 a otra cuenta. Llevará 8 meses sin fallar.",
        explain: "El ahorro automático funciona porque elimina la decisión. No dependes de tu fuerza de voluntad ni de 'lo que sobre'. El dinero nunca llega a tu cuenta principal — no lo ves, no lo gastas. Es el método más efectivo probado en finanzas del comportamiento.",
        example: "Elena: Nómina día 1 = $30,000. Transferencia automática día 1 = $6,000 (20%) a cuenta de ahorro. Vive con $24,000. En 12 meses: $72,000 ahorrados + rendimientos. Sin una sola decisión activa de ahorro.",
        quiz: { type: "multi", question: "¿Por qué el ahorro automático es más efectivo que ahorrar manualmente?", options: ["Genera más rendimientos", "Elimina la necesidad de fuerza de voluntad", "Solo funciona con ingresos altos", "Requiere disciplina constante"], correct: 1 },
        tip: "Esta semana configura una transferencia automática de al menos el 10% de tu ingreso para el día en que recibes tu pago. El mejor ahorro es el que no ves." },
      { id: "a6", title: "Cuentas de ahorro e instrumentos", xp: 30, duration: "3 min",
        character: "Arturo, 33 años, guarda su ahorro en la misma cuenta de gastos y siempre 'desaparece'.",
        story: "Arturo ahorraba en su cuenta de débito. El dinero 'ahorrado' y el dinero 'para gastar' estaban mezclados. Resultado: cuando veía un buen número en la app, gastaba más. Su ahorro vivía en la misma cuenta que sus impulsos.",
        explain: "Separar tu dinero por función es uno de los cambios más poderosos que puedes hacer. Cuenta de gastos: tu presupuesto mensual. Cuenta de ahorro: fondo de emergencia (alta liquidez). Cuenta de inversión: largo plazo. Cada peso tiene una función clara.",
        example: "CETES directo: 11.2% anual, $100 mínimo, liquidez en 24h. Cuenta de ahorro bancaria: 4-8% anual, liquidez inmediata. Debajo del colchón: 0% y riesgo. La diferencia entre CETES y colchón en $50,000 durante 5 años: $31,000 en rendimientos vs $0.",
        quiz: { type: "multi", question: "¿Dónde debería estar guardado tu fondo de emergencia?", options: ["En efectivo en casa", "En la misma cuenta de gastos", "En una cuenta separada con alta liquidez", "Invertido en acciones"], correct: 2 },
        tip: "Separa hoy tu dinero en al menos dos cuentas: una para gastos del mes y una para ahorro. Si pueden ser en bancos diferentes, mejor — reduce la tentación de moverlo." },
      { id: "a7", title: "La inflación y tu ahorro", xp: 25, duration: "3 min",
        character: "Marta, 40 años, tiene $200,000 guardados en una cuenta que no genera intereses.",
        story: "Marta tardó 8 años en ahorrar $200,000. Los tiene en una cuenta de débito que genera 0% de interés. La inflación en México promedia 5-6% anual. Cada año que pasa, esos $200,000 compran menos cosas. Su ahorro silenciosamente se encoge.",
        explain: "La inflación es el aumento gradual de los precios. Si tu dinero no crece al menos al ritmo de la inflación, estás perdiendo poder adquisitivo. $100,000 de hoy equivaldrán a menos compras en 10 años si no los haces crecer.",
        example: "Marta tiene $200,000 hoy. Con inflación del 5% anual y 0% de rendimiento: en 10 años equivalen a $122,782 de poder adquisitivo actual. Con CETES al 11%: crecen a $568,123 en términos nominales — muy por encima de la inflación. Diferencia: $445,341.",
        quiz: { type: "tf", question: "Si tu ahorro está en una cuenta al 3% anual y la inflación es del 6%, tu dinero está creciendo en términos reales.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Revisa hoy si tu ahorro está en una cuenta con rendimiento. Si está en ceros, muévelo a CETES Directo esta semana. Es gratis, gubernamental y rinde más del 10% anual." },
      { id: "a8", title: "Retos de ahorro", xp: 30, duration: "2 min",
        character: "Sergio, 24 años, quiere hacer el ahorro más divertido y motivador.",
        story: "Sergio aprendió finanzas pero le costaba mantener el hábito. Un amigo le propuso el reto del centavo: el día 1 ahorras $1, el día 2 ahorras $2, el día 3 ahorras $3... En 365 días ahorraste $66,795. Sergio terminó el reto y siguió.",
        explain: "Los retos de ahorro funcionan porque gamifican el proceso. Dan estructura, metas diarias y un sentido de progreso visible. No son la estrategia principal — son el entrenamiento para construir el músculo del ahorro.",
        example: "Reto 52 semanas: semana 1 ahorras $52, semana 2 $104, semana 3 $156... semana 52 ahorras $2,704. Total al año: $72,852. Reto $500 fijos: $500/mes × 12 = $6,000. Reto 1%: ahorra 1% más de tu ingreso cada trimestre hasta llegar al 20%.",
        quiz: { type: "multi", question: "¿Cuál es el principal beneficio de los retos de ahorro?", options: ["Son la estrategia más eficiente a largo plazo", "Gamifican el proceso y construyen el hábito", "Generan los mejores rendimientos", "Solo funcionan para jóvenes"], correct: 1 },
        tip: "Elige un reto de ahorro para este mes: puede ser tan simple como ahorrar $50 extra cada semana. Lo que importa es la consistencia, no el monto." },
      { id: "a9", title: "Metas de ahorro concretas", xp: 25, duration: "2 min",
        character: "Pilar, 30 años, ahorra sin saber exactamente para qué ni cuánto.",
        story: "Pilar ahorraba 'por si acaso'. Después de 2 años tenía $45,000. No sabía si era poco o mucho. Cuando definió metas específicas — fondo emergencia $60,000, viaje a Europa $35,000, entrada departamento $150,000 — de repente supo exactamente qué hacer cada mes.",
        explain: "Las metas concretas de ahorro tienen tres elementos: monto exacto, fecha límite y propósito específico. Estas tres variables generan un número mensual claro que convierte el ahorro de una intención vaga en un plan de acción.",
        example: "Meta: Fondo de emergencia de $60,000 en 12 meses. Tienes $10,000 ya. Faltan $50,000. Necesitas $4,167/mes. Con un ingreso de $25,000, eso es el 16.7% de tu ingreso. ¿Es posible? Si no, extiende el plazo a 18 meses: $2,778/mes (11.1%).",
        quiz: { type: "multi", question: "¿Qué tres elementos necesita una meta de ahorro para ser efectiva?", options: ["Fecha, propósito y color de libreta", "Monto, fecha límite y propósito específico", "Ingreso, banco y cantidad mensual", "Deseo, disciplina y constancia"], correct: 1 },
        tip: "Define tres metas de ahorro concretas con monto, fecha y propósito. Calcula cuánto necesitas ahorrar por mes para cada una. Suma todo. Si excede tu capacidad, prioriza." },
      { id: "a10", title: "Tu primer gran ahorro", xp: 40, duration: "3 min",
        character: "Héctor, 27 años, quiere llegar a su primer $100,000 ahorrados.",
        story: "Héctor tenía $0 a los 24. A los 27 llegó a $100,000 por primera vez. Me dijo: 'Los primeros $10,000 fueron los más difíciles. Después todo fue más fácil. El primer $100,000 cambia algo en tu cabeza — te demuestras que es posible.'",
        explain: "El primer gran hito de ahorro — ya sea $10,000, $50,000 o $100,000 — tiene un efecto psicológico transformador. Prueba que puedes. Crea momentum. Y si está bien invertido, comienza a generar rendimientos que aceleran el crecimiento.",
        example: "Héctor ahorró $3,500/mes durante 28 meses (sin rendimientos) para llegar a $98,000. Con CETES al 11%: llegó a $100,000 en 26 meses. Una vez ahí, sus rendimientos mensuales son ~$916/mes — dinero que genera sin trabajar. Así se siente el comienzo de la libertad financiera.",
        quiz: { type: "tf", question: "Llegar a tu primer gran hito de ahorro tiene tanto un efecto práctico (rendimientos) como un efecto psicológico (confianza) en tus finanzas.", options: ["Verdadero", "Falso"], correct: 0 },
        tip: "Define cuál es tu primer gran hito de ahorro. ¿$10,000? ¿$50,000? ¿$100,000? Escríbelo, calcula cuándo puedes llegar y ponlo en tu mapa financiero. Ese número tiene que obsesionarte de la mejor manera." },
    ],
  },
  {
    id: "deudas", title: "Deudas y crédito", subtitle: "Toma el control", color: "#ef4444",
    icon: "⚔️", gradient: "linear-gradient(135deg,#450a0a,#b91c1c)",
    lessons: [
      { id: "d1", title: "Qué es una deuda", xp: 20, duration: "2 min",
        character: "Andrés, 26 años, no entiende bien cómo funciona el dinero que debe.",
        story: "Andrés tiene una deuda de $30,000 con una tasa del 45% anual. Paga $800/mes (el mínimo). Lleva 18 meses pagando y debe... $34,000. Ha pagado $14,400 y la deuda creció. No entiende cómo pasó.",
        explain: "Una deuda es dinero que tomaste prestado y que tienes que devolver con interés. El interés es el costo del préstamo — el precio de usar dinero ajeno. Si el interés es mayor que tu pago, la deuda crece aunque pagues.",
        example: "Deuda $30,000 al 45% anual = $1,125/mes solo en intereses. Si pagas $800/mes, no alcanzas ni para cubrir los intereses. La diferencia ($325) se suma al capital. Mes a mes: la deuda crece. Para empezar a reducirla, debes pagar más de $1,125/mes.",
        quiz: { type: "multi", question: "¿Qué pasa si tu pago mensual es menor que los intereses generados?", options: ["La deuda se mantiene igual", "La deuda se reduce lentamente", "La deuda crece aunque pagues", "El banco te da más tiempo"], correct: 2 },
        tip: "Busca hoy todos tus contratos de crédito o estados de cuenta. Anota: institución, saldo total, tasa de interés. Este inventario es el punto de partida para cualquier plan." },
      { id: "d2", title: "Deuda buena vs deuda mala", xp: 25, duration: "3 min",
        character: "Claudia, 34 años, tiene deudas muy distintas y no sabe cuál atacar primero.",
        story: "Claudia tiene: hipoteca al 9% para un departamento que vale más que su deuda, un crédito universitario al 4%, y una tarjeta de crédito al 60%. Las tres son 'deudas' pero no son iguales. Una la enriquece, otra es neutra, la tercera la destruye.",
        explain: "Deuda buena: te permite adquirir un activo que vale más que la deuda o genera ingresos. Hipoteca de una propiedad que se aprecia = posiblemente buena. Deuda mala: te endeuda para comprar cosas que se deprecian o no generan ningún retorno. Tarjeta al 60% para ropa = siempre mala.",
        example: "Hipoteca $800,000 al 9% sobre un departamento que vale $1,100,000 y se aprecia: deuda potencialmente buena. Préstamo universitario al 4% que te permite ganar $200,000/año más = excelente deuda. Tarjeta $20,000 al 60% por vacaciones = deuda destructiva. Prioridad: liquidar la de 60% primero.",
        quiz: { type: "multi", question: "¿Cuál podría ser un ejemplo de deuda buena?", options: ["Tarjeta de crédito para vacaciones", "Crédito personal para electrónicos", "Hipoteca sobre una propiedad que se aprecia", "Deuda con familia para pagar otras deudas"], correct: 2 },
        tip: "Clasifica cada una de tus deudas: ¿te está generando riqueza o destruyéndola? Las que destruyen riqueza (altas tasas, bienes que se deprecian) son tu prioridad de eliminación." },
      { id: "d3", title: "Interés simple y compuesto", xp: 30, duration: "3 min",
        character: "Pablo, 28 años, no entiende por qué su deuda parece nunca bajar.",
        story: "Pablo tiene dos préstamos: uno al 12% simple y otro al 12% compuesto. Parecen iguales. Después de 5 años, el primero le costó $60,000 en intereses. El segundo: $76,000. Mismo porcentaje, diferente resultado.",
        explain: "Interés simple: se calcula siempre sobre el capital original. Interés compuesto: se calcula sobre el capital más los intereses acumulados. En deudas, el interés compuesto trabaja en tu contra. En inversiones, trabaja a tu favor.",
        example: "$100,000 al 12% simple durante 5 años: intereses = $60,000. Total a pagar: $160,000. $100,000 al 12% compuesto anual durante 5 años: total a pagar: $176,234. Diferencia: $16,234 por el mismo préstamo, solo por cómo se calculan los intereses.",
        quiz: { type: "tf", question: "En el interés compuesto, los intereses generados también generan intereses adicionales.", options: ["Verdadero", "Falso"], correct: 0 },
        tip: "Lee los contratos de tus créditos y busca si el interés es simple o compuesto, y si es mensual o anual. La frecuencia de capitalización importa mucho — mensual es más costoso que anual." },
      { id: "d4", title: "Tarjetas de crédito", xp: 30, duration: "3 min",
        character: "Jimena, 25 años, tiene su primera tarjeta de crédito y no sabe bien cómo funciona.",
        story: "Jimena recibió su primera tarjeta con límite de $20,000. El primer mes usó $15,000 y pagó el mínimo: $450. Pensó que iba bien. Al mes 6, sin hacer compras grandes, debía $18,000. No entendía nada.",
        explain: "La tarjeta de crédito es una herramienta de crédito rotativo. Cada mes tienes un estado de cuenta con fecha de corte y fecha límite de pago. Si pagas el total antes de la fecha límite: no pagas intereses. Si pagas solo el mínimo: la diferencia genera intereses que se suman al saldo.",
        example: "Saldo $15,000 al 60% anual (5% mensual). Pago mínimo: $450. Interés mensual: $750. Diferencia: +$300 al saldo. Mes 2 sin compras: debes $15,300. Mes 6: $16,560. La tarjeta de crédito usada con pago total: herramienta con beneficios. Usada con mínimos: trampa financiera.",
        quiz: { type: "multi", question: "¿Cuándo NO pagas intereses en una tarjeta de crédito?", options: ["Siempre que la uses", "Cuando pagas el mínimo mensual", "Cuando pagas el total del saldo antes de la fecha límite", "Cuando tienes buen historial crediticio"], correct: 2 },
        tip: "Si tienes tarjeta de crédito, revisa ahora tu fecha de corte y fecha límite de pago. Configura un pago automático del TOTAL del saldo — no del mínimo — para cada mes." },
      { id: "d5", title: "Pago mínimo vs pago total", xp: 35, duration: "4 min",
        character: "Roberto, 32 años, lleva 3 años pagando el mínimo de su tarjeta.",
        story: "Roberto tiene una tarjeta con saldo de $25,000 al 60% anual. Lleva 3 años pagando el mínimo ($750/mes). Ha pagado $27,000 — más que la deuda original. Y todavía debe $32,000. El pago mínimo es la trampa perfecta.",
        explain: "El pago mínimo está diseñado para que pagues lo menos posible sin entrar en mora. Generalmente es 1.5% del saldo. Esto significa que si solo pagas el mínimo en una deuda al 60% anual, NUNCA la liquidarás — los intereses superan el mínimo.",
        example: "Saldo $25,000 al 60% anual. Interés mensual (5%): $1,250. Mínimo típico (1.5%): $375. El mínimo ni cubre los intereses — la deuda crece. Para liquidarla en 12 meses necesitas pagar ~$2,500/mes. En 24 meses: ~$1,500/mes. Cada año que prolongas cuesta +$15,000 en intereses.",
        quiz: { type: "multi", question: "¿Qué pasa si pagas solo el mínimo en una deuda con alta tasa de interés?", options: ["La deuda se elimina en 5 años", "Es la estrategia recomendada por los bancos para ahorrar dinero", "La deuda puede nunca liquidarse y sigue creciendo", "No hay diferencia con pagar más"], correct: 2 },
        tip: "Si tienes deudas en tarjeta, calcula cuánto necesitas pagar para liquidarlas en 12 meses. Ese es tu nuevo pago mínimo real. Cualquier cosa menor solo alimenta a los intereses." },
      { id: "d6", title: "El CAT: costo real de un crédito", xp: 25, duration: "3 min",
        character: "Laura, 30 años, comparó dos préstamos solo por su tasa y eligió el más caro.",
        story: "Laura necesitaba $50,000. Banco A: 18% anual. Banco B: 20% anual. Eligió el A. Error: el banco A tiene comisiones de apertura, seguro de vida obligatorio y comisión mensual. El CAT real: 34%. El banco B no tiene comisiones extra: CAT 23%. Laura pagó más.",
        explain: "El CAT (Costo Anual Total) es el porcentaje que incluye TODOS los costos del crédito: tasa de interés + comisiones + seguros obligatorios + otros cargos. Por ley, los bancos deben mostrarlo. Siempre compara el CAT, no solo la tasa.",
        example: "Préstamo $50,000. Banco A: tasa 18% + comisión apertura 2% + seguro 0.5% mensual = CAT 34%. Banco B: tasa 20% limpia = CAT 23%. En 24 meses: Banco A cobras $22,300 extra. Banco B: $15,100. Banco A resultó $7,200 más caro a pesar de la tasa menor.",
        quiz: { type: "multi", question: "¿Qué incluye el CAT que la tasa de interés simple no incluye?", options: ["Solo la tasa de interés", "Solo las comisiones del banco", "Todos los costos: tasa + comisiones + seguros obligatorios", "Solo el seguro de vida"], correct: 2 },
        tip: "Antes de tomar cualquier crédito, pide el CAT por escrito. Compara el CAT de al menos 3 instituciones. La institución con menor CAT siempre es la opción más barata." },
      { id: "d7", title: "Método avalancha", xp: 35, duration: "3 min",
        character: "Gonzalo, 35 años, tiene 4 deudas y no sabe cuál pagar primero.",
        story: "Gonzalo debe: tarjeta A $20,000 al 60%, préstamo B $50,000 al 24%, crédito coche C $120,000 al 18%, tarjeta D $8,000 al 55%. Tiene $5,000 extra por mes. Puede hacerlo de dos maneras muy diferentes.",
        explain: "El método avalancha: paga el mínimo de todas las deudas excepto la de mayor tasa de interés — a esa destinas todo el dinero extra. Cuando la liquidas, ese dinero va a la siguiente con mayor tasa. Es matemáticamente la estrategia más eficiente: minimiza el total de intereses pagados.",
        example: "Gonzalo, método avalancha: mínimos en B, C, D (total $2,500/mes). Los $2,500 restantes van a la tarjeta A (60%). La liquida en ~5 meses. Luego ataca D (55%). Luego B (24%). Luego C (18%). Ahorro en intereses vs pagar por igual: ~$18,000. Tiempo ganado: ~8 meses.",
        quiz: { type: "multi", question: "En el método avalancha, ¿a qué deuda destinas el dinero extra primero?", options: ["La de mayor saldo", "La más antigua", "La de mayor tasa de interés", "La de menor saldo"], correct: 2 },
        tip: "Lista todas tus deudas de mayor a menor tasa. Paga mínimos en todas. Destina cualquier dinero extra a la primera de la lista. Cuando la liquides, ese dinero va a la segunda. No te desvíes." },
      { id: "d8", title: "Método bola de nieve", xp: 30, duration: "3 min",
        character: "Ana, 29 años, sabe que el método avalancha es más eficiente, pero necesita motivación.",
        story: "Ana tiene 5 deudas. Intentó el método avalancha pero la deuda más grande tardaba tanto en pagarse que perdió motivación al mes 3. Su consejera le sugirió la bola de nieve: empieza por la más pequeña para sentir victorias rápidas.",
        explain: "El método bola de nieve: paga mínimos en todas las deudas, excepto la de menor saldo — a esa va todo el extra. Cuando la liquidas, ese dinero va a la siguiente más pequeña. No es el método más eficiente matemáticamente, pero los estudios muestran que más personas lo completan gracias al impulso psicológico de las victorias tempranas.",
        example: "Ana tiene: $3,000 al 20%, $8,000 al 35%, $25,000 al 18%, $60,000 al 22%. Bola de nieve: liquida $3,000 primero (en ~2 meses). Efecto: un frente eliminado, motivación alta, ese pago ahora va al de $8,000. Cada deuda eliminada crea momentum. Completar el plan: más probable.",
        quiz: { type: "multi", question: "¿Cuál es la principal ventaja del método bola de nieve sobre el avalancha?", options: ["Ahorra más dinero en intereses", "Es más rápido matemáticamente", "Genera victorias psicológicas tempranas que mantienen la motivación", "Funciona mejor con deudas altas"], correct: 2 },
        tip: "Si eres una persona motivada por resultados visibles rápidos, considera la bola de nieve. Si eres analítico y la eficiencia matemática te motiva, elige el avalancha. Lo importante es elegir uno y ejecutarlo." },
      { id: "d9", title: "Cómo salir de deudas", xp: 40, duration: "4 min",
        character: "Mauricio, 38 años, tiene $280,000 en deudas y quiere un plan real.",
        story: "Mauricio había acumulado deudas durante 10 años. Cuando se sentó a contarlas todas, sumaban $280,000. Sentía que era imposible salir. Pero con un plan específico, lo hizo en 4 años y 3 meses. Esto es lo que hizo.",
        explain: "Salir de deudas requiere un plan en 4 pasos: 1) Inventario completo (todas las deudas, tasas, saldos). 2) Detener el sangrado (no crear nuevas deudas). 3) Liberar flujo (reducir gastos para tener más para pagar). 4) Ejecutar el método elegido (avalancha o bola de nieve) sin desviarse.",
        example: "Mauricio: $280,000 en deudas con pagos mínimos de $7,200/mes. Redujo gastos en $3,500/mes y generó $1,500 extra freelance = $5,000 adicionales para deudas. Con método avalancha y $12,200/mes total: liquidó todo en 51 meses. Pagó $92,000 en intereses. Sin plan hubiera pagado $210,000+.",
        quiz: { type: "multi", question: "¿Cuál es el primer paso para salir de deudas?", options: ["Pedir un préstamo para consolidar", "Hacer un inventario completo de todas las deudas", "Cancelar todas las tarjetas de crédito", "Declararse en quiebra"], correct: 1 },
        tip: "Si tienes deudas, haz hoy el inventario completo: escribe cada deuda con su saldo, tasa y pago mínimo. Ver el total es doloroso pero necesario. Sin claridad, no hay plan. Con claridad, hay esperanza." },
      { id: "d10", title: "Reconstruir tu historial crediticio", xp: 35, duration: "3 min",
        character: "Sandra, 36 años, tuvo problemas con deudas y ahora tiene mal historial en buró.",
        story: "Sandra estuvo en problemas financieros a los 28. Dejó de pagar dos créditos. A los 36, quiere un crédito hipotecario para su primera casa. El buró de crédito todavía muestra las cuentas vencidas. Le dijeron que tardaría años en reconstruir.",
        explain: "El historial crediticio es un registro de cómo has manejado tus obligaciones de pago. Un mal historial limita el acceso a créditos o los encarece. Se puede reconstruir con tiempo y comportamiento financiero consistente: pagar a tiempo, mantener utilización baja, no abrir muchos créditos nuevos.",
        example: "Sandra: Paso 1 — liquidó las deudas en mora (o negoció quitas). Paso 2 — abrió una tarjeta de crédito de bajo límite ($5,000) que usa al máximo 30% y paga totalmente cada mes. Paso 3 — esperó 24 meses de historial limpio. Resultado: score crediticio mejoró de 450 a 710. Calificó para hipoteca.",
        quiz: { type: "multi", question: "¿Cuál es la manera más efectiva de reconstruir un historial crediticio?", options: ["Solicitar muchas tarjetas a la vez", "Evitar completamente el uso del crédito", "Usar crédito responsablemente y pagar a tiempo de forma consistente", "Esperar 7 años sin hacer nada"], correct: 2 },
        tip: "Revisa tu historial en el buró de crédito (tienes derecho a una consulta gratis al año en burodecredito.com.mx). Si tienes deudas en mora, el primer paso siempre es negociar y liquidarlas." },
    ],
  },
  {
    id: "inversion", title: "Inversión y patrimonio", subtitle: "Dinero que trabaja para ti", color: "#f59e0b",
    icon: "📈", gradient: "linear-gradient(135deg,#451a03,#d97706)",
    lessons: [
      { id: "i1", title: "Qué es invertir", xp: 20, duration: "2 min",
        character: "Emilio, 27 años, tiene $30,000 ahorrados y no sabe qué hacer con ellos.",
        story: "Emilio tiene $30,000 en su cuenta de débito. Llevan 18 meses ahí. La inflación los ha reducido en poder adquisitivo. Un amigo le dice 'invierte'. Emilio pregunta: ¿pero qué significa exactamente eso?",
        explain: "Invertir es poner tu dinero a trabajar para que genere más dinero sin que tú trabajes activamente. Es diferente al ahorro (que protege) y al gasto (que consume). Cuando inviertes, tu dinero produce rendimientos que a su vez producen más rendimientos.",
        example: "Emilio, $30,000 en cuenta 0%: en 10 años sigue siendo $30,000 (pero vale menos por inflación). $30,000 en CETES al 11%: en 10 años son $84,927. $30,000 en ETF S&P 500 histórico al 10%: en 10 años son $77,812. El mismo dinero, resultados completamente distintos.",
        quiz: { type: "multi", question: "¿Cuál es la diferencia fundamental entre ahorrar e invertir?", options: ["El ahorro genera más dinero", "Ahorrar protege el capital, invertir lo hace crecer", "No hay diferencia real", "Invertir es siempre más seguro"], correct: 1 },
        tip: "Antes de invertir, asegúrate de tener: 1) fondo de emergencia completo, 2) deudas de alta tasa liquidadas. Con esas bases, cualquier dinero extra ya puede empezar a trabajar para ti." },
      { id: "i2", title: "Riesgo y rendimiento", xp: 25, duration: "3 min",
        character: "Valeria, 31 años, quiere alta rentabilidad sin riesgo.",
        story: "Valeria escuchó de una oportunidad de inversión que garantizaba 15% mensual 'sin riesgo'. Era perfecta. Invirtió $80,000. Tres meses después, la empresa desapareció. Toda la red de estafas financieras se basa en la misma mentira: alto rendimiento + cero riesgo.",
        explain: "En inversiones, el riesgo y el rendimiento son inseparables. Mayor rendimiento potencial siempre implica mayor riesgo. Quien te prometa lo contrario está mintiendo. La clave no es eliminar el riesgo — es entenderlo y manejarlo según tu tolerancia y horizonte de tiempo.",
        example: "CETES: 11% anual, riesgo mínimo (gobierno federal). Fondos indexados: 8-12% histórico, riesgo moderado (mercado sube y baja). Acciones individuales: potencial alto, riesgo alto. Criptomonedas: potencial alto, riesgo muy alto. Esquemas pirámide: potencial infinito, pérdida total garantizada.",
        quiz: { type: "tf", question: "Una inversión que promete altos rendimientos con riesgo cero es completamente confiable.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Antes de cualquier inversión, busca en Google '¿es legal [nombre de la empresa/plataforma]?' y verifica si está registrada ante la CNBV (Comisión Nacional Bancaria y de Valores). Si no lo está, no inviertas." },
      { id: "i3", title: "Interés compuesto a tu favor", xp: 30, duration: "3 min",
        character: "Beatriz, 24 años, empezó a invertir $1,500 al mes y quiere entender a dónde llega.",
        story: "Beatriz empezó a invertir $1,500 al mes a los 24 años al 10% anual. A los 30 tiene $137,000. A los 40 tiene $570,000. A los 50 tiene $1.43 millones. A los 60 tiene $3.4 millones. Nunca aumentó su inversión mensual. El interés compuesto hizo el trabajo.",
        explain: "El interés compuesto en inversiones funciona en tu favor: ganas intereses sobre el capital y sobre los intereses anteriores. Con el tiempo, los rendimientos se aceleran exponencialmente. El 90% del crecimiento ocurre en los últimos años del período.",
        example: "Beatriz, $1,500/mes al 10%: Años 1-10: capital aportado $180,000 + rendimientos $78,000 = $258,000. Años 11-20: capital adicional $180,000 + rendimientos acumulados $568,000 = total $1M. Los años 10-20 generaron más que todos los años 1-10 juntos.",
        quiz: { type: "multi", question: "¿Cuándo se aceleran más los rendimientos del interés compuesto?", options: ["En los primeros años", "De manera uniforme cada año", "En los últimos años del período", "Solo con inversiones grandes"], correct: 2 },
        tip: "Calcula cuánto tendrías a los 60 años si empezaras a invertir $2,000/mes hoy al 10% anual (usa una calculadora de interés compuesto online). Ese número debería darte urgencia para empezar." },
      { id: "i4", title: "CETES: tu primer paso", xp: 25, duration: "3 min",
        character: "Fernando, 28 años, quiere empezar a invertir pero le da miedo perder dinero.",
        story: "Fernando quería invertir pero tenía miedo. Un amigo le habló de CETES: deuda del gobierno de México, desde $100, rendimiento >11%, liquidez en 28 días. Fernando pensó: si el gobierno mexicano quiebra, tenemos problemas más grandes que mis $10,000.",
        explain: "Los CETES (Certificados de la Tesorería de la Federación) son instrumentos de deuda del gobierno federal mexicano. Son la inversión más segura disponible en México porque el riesgo es que el gobierno no pague — lo cual nunca ha ocurrido. Están disponibles desde $100 en cetesdirecto.com.",
        example: "$50,000 en CETES al 11.2% anual: mes 1 = $50,467 (+$467). Año 1 = $55,600. Año 3 = $69,000. Año 5 = $84,800. Sin comisiones, sin intermediarios, directamente con el gobierno. Ideal para: fondo de emergencia y capital que no quieres en riesgo pero sí creciendo.",
        quiz: { type: "multi", question: "¿Cuál es la inversión más segura disponible en México?", options: ["Acciones de empresas locales", "CETES - deuda del gobierno federal", "Criptomonedas con respaldo", "Fondos de inversión bancarios"], correct: 1 },
        tip: "Abre hoy tu cuenta en cetesdirecto.com. Es gratuito, tarda 10 minutos y puedes empezar con $100. Es la inversión más fácil y segura para tu dinero." },
      { id: "i5", title: "ETFs y fondos indexados", xp: 35, duration: "4 min",
        character: "Daniela, 32 años, quiere invertir en bolsa pero no sabe elegir acciones.",
        story: "Daniela quería invertir en el mercado accionario pero se bloqueó intentando elegir cuáles acciones comprar. Un amigo le dijo: 'No elijas acciones. Compra el mercado completo.' Descubrió los ETFs indexados y lleva 3 años invirtiendo sin analizar una sola empresa.",
        explain: "Un ETF indexado es un instrumento que replica el comportamiento de un índice completo (como el S&P 500) comprando automáticamente las acciones que lo componen. Al comprar uno, inviertes en cientos de empresas simultáneamente. Comisiones bajas (0.03-0.20%), diversificación instantánea.",
        example: "$10,000 en el ETF VOO (replica S&P 500): rendimiento histórico ~10% anual. En 30 años: $174,000. En el mismo período, el 90% de los fondos activos administrados por expertos no superaron al índice — y cobraron más. El argumento para ETFs: si los expertos no le ganan al mercado, ¿por qué intentarlo?",
        quiz: { type: "multi", question: "¿Qué logras al invertir en un ETF del S&P 500?", options: ["Compras acciones de una sola empresa", "Inviertes en las 500 empresas más grandes de EE.UU.", "Garantizas un rendimiento fijo", "Eliminas completamente el riesgo"], correct: 1 },
        tip: "Para invertir en ETFs desde México, abre una cuenta en GBM+, Actinver o similar. Empieza con ETFs de índices amplios (VOO, VTI, IVV). Invierte una cantidad fija cada mes independientemente del precio." },
      { id: "i6", title: "Acciones: lo básico", xp: 30, duration: "3 min",
        character: "Jorge, 29 años, quiere entender qué es realmente una acción.",
        story: "Jorge escuchó que su amigo ganó 40% invirtiendo en acciones de Tesla. También escuchó que otro perdió el 60% de sus ahorros. No sabe cuál de los dos resultados es más común. Ambos son posibles — pero el contexto importa todo.",
        explain: "Una acción representa propiedad parcial de una empresa. Si la empresa crece y genera ganancias, tu acción vale más. Si declina, vale menos. Las acciones son el activo con mayor rendimiento histórico a largo plazo (10% anual S&P 500) pero también el más volátil a corto plazo.",
        example: "Amazon 2000: $100. Amazon 2002: $5.51 (-94.5%). Muchos vendieron en pánico. Amazon 2024: $3,400. Quien aguantó: rendimiento de 34x. El mercado siempre se ha recuperado históricamente. El enemigo no es la volatilidad — es vender en pánico durante la caída.",
        quiz: { type: "multi", question: "¿Cuál es el mayor riesgo al invertir en acciones individuales?", options: ["Los dividendos son bajos", "La empresa puede quebrar o perder mucho valor", "Se pagan demasiados impuestos", "No se puede vender cuando quieras"], correct: 1 },
        tip: "Si quieres invertir en acciones, empieza con ETFs diversificados antes de elegir acciones individuales. Solo cuando entiendas bien los fundamentos de una empresa considera comprar sus acciones directamente." },
      { id: "i7", title: "Diversificación", xp: 25, duration: "2 min",
        character: "Miguel, 34 años, tiene todo su dinero invertido en acciones de la empresa donde trabaja.",
        story: "Miguel tenía $400,000 invertidos: todo en acciones de la empresa donde trabajaba. En 2019, la empresa tuvo problemas y las acciones cayeron 70%. Miguel no solo perdió parte de su trabajo — perdió el 70% de sus ahorros de una sola vez.",
        explain: "Diversificar significa distribuir tu capital entre diferentes tipos de activos para que la pérdida de uno no destruya tu portafolio completo. La diversificación no elimina el riesgo — lo distribuye. Es el único principio de inversión que te da algo a cambio de nada.",
        example: "Portafolio no diversificado: $200,000 en una sola empresa. Si quiebra: -$200,000. Portafolio diversificado: $50,000 en CETES + $100,000 en ETF S&P 500 + $30,000 en bienes raíces + $20,000 en bono gubernamental. Si el ETF cae 30%: pierdes $30,000 (15%) no $200,000 (100%).",
        quiz: { type: "tf", question: "La diversificación elimina completamente el riesgo de invertir.", options: ["Verdadero", "Falso"], correct: 1 },
        tip: "Revisa tus inversiones actuales: ¿tienes todo en un solo lugar? Distribuye en al menos 3 tipos de activos diferentes (gubernamental, acciones globales, efectivo/liquidez)." },
      { id: "i8", title: "Inversión a largo plazo", xp: 35, duration: "3 min",
        character: "Patricia, 26 años, revisa su portafolio todos los días y toma decisiones emocionales.",
        story: "Patricia empezó a invertir en ETFs. Los primeros 3 meses el mercado subió 8% y se sentía genial. En el mes 4 cayó 12% y entró en pánico. Vendió todo. Dos meses después el mercado recuperó. Patricia había convertido una pérdida temporal en una pérdida real.",
        explain: "La inversión de largo plazo significa invertir con un horizonte de 5, 10 o 20+ años y no reaccionar a la volatilidad de corto plazo. Históricamente, el S&P 500 ha tenido rendimiento positivo en el 100% de los períodos de 20 años. La paciencia es la ventaja competitiva más accesible.",
        example: "El S&P 500 ha caído más del 20% en 12 ocasiones desde 1926. En todas se recuperó y superó el nivel previo. El inversionista que vendió en cada caída y compró en cada recuperación promedió 5.2% anual. El que no hizo nada: 10% anual. Hacer menos generó el doble de rendimiento.",
        quiz: { type: "multi", question: "¿Cuál fue el rendimiento histórico del S&P 500 para inversionistas que mantuvieron sus inversiones durante 20+ años?", options: ["Negativo — siempre pierden", "0% — el mercado no crece", "Positivo en el 100% de los períodos de 20 años", "Muy variable, sin patrón"], correct: 2 },
        tip: "Define un horizonte de tiempo para tus inversiones antes de invertir. Para dinero que necesitarás en menos de 3 años: instrumentos seguros. Para dinero que no tocarás en 10+ años: puedes aceptar más volatilidad a cambio de más rendimiento." },
      { id: "i9", title: "La regla del 4% y libertad financiera", xp: 40, duration: "4 min",
        character: "Gabriela, 35 años, quiere calcular cuánto necesita para retirarse.",
        story: "Gabriela se preguntó: ¿cuánto dinero necesito para no tener que trabajar? No sabía que existía una fórmula probada para calcularlo. La regla del 4% cambió todo: por primera vez tenía un número concreto al cual apuntar.",
        explain: "La regla del 4% dice: si tienes ahorrado 25 veces tus gastos anuales, puedes retirar el 4% al año indefinidamente sin agotar el capital. Este porcentaje cubre tus gastos mientras los rendimientos de la inversión reponen lo retirado.",
        example: "Gabriela gasta $25,000/mes = $300,000/año. Su número de libertad financiera: $300,000 × 25 = $7,500,000. Si invierte $8,000/mes al 10% anual, llega en 25 años. Si sube a $15,000/mes: en 18 años. Si además aumenta ingresos y reduce gastos: podría lograrlo en menos tiempo.",
        quiz: { type: "multi", question: "Según la regla del 4%, si gastas $240,000 al año, ¿cuánto necesitas ahorrado para retirarte?", options: ["$2,400,000", "$4,800,000", "$6,000,000", "$960,000"], correct: 2 },
        tip: "Calcula tu número de libertad financiera ahora: multiplica tus gastos mensuales por 12, luego por 25. Ese es tu destino financiero. Ponlo en un lugar visible y trabaja hacia él todos los días." },
      { id: "i10", title: "Construcción de patrimonio", xp: 45, duration: "4 min",
        character: "Luis, 40 años, quiere entender la diferencia entre rico y libre.",
        story: "Luis ganó $2 millones en 15 años. Tiene $120,000 en el banco. ¿Dónde fue el resto? Gastó, prestó, pagó intereses. No construyó activos. Conoce a alguien que ganó $800,000 en el mismo período pero tiene $1.2M en activos. La diferencia: uno acumuló activos, el otro acumuló gastos.",
        explain: "El patrimonio es la diferencia entre lo que tienes (activos) y lo que debes (pasivos). Construir patrimonio significa aumentar activos que generan rendimientos y reducir pasivos. El objetivo final: que tus activos generen suficientes ingresos para cubrir tus gastos sin necesitar trabajar.",
        example: "La pirámide patrimonial: Nivel 1: liquidez (CETES, ahorro). Nivel 2: inversiones de mercado (ETFs, acciones). Nivel 3: bienes raíces (renta o plusvalía). Nivel 4: negocio propio. Nivel 5: inversiones privadas. Cada nivel agrega ingresos pasivos. El objetivo: que todos los niveles juntos superen tus gastos.",
        quiz: { type: "multi", question: "¿Qué define el patrimonio neto de una persona?", options: ["Solo sus inversiones", "Sus ingresos anuales", "Sus activos menos sus pasivos", "El valor de su casa"], correct: 2 },
        tip: "Construye tu mapa patrimonial: lista todos tus activos (con su valor actual) y todos tus pasivos (con su saldo). El número resultante es tu punto de partida. Revísalo cada 6 meses para medir tu progreso real." },
    ],
  },
];

// Badges system
const badges = [
  { id: "first_lesson", icon: "🌟", label: "Primera lección", desc: "Completaste tu primera lección", color: "#c9a227" },
  { id: "path1_done", icon: "💡", label: "Fundamentado", desc: "Completaste Fundamentos del dinero", color: "#7c3aed" },
  { id: "path2_done", icon: "🏦", label: "Ahorrador", desc: "Completaste Ahorro inteligente", color: "#10b981" },
  { id: "path3_done", icon: "⚔️", label: "Sin deudas", desc: "Completaste Deudas y crédito", color: "#ef4444" },
  { id: "path4_done", icon: "📈", label: "Inversionista", desc: "Completaste Inversión y patrimonio", color: "#f59e0b" },
  { id: "streak_7", icon: "🔥", label: "Racha 7 días", desc: "7 días consecutivos estudiando", color: "#f97316" },
  { id: "xp_500", icon: "⚡", label: "500 XP", desc: "Acumulaste 500 puntos de experiencia", color: "#06b6d4" },
  { id: "all_paths", icon: "👑", label: "Magnate Financiero", desc: "Completaste todos los caminos", color: "#c9a227" },
];

// ─── APRENDE TAB ──────────────────────────────────────────────────────────────
type EduView = "map" | "path" | "lesson" | "reward";
type LessonStep = "story" | "explain" | "example" | "quiz" | "tip";

function AprendeTab({ xpTotal, setXpTotal, streak }: { xpTotal: number; setXpTotal: (v: number | ((p: number) => number)) => void; streak: number }) {
  const [view, setView] = useState<EduView>("map");
  const [activePath, setActivePath] = useState<LearningPath | null>(null);
  const [activeLesson, setActiveLesson] = useState<LessonData | null>(null);
  const [lessonStep, setLessonStep] = useState<LessonStep>("story");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<"idle" | "correct" | "wrong">("idle");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [lastCorrect, setLastCorrect] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const totalLessons = learningPaths.reduce((a, p) => a + p.lessons.length, 0);
  const completedCount = completedIds.size;
  const dailyGoal = 1;
  const todayDone = Math.min(completedCount % 3, dailyGoal);

  function pathProgress(path: LearningPath) {
    return path.lessons.filter(l => completedIds.has(l.id)).length;
  }

  function isPathUnlocked(path: LearningPath) {
    const idx = learningPaths.indexOf(path);
    if (idx === 0) return true;
    return pathProgress(learningPaths[idx - 1]) >= 3;
  }

  function isLessonUnlocked(path: LearningPath, lesson: LessonData) {
    if (!isPathUnlocked(path)) return false;
    const idx = path.lessons.indexOf(lesson);
    if (idx === 0) return true;
    return completedIds.has(path.lessons[idx - 1].id);
  }

  function openLesson(path: LearningPath, lesson: LessonData) {
    setActivePath(path);
    setActiveLesson(lesson);
    setLessonStep("story");
    setSelectedAnswer(null);
    setAnswerState("idle");
    setView("lesson");
    scrollRef.current?.scrollTo(0, 0);
  }

  function nextStep() {
    const steps: LessonStep[] = ["story", "explain", "example", "quiz", "tip"];
    const idx = steps.indexOf(lessonStep);
    if (lessonStep === "quiz") {
      if (answerState === "idle") return;
      if (answerState === "correct") {
        setLastCorrect(true);
        setXpTotal(prev => prev + (activeLesson?.xp ?? 20));
        setCompletedIds(prev => new Set([...prev, activeLesson!.id]));
        setView("reward");
      } else {
        // Wrong — restart lesson
        setLessonStep("story");
        setSelectedAnswer(null);
        setAnswerState("idle");
      }
      return;
    }
    if (lessonStep === "tip") {
      setLastCorrect(true);
      setXpTotal(prev => prev + (activeLesson?.xp ?? 20));
      setCompletedIds(prev => new Set([...prev, activeLesson!.id]));
      setView("reward");
      return;
    }
    if (idx < steps.length - 1) setLessonStep(steps[idx + 1]);
    scrollRef.current?.scrollTo(0, 0);
  }

  function checkAnswer() {
    if (selectedAnswer === null || !activeLesson) return;
    const correct = selectedAnswer === activeLesson.quiz.correct;
    setAnswerState(correct ? "correct" : "wrong");
  }

  function nextLesson() {
    if (!activePath || !activeLesson) return;
    const idx = activePath.lessons.indexOf(activeLesson);
    if (idx < activePath.lessons.length - 1) {
      openLesson(activePath, activePath.lessons[idx + 1]);
    } else {
      setView("path");
    }
  }

  const stepProgress = { story: 1, explain: 2, example: 3, quiz: 4, tip: 5 };

  // ─── LESSON VIEW ──────────────────────────────────────────────────────────
  if (view === "lesson" && activePath && activeLesson) {
    const path = activePath;
    const lesson = activeLesson;
    const progress = (stepProgress[lessonStep] / 5) * 100;
    const isQuiz = lessonStep === "quiz";

    return (
      <div className="fixed inset-0 z-50 flex flex-col max-w-md mx-auto" style={{ background: "#06030f" }}>
        {/* Lesson header */}
        <div className="flex items-center gap-3 px-4 pt-5 pb-3 flex-shrink-0">
          <button onClick={() => setView("path")}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <X className="w-4 h-4" style={{ color: "#9c8ab8" }} />
          </button>
          <div className="flex-1">
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${path.color}, ${path.color}cc)` }} />
            </div>
            <div className="flex justify-between mt-1">
              {["Historia","Concepto","Ejemplo","Desafío","Consejo"].map((s, i) => (
                <span key={i} className="text-[9px]" style={{ color: stepProgress[lessonStep] > i ? path.color : "#3d3354" }}>{s}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg flex-shrink-0"
            style={{ background: "rgba(201,162,39,0.1)", border: "1px solid rgba(201,162,39,0.2)" }}>
            <Zap className="w-3 h-3" style={{ color: "#c9a227" }} />
            <span className="text-xs font-bold" style={{ color: "#c9a227" }}>+{lesson.xp}</span>
          </div>
        </div>

        {/* Path badge */}
        <div className="flex items-center gap-2 px-4 pb-3 flex-shrink-0">
          <div className="px-3 py-1 rounded-full flex items-center gap-1.5"
            style={{ background: path.color + "18", border: `1px solid ${path.color}30` }}>
            <span className="text-sm">{path.icon}</span>
            <span className="text-xs font-medium" style={{ color: path.color }}>{path.title}</span>
          </div>
          <span className="text-xs" style={{ color: "#9c8ab8" }}>{lesson.duration}</span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-4" style={{ scrollbarWidth: "none" }}>
          <h2 className="text-xl font-bold text-white mb-4" style={{ letterSpacing: "-0.3px" }}>
            {lesson.title}
          </h2>

          {/* STORY */}
          {lessonStep === "story" && (
            <div className="space-y-3">
              <div className="rounded-2xl p-5" style={{ background: path.color + "0e", border: `1px solid ${path.color}25` }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center text-sm"
                    style={{ background: path.color + "20" }}>{path.icon}</div>
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: path.color }}>Historia real</span>
                </div>
                <p className="text-base leading-relaxed text-white">{lesson.story}</p>
              </div>
              <div className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-xs" style={{ color: "#9c8ab8" }}>
                  <span style={{ color: "#a89bc4" }}>Protagonista:</span> {lesson.character}
                </p>
              </div>
            </div>
          )}

          {/* EXPLAIN */}
          {lessonStep === "explain" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: path.color + "20" }}>
                  <Lightbulb className="w-3.5 h-3.5" style={{ color: path.color }} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9c8ab8" }}>El concepto</span>
              </div>
              <div className="rounded-2xl p-5" style={{ background: "#0d0920", border: "1px solid rgba(255,255,255,0.08)" }}>
                <p className="text-base leading-relaxed" style={{ color: "#ede8f5" }}>{lesson.explain}</p>
              </div>
            </div>
          )}

          {/* EXAMPLE */}
          {lessonStep === "example" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(16,185,129,0.2)" }}>
                  <BarChart2 className="w-3.5 h-3.5" style={{ color: "#10b981" }} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9c8ab8" }}>Ejemplo numérico</span>
              </div>
              <div className="rounded-2xl p-5" style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)" }}>
                <p className="text-base leading-relaxed" style={{ color: "#ede8f5", fontFamily: "'Inter', monospace" }}>
                  {lesson.example}
                </p>
              </div>
            </div>
          )}

          {/* QUIZ */}
          {isQuiz && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(124,58,237,0.2)" }}>
                  <Target className="w-3.5 h-3.5" style={{ color: "#7c3aed" }} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9c8ab8" }}>
                  {lesson.quiz.type === "tf" ? "Verdadero o falso" : "Pregunta de práctica"}
                </span>
              </div>
              <div className="rounded-2xl p-4 mb-2" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.15)" }}>
                <p className="text-base font-semibold text-white leading-snug">{lesson.quiz.question}</p>
              </div>
              <div className="space-y-2.5">
                {lesson.quiz.options.map((opt, i) => {
                  let borderColor = "rgba(255,255,255,0.08)";
                  let bg = "rgba(255,255,255,0.03)";
                  let textColor = "#a89bc4";
                  if (selectedAnswer === i) {
                    if (answerState === "idle") { borderColor = path.color; bg = path.color + "18"; textColor = "#ede8f5"; }
                    else if (answerState === "correct") { borderColor = "#22c55e"; bg = "rgba(34,197,94,0.12)"; textColor = "#86efac"; }
                    else { borderColor = "#ef4444"; bg = "rgba(239,68,68,0.12)"; textColor = "#fca5a5"; }
                  } else if (answerState !== "idle" && i === lesson.quiz.correct) {
                    borderColor = "#22c55e"; bg = "rgba(34,197,94,0.08)"; textColor = "#86efac";
                  }
                  return (
                    <button key={i}
                      disabled={answerState !== "idle"}
                      onClick={() => { setSelectedAnswer(i); setAnswerState("idle"); }}
                      className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-left transition-all"
                      style={{ background: bg, border: `2px solid ${borderColor}` }}>
                      <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 text-xs font-bold"
                        style={{ borderColor, color: textColor }}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span className="text-sm font-medium flex-1" style={{ color: textColor }}>{opt}</span>
                      {answerState !== "idle" && selectedAnswer === i && (
                        answerState === "correct"
                          ? <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: "#22c55e" }} />
                          : <X className="w-4 h-4 flex-shrink-0" style={{ color: "#ef4444" }} />
                      )}
                    </button>
                  );
                })}
              </div>
              {answerState === "wrong" && (
                <div className="rounded-xl p-4 mt-1" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: "#ef4444" }}>Respuesta incorrecta</p>
                  <p className="text-sm" style={{ color: "#c8bfe0" }}>La lección se reiniciará. Repasa bien el concepto.</p>
                </div>
              )}
            </div>
          )}

          {/* TIP */}
          {lessonStep === "tip" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(245,158,11,0.2)" }}>
                  <Zap className="w-3.5 h-3.5" style={{ color: "#f59e0b" }} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9c8ab8" }}>Consejo accionable</span>
              </div>
              <div className="rounded-2xl p-5" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}>
                <p className="text-base leading-relaxed font-medium" style={{ color: "#fde68a" }}>{lesson.tip}</p>
              </div>
              <div className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-xs" style={{ color: "#9c8ab8" }}>Aplica este consejo <span style={{ color: "#a89bc4" }}>hoy mismo</span> para reforzar el aprendizaje.</p>
              </div>
            </div>
          )}
        </div>

        {/* CTA button */}
        <div className="px-4 pb-6 pt-3 flex-shrink-0">
          {isQuiz && answerState === "idle" ? (
            <button
              onClick={checkAnswer}
              disabled={selectedAnswer === null}
              className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
              style={{
                background: selectedAnswer !== null ? `linear-gradient(135deg, ${path.color}, ${path.color}cc)` : "rgba(255,255,255,0.05)",
                opacity: selectedAnswer !== null ? 1 : 0.4,
                boxShadow: selectedAnswer !== null ? `0 4px 24px ${path.color}40` : "none",
              }}>
              Comprobar respuesta
            </button>
          ) : isQuiz && answerState === "wrong" ? (
            <button onClick={() => { setLessonStep("story"); setSelectedAnswer(null); setAnswerState("idle"); }}
              className="w-full py-4 rounded-2xl font-bold text-white text-base"
              style={{ background: "rgba(239,68,68,0.25)", border: "1px solid rgba(239,68,68,0.4)" }}>
              Reintentar lección
            </button>
          ) : (
            <button onClick={nextStep}
              className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
              style={{ background: `linear-gradient(135deg, ${path.color}, ${path.color}cc)`, boxShadow: `0 4px 24px ${path.color}40` }}>
              {lessonStep === "tip" ? `Completar · +${lesson.xp} XP` : "Continuar →"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ─── REWARD VIEW ──────────────────────────────────────────────────────────
  if (view === "reward" && activePath && activeLesson) {
    const path = activePath;
    const lesson = activeLesson;
    const pathDone = pathProgress(path);
    const pathTotal = path.lessons.length;
    const pct = Math.round((pathDone / pathTotal) * 100);
    const remaining = pathTotal - pathDone;

    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-between max-w-md mx-auto px-6 py-10"
        style={{ background: "#06030f" }}>
        {/* Celebration top */}
        <div className="w-full flex flex-col items-center">
          <div className="text-7xl mb-4" style={{ filter: "drop-shadow(0 0 24px rgba(201,162,39,0.5))" }}>🎉</div>
          <h1 className="text-2xl font-black text-white mb-2" style={{ letterSpacing: "-0.5px" }}>
            ¡Lección completada!
          </h1>
          <p className="text-sm text-center" style={{ color: "#a89bc4" }}>{lesson.title}</p>
        </div>

        {/* Stats */}
        <div className="w-full space-y-3">
          {/* XP gained */}
          <div className="flex items-center gap-4 rounded-2xl px-5 py-4"
            style={{ background: "rgba(201,162,39,0.08)", border: "1px solid rgba(201,162,39,0.25)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(201,162,39,0.2)" }}>
              <Zap className="w-5 h-5" style={{ color: "#c9a227" }} />
            </div>
            <div className="flex-1">
              <p className="text-xs" style={{ color: "#9c8ab8" }}>XP ganados</p>
              <p className="text-lg font-black" style={{ color: "#c9a227" }}>+{lesson.xp} XP</p>
            </div>
            <p className="text-sm font-bold" style={{ color: "#9c8ab8" }}>Total: {xpTotal}</p>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-4 rounded-2xl px-5 py-4"
            style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(249,115,22,0.2)" }}>
              <Flame className="w-5 h-5" style={{ color: "#f97316" }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: "#9c8ab8" }}>Racha activa</p>
              <p className="text-lg font-black" style={{ color: "#f97316" }}>{streak} día{streak !== 1 ? "s" : ""} 🔥</p>
            </div>
          </div>

          {/* Path progress */}
          <div className="rounded-2xl px-5 py-4"
            style={{ background: path.color + "0a", border: `1px solid ${path.color}25` }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium" style={{ color: path.color }}>{path.title}</p>
              <p className="text-xs" style={{ color: "#9c8ab8" }}>{pathDone}/{pathTotal} lecciones</p>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${path.color}, ${path.color}99)` }} />
            </div>
            {remaining > 0 && (
              <p className="text-xs mt-2" style={{ color: "#9c8ab8" }}>
                Te faltan <span style={{ color: path.color, fontWeight: 600 }}>{remaining} lección{remaining !== 1 ? "es" : ""}</span> para completar este camino
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="w-full space-y-3">
          {(() => {
            const idx = path.lessons.indexOf(lesson);
            const hasNext = idx < path.lessons.length - 1;
            return (
              <>
                {hasNext && (
                  <button onClick={nextLesson}
                    className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
                    style={{ background: `linear-gradient(135deg, ${path.color}, ${path.color}cc)`, boxShadow: `0 4px 24px ${path.color}40` }}>
                    Siguiente lección →
                  </button>
                )}
                <button onClick={() => setView("path")}
                  className="w-full py-3.5 rounded-2xl font-semibold text-sm transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#a89bc4" }}>
                  Volver al mapa del camino
                </button>
              </>
            );
          })()}
        </div>
      </div>
    );
  }

  // ─── PATH DETAIL VIEW ─────────────────────────────────────────────────────
  if (view === "path" && activePath) {
    const path = activePath;
    const done = pathProgress(path);
    const pct = Math.round((done / path.lessons.length) * 100);

    return (
      <div className="fixed inset-0 z-50 flex flex-col max-w-md mx-auto" style={{ background: "#06030f" }}>
        {/* Header */}
        <div className="flex-shrink-0">
          <div className="px-4 pt-5 pb-4 flex items-center gap-3">
            <button onClick={() => setView("map")}
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <ChevronDown className="w-4 h-4 rotate-90" style={{ color: "#9c8ab8" }} />
            </button>
            <h2 className="flex-1 text-base font-bold text-white">{path.title}</h2>
          </div>

          {/* Path hero */}
          <div className="mx-4 mb-4 rounded-2xl p-5 relative overflow-hidden"
            style={{ background: path.gradient }}>
            <div className="absolute top-2 right-4 text-5xl opacity-15">{path.icon}</div>
            <p className="text-xs uppercase tracking-widest mb-1 text-white/60">{path.subtitle}</p>
            <h3 className="text-lg font-black text-white mb-3">{path.title}</h3>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs font-bold text-white">{done}/{path.lessons.length}</span>
            </div>
            <p className="text-xs text-white/70">{path.lessons.length} microlecciones · {pct}% completado</p>
          </div>
        </div>

        {/* Vertical lesson map */}
        <div className="flex-1 overflow-y-auto px-4 pb-6" style={{ scrollbarWidth: "none" }}>
          <div className="relative">
            {/* Vertical connector line */}
            <div className="absolute left-[28px] top-4 bottom-4 w-0.5"
              style={{ background: "rgba(255,255,255,0.06)" }} />

            {path.lessons.map((lesson, idx) => {
              const unlocked = isLessonUnlocked(path, lesson);
              const completed = completedIds.has(lesson.id);
              const isCurrent = unlocked && !completed && (idx === 0 || completedIds.has(path.lessons[idx - 1].id));

              return (
                <div key={lesson.id} className="flex items-start gap-4 mb-3 relative">
                  {/* Node */}
                  <div className="flex-shrink-0 relative z-10">
                    <div className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-all"
                      style={{
                        background: completed
                          ? `linear-gradient(135deg, ${path.color}, ${path.color}aa)`
                          : isCurrent
                          ? path.color + "20"
                          : "rgba(255,255,255,0.03)",
                        border: `2px solid ${completed ? path.color : isCurrent ? path.color + "80" : "rgba(255,255,255,0.07)"}`,
                        opacity: !unlocked ? 0.35 : 1,
                        boxShadow: isCurrent ? `0 0 18px ${path.color}40` : "none",
                      }}>
                      {completed
                        ? <CheckCircle className="w-5 h-5 text-white" />
                        : !unlocked
                        ? <Lock className="w-4 h-4" style={{ color: "#3d3354" }} />
                        : <span className="text-lg">{path.icon}</span>
                      }
                    </div>
                    {isCurrent && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full"
                        style={{ background: "#22c55e", border: "2px solid #06030f" }}>
                        <div className="w-full h-full rounded-full animate-ping" style={{ background: "#22c55e", opacity: 0.6 }} />
                      </div>
                    )}
                  </div>

                  {/* Lesson info card */}
                  <button
                    disabled={!unlocked}
                    onClick={() => unlocked && openLesson(path, lesson)}
                    className="flex-1 flex items-start gap-3 rounded-2xl px-4 py-3.5 text-left transition-all"
                    style={{
                      background: completed ? "rgba(255,255,255,0.04)" : isCurrent ? path.color + "08" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${completed ? "rgba(255,255,255,0.08)" : isCurrent ? path.color + "30" : "rgba(255,255,255,0.04)"}`,
                      opacity: !unlocked ? 0.4 : 1,
                    }}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold" style={{ color: completed ? "#a89bc4" : isCurrent ? "#ede8f5" : "#9c8ab8" }}>
                          {lesson.title}
                        </p>
                        {isCurrent && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: path.color + "25", color: path.color }}>AHORA</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs" style={{ color: "#9c8ab8" }}>{lesson.duration}</span>
                        <div className="flex items-center gap-1">
                          <Zap className="w-2.5 h-2.5" style={{ color: "#c9a227" }} />
                          <span className="text-xs font-medium" style={{ color: "#c9a227" }}>+{lesson.xp} XP</span>
                        </div>
                      </div>
                    </div>
                    {unlocked && !completed && (
                      <ChevronRight className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: isCurrent ? path.color : "#3d3354" }} />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ─── MAIN MAP VIEW ─────────────────────────────────────────────────────────
  const motivationalMsgs = [
    "El mejor momento para empezar fue ayer. El segundo mejor es ahora.",
    "Cada lección es un paso hacia tu libertad financiera.",
    "La educación financiera es la inversión con mayor retorno.",
    `Llevas ${streak} día${streak !== 1 ? "s" : ""} consecutivos aprendiendo. ¡No pares!`,
  ];
  const motivMsg = motivationalMsgs[Math.floor(xpTotal / 50) % motivationalMsgs.length];

  return (
    <div className="pb-6 space-y-4">
      {/* Daily goal + streak banner */}
      <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#1a0a38,#2d1654)", border: "1px solid rgba(124,58,237,0.3)" }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs uppercase tracking-widest mb-0.5" style={{ color: "#9c8ab8" }}>Objetivo diario</p>
            <p className="text-sm font-semibold text-white">{todayDone >= dailyGoal ? "¡Meta cumplida!" : `${dailyGoal - todayDone} lección${dailyGoal - todayDone !== 1 ? "es" : ""} por completar`}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl" style={{ background: "rgba(249,115,22,0.15)", border: "1px solid rgba(249,115,22,0.25)" }}>
              <Flame className="w-4 h-4" style={{ color: "#f97316" }} />
              <span className="text-sm font-black" style={{ color: "#f97316" }}>{streak}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: dailyGoal }).map((_, i) => (
            <div key={i} className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: i < todayDone ? "100%" : "0%", background: "linear-gradient(90deg,#7c3aed,#a855f7)" }} />
            </div>
          ))}
        </div>
        <p className="text-xs mt-2.5 italic" style={{ color: "#9c8ab8" }}>{motivMsg}</p>
      </div>

      {/* Global stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Lecciones", val: `${completedCount}/${totalLessons}`, icon: BookOpen, color: "#7c3aed" },
          { label: "XP total", val: xpTotal.toLocaleString(), icon: Zap, color: "#c9a227" },
          { label: "Caminos", val: `${learningPaths.filter(p => pathProgress(p) === p.lessons.length).length}/4`, icon: Map, color: "#10b981" },
        ].map((s, i) => (
          <div key={i} className="rounded-xl py-3 px-2 text-center" style={{ background: "#0d0920", border: "1px solid rgba(255,255,255,0.07)" }}>
            <s.icon className="w-3.5 h-3.5 mx-auto mb-1" style={{ color: s.color }} />
            <p className="text-sm font-black" style={{ color: s.color }}>{s.val}</p>
            <p className="text-[10px] mt-0.5" style={{ color: "#9c8ab8" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Learning paths */}
      <div>
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "#9c8ab8" }}>Caminos de aprendizaje</p>
        <div className="space-y-3">
          {learningPaths.map((path, pathIdx) => {
            const unlocked = isPathUnlocked(path);
            const done = pathProgress(path);
            const pct = Math.round((done / path.lessons.length) * 100);
            const allDone = done === path.lessons.length;
            const nextLesson = path.lessons.find(l => !completedIds.has(l.id) && isLessonUnlocked(path, l));

            return (
              <button key={path.id}
                onClick={() => { setActivePath(path); setView("path"); }}
                disabled={!unlocked}
                className="w-full text-left rounded-2xl overflow-hidden transition-all active:scale-[0.98]"
                style={{
                  background: "#0d0920",
                  border: `1px solid ${allDone ? path.color + "60" : unlocked ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)"}`,
                  opacity: !unlocked ? 0.45 : 1,
                  boxShadow: allDone ? `0 0 20px ${path.color}20` : "none",
                }}>
                {/* Color accent top bar */}
                <div className="h-1" style={{ background: unlocked ? path.gradient : "rgba(255,255,255,0.04)" }} />

                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
                      style={{ background: unlocked ? path.color + "18" : "rgba(255,255,255,0.03)", border: `1px solid ${unlocked ? path.color + "35" : "rgba(255,255,255,0.05)"}` }}>
                      {!unlocked ? "🔒" : path.icon}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="text-sm font-bold" style={{ color: unlocked ? "#ede8f5" : "#9c8ab8" }}>{path.title}</h3>
                        {allDone && <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ background: path.color + "25", color: path.color }}>COMPLETADO</span>}
                        {!unlocked && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "#9c8ab8" }}>
                            Completa {pathIdx > 0 ? learningPaths[pathIdx - 1].title.split(" ")[0] : ""} primero
                          </span>
                        )}
                      </div>
                      <p className="text-xs mb-2" style={{ color: "#9c8ab8" }}>{path.subtitle} · {path.lessons.length} lecciones</p>

                      {unlocked && (
                        <>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                              <div className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${path.color}, ${path.color}99)` }} />
                            </div>
                            <span className="text-[10px] font-bold" style={{ color: path.color }}>{done}/{path.lessons.length}</span>
                          </div>
                          {nextLesson && (
                            <p className="text-xs" style={{ color: "#9c8ab8" }}>
                              Próxima: <span style={{ color: "#a89bc4" }}>{nextLesson.title}</span>
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {unlocked && !allDone && (
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: path.color + "20" }}>
                        <Play className="w-3.5 h-3.5" style={{ color: path.color, marginLeft: "1px" }} />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs uppercase tracking-widest" style={{ color: "#9c8ab8" }}>Insignias</p>
          <p className="text-xs" style={{ color: "#3d3354" }}>{Math.min(completedCount > 0 ? 2 : 0, badges.length)}/{badges.length} desbloqueadas</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {badges.map((badge, i) => {
            const unlocked = (badge.id === "first_lesson" && completedCount > 0) ||
              (badge.id === "xp_500" && xpTotal >= 500) ||
              (badge.id === "streak_7" && streak >= 7) ||
              (badge.id === "path1_done" && pathProgress(learningPaths[0]) === learningPaths[0].lessons.length) ||
              (badge.id === "path2_done" && pathProgress(learningPaths[1]) === learningPaths[1].lessons.length) ||
              (badge.id === "path3_done" && pathProgress(learningPaths[2]) === learningPaths[2].lessons.length) ||
              (badge.id === "path4_done" && pathProgress(learningPaths[3]) === learningPaths[3].lessons.length) ||
              (badge.id === "all_paths" && learningPaths.every(p => pathProgress(p) === p.lessons.length));
            return (
              <div key={i} className="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl"
                style={{
                  background: unlocked ? badge.color + "0f" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${unlocked ? badge.color + "30" : "rgba(255,255,255,0.05)"}`,
                  opacity: unlocked ? 1 : 0.4,
                }}>
                <span className="text-2xl" style={{ filter: unlocked ? "none" : "grayscale(100%)" }}>{badge.icon}</span>
                <p className="text-[9px] text-center font-semibold leading-tight"
                  style={{ color: unlocked ? badge.color : "#9c8ab8" }}>{badge.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly progress */}
      <div className="rounded-2xl p-4" style={{ background: "#0d0920", border: "1px solid rgba(255,255,255,0.07)" }}>
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "#9c8ab8" }}>Progreso semanal</p>
        <div className="flex items-end justify-between gap-1">
          {["L","M","X","J","V","S","D"].map((day, i) => {
            const height = [60, 100, 40, 80, completedCount > 0 ? 100 : 20, 0, 0][i];
            const isToday = i === 4;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t-lg transition-all duration-700" style={{
                  height: `${Math.max(height * 0.4, 4)}px`,
                  background: height > 0
                    ? isToday ? "linear-gradient(180deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.3)"
                    : "rgba(255,255,255,0.04)",
                  borderRadius: "4px 4px 0 0",
                }} />
                <span className="text-[9px]" style={{ color: isToday ? "#7c3aed" : "#3d3354" }}>{day}</span>
              </div>
            );
          })}
        </div>
        <p className="text-xs mt-3" style={{ color: "#9c8ab8" }}>
          {completedCount > 0 ? `${completedCount} lección${completedCount !== 1 ? "es" : ""} esta semana · ¡Buen ritmo!` : "Completa tu primera lección hoy para empezar la racha."}
        </p>
      </div>
    </div>
  );
}

// ─── PROFILE SHEET ────────────────────────────────────────────────────────────
const rangos = ["Pantera Novata", "Pantera Estratega", "Jaguar Inversor", "Tigre Financiero", "León Patrimonial", "Magnate Supremo"];
const achievements2 = [
  { emoji: "🎩", label: "Magnate", rarity: "Épico", unlocked: true },
  { emoji: "🔥", label: "Racha 7d", rarity: "Común", unlocked: true },
  { emoji: "📈", label: "Inversor", rarity: "Raro", unlocked: true },
  { emoji: "🛡️", label: "Ahorrador", rarity: "Común", unlocked: true },
  { emoji: "🏆", label: "Top 10", rarity: "Épico", unlocked: false },
  { emoji: "💎", label: "Diamante", rarity: "Legendario", unlocked: false },
  { emoji: "🚀", label: "Millonario", rarity: "Legendario", unlocked: false },
  { emoji: "👑", label: "Leyenda", rarity: "Legendario", unlocked: false },
];
const rarityColor: Record<string, string> = { Común: "#9c8ab8", Raro: "#06b6d4", Épico: "#a855f7", Legendario: "#f59e0b" };

function ProfileSheet({ onClose, userName, xp, streak }: { onClose: () => void; userName: string; xp: number; streak: number }) {
  const [section, setSection] = useState("main");
  const currentRango = 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ maxWidth: "448px", margin: "0 auto", left: 0, right: 0 }}>
      <div className="absolute inset-0 bg-black/70" style={{ backdropFilter: "blur(6px)" }} onClick={onClose} />
      <div className="relative flex flex-col mt-16 rounded-t-3xl flex-1 overflow-hidden"
        style={{ background: "#0a0118", border: "2px solid rgba(139,92,246,0.4)", borderBottom: "none" }}>
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-primary/40" />
        </div>
        <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: "1px solid rgba(139,92,246,0.2)" }}>
          {section !== "main" ? (
            <button onClick={() => setSection("main")} className="text-primary font-black text-sm flex items-center gap-1">
              <ChevronDown className="w-4 h-4 rotate-90" /> Volver
            </button>
          ) : <div />}
          <p className="text-sm font-black text-foreground">Perfil</p>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center"><X className="w-4 h-4 text-muted-foreground" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {section === "main" && (
            <>
              {/* Hero */}
              <div className="relative rounded-3xl p-5 text-center overflow-hidden"
                style={{ background: "linear-gradient(135deg,#4c1d95,#7c3aed,#a855f7)" }}>
                <div className="w-20 h-20 rounded-3xl mx-auto mb-3 flex items-center justify-center border-4 border-white/20"
                  style={{ background: "linear-gradient(135deg,#2d1654,#4c1d95)" }}>
                  <PantherLogo size={64} />
                </div>
                <h2 className="text-lg font-black text-white">{userName}</h2>
                <p className="text-accent text-xs font-black">🎩 {rangos[currentRango]}</p>
                <div className="flex justify-center gap-6 mt-3">
                  <div className="text-center"><p className="text-xl font-black text-white">{streak}</p><p className="text-purple-200 text-xs">racha</p></div>
                  <div className="w-px bg-white/20" />
                  <div className="text-center"><p className="text-xl font-black text-white">{xp.toLocaleString()}</p><p className="text-purple-200 text-xs">XP</p></div>
                  <div className="w-px bg-white/20" />
                  <div className="text-center"><p className="text-xl font-black text-white">0 🐾</p><p className="text-purple-200 text-xs">Garras</p></div>
                </div>
              </div>

              {/* Rango */}
              <div className="bg-card rounded-2xl p-4 border border-border">
                <p className="text-xs text-muted-foreground font-black tracking-widest mb-3">RANGO ACTUAL</p>
                <div className="flex gap-1 mb-3">
                  {rangos.map((r, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-full h-1.5 rounded-full ${i <= currentRango ? "bg-primary" : "bg-secondary"}`} />
                      {i === currentRango && <div className="w-2 h-2 rounded-full bg-accent" />}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground text-center">{rangos[currentRango]} → {rangos[currentRango + 1]}</p>
                <XPBar xp={xp} maxXp={500} />
              </div>

              {/* Menu items */}
              {[
                { icon: Trophy, label: "Logros", sub: "achievements" },
                { icon: Gem, label: "Garras Doradas", sub: "store" },
                { icon: User, label: "Personalización", sub: "customize" },
                { icon: BookMarked, label: "Diario Financiero", sub: "diary" },
                { icon: CreditCard, label: "Centro de cuentas", sub: "accounts" },
                { icon: Shield, label: "Privacidad y seguridad", sub: "privacy" },
              ].map((item, i) => (
                <button key={i} onClick={() => setSection(item.sub)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-border hover:border-primary/30 transition-colors bg-card">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(124,58,237,0.12)" }}>
                    <item.icon className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="flex-1 text-sm font-semibold text-foreground text-left">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              ))}

              <div className="pt-1">
                <p className="text-xs text-center mb-3" style={{ color: "#3d3354" }}>Richy v1.0.0 · richy.app</p>
                <button className="w-full py-3 rounded-2xl text-sm font-semibold text-red-400 border border-red-400/15 bg-red-400/5">
                  Cerrar sesión
                </button>
              </div>
            </>
          )}

          {section === "achievements" && (
            <>
              <p className="text-sm font-black text-foreground">Logros</p>
              <div className="grid grid-cols-2 gap-3">
                {achievements2.map((a, i) => (
                  <div key={i} className={`rounded-2xl p-4 border flex flex-col items-center gap-2 ${a.unlocked ? "border-primary/30 bg-primary/8" : "border-border bg-muted/20 opacity-50"}`}>
                    <span className="text-3xl">{a.emoji}</span>
                    <p className="text-sm font-black text-foreground">{a.label}</p>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: rarityColor[a.rarity], background: rarityColor[a.rarity] + "20" }}>{a.rarity}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "store" && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm font-black text-foreground">Garras Doradas</p>
                <span className="text-sm font-black text-accent">248 🐾</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { emoji: "🎩", name: "Sombrero Magnate", price: 50, owned: true },
                  { emoji: "🕶️", name: "Gafas de Sol", price: 80, owned: false },
                  { emoji: "🌟", name: "Marco Dorado", price: 120, owned: false },
                  { emoji: "💼", name: "Maletín Elite", price: 200, owned: false },
                  { emoji: "🎵", name: "Animación VIP", price: 350, owned: false },
                  { emoji: "👑", name: "Corona Suprema", price: 500, owned: false },
                ].map((item, i) => (
                  <div key={i} className="bg-card rounded-2xl p-4 border border-border flex flex-col items-center gap-2">
                    <span className="text-3xl">{item.emoji}</span>
                    <p className="text-xs font-black text-foreground text-center">{item.name}</p>
                    {item.owned
                      ? <span className="text-xs text-emerald-400 font-bold">✓ Equipado</span>
                      : <button className="text-xs font-black text-accent">{item.price} 🐾</button>}
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "diary" && (
            <>
              <p className="text-sm font-black text-foreground">Diario Financiero</p>
              <div className="space-y-3">
                {[
                  { period: "Esta semana", entries: ["Ahorraste $8,200 — 12% más que la semana pasada.", "Completaste 2 lecciones. 🎓", "Tu racha llegó a 18 días. 🔥"] },
                  { period: "Mayo 2025", entries: ["Tu patrimonio creció 3.2%.", "Cumpliste el 94% de tu presupuesto.", "Desbloqueaste el logro Inversor. 📈"] },
                ].map((entry, i) => (
                  <div key={i} className="bg-card rounded-2xl p-4 border border-border">
                    <p className="text-xs text-accent font-black tracking-widest mb-3">{entry.period.toUpperCase()}</p>
                    {entry.entries.map((e, j) => (
                      <p key={j} className="text-xs text-muted-foreground mb-1.5 flex items-start gap-2">
                        <span className="text-primary mt-0.5">›</span> {e}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "accounts" && (
            <>
              <p className="text-sm font-black text-foreground">Centro de Cuentas</p>
              <div className="space-y-2">
                {[
                  { emoji: "💳", name: "BBVA Débito", amount: 34250, type: "Banco" },
                  { emoji: "💰", name: "Efectivo", amount: 3000, type: "Efectivo" },
                  { emoji: "📈", name: "GBM+", amount: 100500, type: "Inversión" },
                  { emoji: "🏦", name: "Ahorro HSBC", amount: 10000, type: "Ahorro" },
                ].map((acc, i) => (
                  <div key={i} className="bg-card rounded-2xl p-4 border border-border flex items-center gap-3">
                    <span className="text-2xl">{acc.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-foreground">{acc.name}</p>
                      <p className="text-xs text-muted-foreground">{acc.type}</p>
                    </div>
                    <p className="text-sm font-black text-emerald-400">${acc.amount.toLocaleString()}</p>
                  </div>
                ))}
                <button className="w-full rounded-2xl p-3 border-2 border-dashed border-primary/30 flex items-center justify-center gap-2 text-primary font-black text-sm">
                  <Plus className="w-4 h-4" /> Agregar cuenta
                </button>
              </div>
            </>
          )}

          {section === "customize" && (
            <>
              <p className="text-sm font-semibold text-foreground">Personalización</p>
              <div className="bg-card rounded-2xl p-6 border border-border flex flex-col items-center">
                <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-3" style={{ background: "linear-gradient(135deg,#1a0d38,#3b1f6e)" }}>
                  <PantherLogo size={80} />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">Tu Pantera Magnate</p>
                <p className="text-xs text-muted-foreground">Desbloquea accesorios con Garras Doradas</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {["Sombrero", "Gafas", "Traje", "Marco", "Maletín", "Bastón"].map((item, i) => (
                  <div key={i} className={`rounded-xl p-3 border text-center text-xs font-semibold ${i === 0 ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground opacity-40"}`}>
                    {item}
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "privacy" && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">Privacidad y seguridad</p>
                <p className="text-xs" style={{ color: "#9c8ab8" }}>Gestiona cómo Richy usa y protege tu información.</p>
              </div>

              {/* Control de datos */}
              <div className="rounded-xl overflow-hidden border border-border">
                {[
                  { icon: Shield, label: "Autenticación de dos factores", value: "Activar", color: "#22c55e" },
                  { icon: Bell, label: "Notificaciones de seguridad", value: "Activo" },
                  { icon: HelpCircle, label: "Sesiones activas", value: "1 dispositivo" },
                ].map((item, i, arr) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3.5 bg-card ${i < arr.length - 1 ? "border-b border-border" : ""}`}>
                    <item.icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="flex-1 text-sm text-foreground">{item.label}</span>
                    <span className="text-xs font-medium" style={{ color: item.color ?? "#9c8ab8" }}>{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Documentos legales */}
              <p className="text-xs uppercase tracking-widest pt-2" style={{ color: "#9c8ab8" }}>Documentos legales</p>
              <div className="rounded-xl overflow-hidden border border-border">
                {[
                  "Términos y condiciones",
                  "Política de privacidad",
                  "Política de uso de datos",
                  "Política de cookies",
                  "Aviso legal",
                  "Consentimiento informado",
                ].map((doc, i, arr) => (
                  <button key={i} className={`w-full flex items-center justify-between px-4 py-3.5 bg-card text-left ${i < arr.length - 1 ? "border-b border-border" : ""}`}>
                    <span className="text-sm text-foreground">{doc}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </button>
                ))}
              </div>

              {/* Centro de privacidad */}
              <p className="text-xs uppercase tracking-widest pt-2" style={{ color: "#9c8ab8" }}>Centro de privacidad</p>
              <div className="rounded-xl overflow-hidden border border-border">
                {[
                  { label: "Descargar mis datos", color: "#ede8f5" },
                  { label: "Gestionar permisos de datos", color: "#ede8f5" },
                  { label: "Eliminar mi cuenta", color: "#ef4444" },
                ].map((item, i, arr) => (
                  <button key={i} className={`w-full flex items-center justify-between px-4 py-3.5 bg-card text-left ${i < arr.length - 1 ? "border-b border-border" : ""}`}>
                    <span className="text-sm font-medium" style={{ color: item.color }}>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </button>
                ))}
              </div>

              <p className="text-xs text-center pt-2" style={{ color: "#3d3354" }}>
                Richy cumple con la normativa de protección de datos aplicable en tu país. Para dudas: privacidad@richy.app
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── RICHY IA PANEL ───────────────────────────────────────────────────────────
const richyModules = [
  { id: "express", emoji: "⚡", label: "Richy Express", desc: "Situaciones rápidas", color: "#f59e0b" },
  { id: "diagnosis", emoji: "🔬", label: "Diagnóstico", desc: "Analiza tus finanzas", color: "#10b981" },
  { id: "mentor", emoji: "🎩", label: "Mentor", desc: "Chat con Richy", color: "#8b5cf6" },
  { id: "lab", emoji: "🧪", label: "Laboratorio", desc: "Simula escenarios", color: "#06b6d4" },
  { id: "crisis", emoji: "🚨", label: "Modo Crisis", desc: "Ayuda urgente", color: "#ef4444" },
  { id: "planner", emoji: "🗓️", label: "Planificador", desc: "Tu plan financiero", color: "#ec4899" },
];

const expressTopics = [
  { emoji: "💳", label: "Tengo deudas", roar: "Analicemos tus deudas.", response: "Lo primero es hacer una lista de tus deudas: a quién, cuánto y qué interés pagas. Luego eliges una estrategia: avalancha (primero la de mayor interés) o bola de nieve (primero la más pequeña). La unidad Salir de deudas de Aprende te guía paso a paso." },
  { emoji: "🚨", label: "Tuve una emergencia", roar: "Revisemos tu situación.", response: "Primero cubre lo urgente sin endeudarte más. Después, empieza un fondo de emergencia: lo recomendable es juntar de 3 a 6 meses de tus gastos esenciales, poco a poco. Anota tus gastos en Richy para saber cuánto es eso en tu caso." },
  { emoji: "🏦", label: "Quiero ahorrar más", roar: "Optimicemos tu ahorro.", response: "El método más efectivo: automatiza el ahorro el mismo día que recibes tu nómina, antes de tener acceso a ese dinero. Así el ahorro no depende de que sobre dinero a fin de mes. Puedes crear tu meta en la pestaña Metas." },
  { emoji: "📈", label: "Quiero invertir", roar: "Definamos tu estrategia.", response: "Antes de invertir, revisa dos cosas: que no tengas deudas con interés alto y que tengas un fondo de emergencia. Luego prueba el simulador de la pestaña Invertir y aprende los tipos de inversión, de menor a mayor riesgo. Richy no recomienda productos específicos." },
  { emoji: "🛒", label: "Quiero comprar algo", roar: "Evaluemos si tiene sentido.", response: "Aplica la regla de las 48 horas: espera dos días antes de confirmar una compra grande. Si después de eso todavía la quieres y cabe en tu presupuesto, adelante. ¿Qué estás pensando comprar?" },
  { emoji: "💸", label: "No controlo mis gastos", roar: "Identifiquemos el problema.", response: "Empieza por anotar todo lo que gastas durante una semana, con el botón +. Con eso, la pestaña Finanzas te muestra en qué categorías se va tu dinero y te avisa de los gastos hormiga." },
  { emoji: "🚀", label: "Quiero mejorar mis finanzas", roar: "Definamos prioridades.", response: "Tres acciones de alto impacto esta semana: automatiza tu ahorro, realiza un pago extra a tu deuda de mayor interés, y completa una lección financiera. Juntas, mejorarían tu salud financiera significativamente." },
];

const diagnosisPoints = [
  { icon: "💸", label: "Gastos", status: "⚠️ Excediste $3,750 este mes" },
  { icon: "🎯", label: "Metas", status: "✅ En buen ritmo" },
  { icon: "📈", label: "Inversiones", status: "✅ +9.48% este mes" },
  { icon: "📚", label: "Aprendizaje", status: "⚠️ Solo 2 lecciones esta semana" },
  { icon: "📊", label: "Presupuesto", status: "🚨 3 categorías en rojo" },
];

const crisisOptions = [
  { emoji: "😰", label: "Perdí mis ingresos", color: "#ef4444", advice: "Activa modo supervivencia: reduce gastos al mínimo vital, contacta a acreedores para renegociar plazos, usa el fondo de emergencia solo para lo esencial." },
  { emoji: "💳", label: "Tengo deudas graves", color: "#f97316", advice: "Prioriza pagar la deuda de mayor interés primero. Si tienes varias, consolídalas. No generes deuda nueva. Cada peso extra va a deuda." },
  { emoji: "🌪️", label: "Emergencia económica", color: "#f59e0b", advice: "Primero: respira. Segundo: mapea todos tus activos líquidos. Tercero: cancela gastos no esenciales inmediatamente. Cuarto: activa plan de 30 días." },
  { emoji: "📉", label: "Gastos fuera de control", color: "#8b5cf6", advice: "Congela todas las compras no urgentes 7 días. Revisa y cancela suscripciones. Regresa al presupuesto 50/30/20 desde mañana." },
];

interface ChatMsg { from: "richy" | "user"; text: string; }

// ─── MENTOR CONVERSATION ──────────────────────────────────────────────────────
type MsgRole = "richy" | "user";
interface MentorMsg { role: MsgRole; text: string; }

function RichyBubble({ text }: { text: string }) {
  return (
    <div className="flex items-end gap-2.5">
      <div className="w-7 h-7 rounded-xl flex-shrink-0 flex items-center justify-center"
        style={{ background: "linear-gradient(135deg,#1a0d38,#4c1d95)" }}>
        <PantherLogo size={24} />
      </div>
      <div className="max-w-[82%] rounded-2xl px-4 py-3"
        style={{ background: "#130d28", border: "1px solid rgba(124,58,237,0.18)", borderRadius: "4px 16px 16px 16px" }}>
        <p className="text-sm leading-relaxed" style={{ color: "#ede8f5" }}>{text}</p>
      </div>
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[78%] rounded-2xl px-4 py-3"
        style={{ background: "#7c3aed", borderRadius: "16px 4px 16px 16px" }}>
        <p className="text-sm leading-relaxed text-white">{text}</p>
      </div>
    </div>
  );
}

function MentorConversation({ userData, onComplete }: { userData: OnboardingData | null; onComplete?: () => void }) {
  const name = userData?.name ?? "tú";
  const income = userData?.income ?? "";
  const situation = userData?.situation ?? "";
  const hasProblem = (id: string) => userData?.problems?.includes(id) ?? false;
  const country = userData?.country ?? "tu país";

  // Build the guided script based on user profile
  type Step = { id: string; richy: string; inputType: "chips" | "text" | "chips+text"; chips?: string[]; placeholder?: string; };

  const sitLabel: Record<string, string> = {
    employed: "empleado", freelance: "freelancer", business: "empresario",
    student: "estudiante", unemployed: "sin empleo actualmente", other_situation: "en otra situación",
  };

  const steps: Step[] = [
    {
      id: "welcome",
      richy: `Bienvenido, ${name}. Este es tu espacio personal con Richy — un espacio pensado solo para ti.\n\nLo que construiremos juntos es una estrategia financiera diseñada exclusivamente para ti, basada en tu realidad, no en promedios.\n\nYa tengo tu diagnóstico general: estás en ${country}, trabajas como ${sitLabel[situation] || situation}${income ? `, con ingresos en el rango de ${income}` : ""}. Ahora necesito ir un nivel más profundo.\n\n¿Comenzamos?`,
      inputType: "chips",
      chips: ["Sí, comencemos."],
    },
    {
      id: "exact_income",
      richy: income
        ? `Tu diagnóstico indica ingresos en el rango de "${income}". Para que tu estrategia sea precisa, necesito el número exacto: ¿cuál es tu ingreso neto mensual real, después de impuestos y deducciones?`
        : `Para construir tu estrategia con precisión, necesito conocer tu ingreso neto mensual real — lo que efectivamente llega a tu bolsillo después de impuestos y deducciones. ¿Cuánto es?`,
      inputType: "text",
      placeholder: "Ej. $18,500 al mes",
    },
    {
      id: "extra_income",
      richy: `Entendido. Ahora dime: además de ese ingreso, ¿cuentas con alguna fuente adicional? Puede ser freelance, rentas, negocios, comisiones, inversiones... o si tus ingresos varían considerablemente entre meses.`,
      inputType: "chips+text",
      chips: ["Sí, tengo ingresos adicionales", "Mis ingresos son variables", "No, solo el ingreso que mencioné"],
      placeholder: "Describe tus ingresos extra...",
    },
    {
      id: "debts",
      richy: hasProblem("debt2")
        ? `En tu diagnóstico mencionaste que tienes deudas actualmente. Quiero entender mejor la situación: ¿qué tipo de deudas son y en qué montos aproximados estamos hablando? Puede ser tarjetas, créditos personales, hipoteca, préstamos familiares...`
        : `Hablemos de compromisos financieros. ¿Tienes alguna deuda activa en este momento — tarjetas de crédito, créditos personales, préstamos, hipoteca, o cualquier otro tipo?`,
      inputType: "chips+text",
      chips: hasProblem("debt2")
        ? ["Tarjetas de crédito", "Crédito personal", "Múltiples deudas", "Prefiero no especificar el monto"]
        : ["Sí, tengo deudas", "No tengo deudas en este momento", "Tengo compromisos menores"],
      placeholder: "Describe tus deudas...",
    },
    {
      id: "priority_goal",
      richy: `Perfecto, ya tengo una imagen clara de tu situación actual. Última pregunta de esta sesión: en los próximos 12 meses, ¿cuál sería el logro financiero que más impacto tendría en tu vida?`,
      inputType: "chips+text",
      chips: ["Salir completamente de deudas", "Tener un fondo de emergencia real", "Empezar a invertir con un plan claro", "Aumentar mis ingresos", "Estabilizar mi flujo mensual"],
      placeholder: "Mi prioridad es...",
    },
    {
      id: "summary",
      richy: `Excelente. Con todo lo que me has compartido, ya puedo construir tu estrategia personalizada.\n\nEn los próximos momentos tendrás visible tu plan financiero a medida, con pasos concretos, prioridades y proyecciones reales para tu situación.\n\nEsto es solo el inicio. Cada vez que quieras ajustar, profundizar o consultar algo, aquí estaré.`,
      inputType: "chips",
      chips: ["Ver mi estrategia personalizada"],
    },
  ];

  const [stepIndex, setStepIndex] = useState(0);
  const [messages, setMessages] = useState<MentorMsg[]>([
    { role: "richy", text: steps[0].richy },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function sendUserReply(text: string) {
    if (!text.trim()) return;
    const userMsg: MentorMsg = { role: "user", text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    const next = stepIndex + 1;
    if (next < steps.length) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { role: "richy", text: steps[next].richy }]);
        setStepIndex(next);
        // If this was the last step's reply, mark mentor as completed
        if (next === steps.length - 1) {
          setTimeout(() => onComplete?.(), 1200);
        }
      }, 1100);
    }
  }

  const currentStep = steps[stepIndex];
  const isLast = stepIndex >= steps.length - 1;
  const userHasRepliedToCurrentStep = messages.filter(m => m.role === "user").length > stepIndex;

  return (
    <div className="flex flex-col" style={{ height: "58vh" }}>
      {/* Header strip */}
      <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <p className="text-xs" style={{ color: "#9c8ab8" }}>Tus datos no se venden ni se comparten</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" style={{ scrollbarWidth: "none" }}>
        {messages.map((msg, i) =>
          msg.role === "richy"
            ? <RichyBubble key={i} text={msg.text} />
            : <UserBubble key={i} text={msg.text} />
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-end gap-2.5">
            <div className="w-7 h-7 rounded-xl flex-shrink-0 flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#1a0d38,#4c1d95)" }}>
              <PantherLogo size={24} />
            </div>
            <div className="rounded-2xl px-4 py-3 flex gap-1.5 items-center"
              style={{ background: "#130d28", border: "1px solid rgba(124,58,237,0.18)" }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#7c3aed", animation: `bounce 1s ease-in-out ${i * 0.18}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area — only shown if user hasn't replied to current step yet */}
      {!isTyping && !userHasRepliedToCurrentStep && (
        <div className="px-4 pb-5 pt-3 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {/* Quick reply chips */}
          {(currentStep.inputType === "chips" || currentStep.inputType === "chips+text") && currentStep.chips && (
            <div className="flex flex-col gap-1.5">
              {currentStep.chips.map((chip, i) => (
                <button key={i} onClick={() => sendUserReply(chip)}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all"
                  style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.22)", color: "#c4b5fd" }}>
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Free text input */}
          {(currentStep.inputType === "text" || currentStep.inputType === "chips+text") && (
            <div className="flex gap-2 mt-1">
              <input
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendUserReply(inputVal)}
                placeholder={currentStep.placeholder ?? "Escribe tu respuesta..."}
                className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#ede8f5",
                  caretColor: "#7c3aed",
                }}
              />
              <button
                onClick={() => sendUserReply(inputVal)}
                disabled={!inputVal.trim()}
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                style={{ background: inputVal.trim() ? "#7c3aed" : "rgba(255,255,255,0.05)" }}>
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RichyIAPanel({ onClose, userData, startWithMentor, onMentorComplete }: {
  onClose: () => void;
  userData: OnboardingData | null;
  startWithMentor?: boolean;
  onMentorComplete?: () => void;
}) {
  const [activeModule, setActiveModule] = useState<string | null>(startWithMentor ? "mentor" : null);
  const [selectedExpress, setSelectedExpress] = useState<number | null>(null);
  const [showExpressResponse, setShowExpressResponse] = useState(false);
  const [selectedCrisis, setSelectedCrisis] = useState<number | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    { from: "richy", text: "Hola. Soy Richy, tu asesor financiero. Puedo analizar tu situación, responder preguntas sobre inversión, ahorro o deudas, y ayudarte a tomar mejores decisiones con tu dinero. ¿En qué te puedo ayudar hoy?" }
  ]);

  function handleExpressSelect(i: number) {
    setSelectedExpress(i);
    setShowExpressResponse(false);
    setTimeout(() => setShowExpressResponse(true), 1000);
  }

  function sendChat() {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { from: "user", text: userMsg }]);
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        from: "richy",
        text: "Basado en tu situación actual, lo más estratégico es liquidar primero la deuda de mayor interés antes de incrementar inversiones. Una vez eliminada esa carga, tu capital trabaja con mayor eficiencia. ¿Quieres que revisemos los números juntos?"
      }]);
    }, 1200);
  }

  const module = richyModules.find(m => m.id === activeModule);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" style={{ maxWidth: "448px", margin: "0 auto", left: 0, right: 0 }}>
      <div className="absolute inset-0 bg-black/70" style={{ backdropFilter: "blur(6px)" }} onClick={onClose} />
      <div className="relative rounded-t-3xl flex flex-col overflow-hidden"
        style={{ background: "#0a0118", borderTop: "2px solid #8b5cf6", borderLeft: "2px solid #8b5cf6", borderRight: "2px solid #8b5cf6", maxHeight: "90vh" }}>
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-primary/40" />
        </div>

        {/* Header */}
        <div className="relative flex items-center gap-3 px-5 py-3 overflow-hidden" style={{ borderBottom: "1px solid rgba(139,92,246,0.25)" }}>
          <div className="absolute right-16 top-2 opacity-10"><ClawScratch color="#8b5cf6" opacity={1} /></div>
          {activeModule && (
            <button onClick={() => { setActiveModule(null); setSelectedExpress(null); setShowExpressResponse(false); setSelectedCrisis(null); }}
              className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center mr-1">
              <ChevronDown className="w-4 h-4 text-muted-foreground rotate-90" />
            </button>
          )}
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#2d1654,#4c1d95)", border: "2px solid rgba(139,92,246,0.5)" }}>
            <PantherLogo size={42} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-black text-white">RICHY IA {module ? `· ${module.label}` : ""}</p>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-xs text-emerald-400 font-semibold">Tu mentor financiero · siempre disponible</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Module selector */}
          {!activeModule && (
            <div className="px-4 pt-4 pb-6 space-y-4">
              <div className="rounded-xl p-4" style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Richy IA</p>
                <p className="text-sm font-semibold text-foreground leading-relaxed">Tu asesor financiero inteligente. Selecciona un módulo o escríbeme directamente.</p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {richyModules.map(m => (
                  <button key={m.id} onClick={() => setActiveModule(m.id)}
                    className="flex flex-col items-start gap-2.5 p-4 rounded-xl text-left transition-all active:scale-95"
                    style={{ background: "rgba(28,13,58,0.8)", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: m.color + "18" }}>
                      <span className="text-base">{m.emoji}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{m.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Express */}
          {activeModule === "express" && (
            <div className="px-4 py-4 space-y-3">
              <p className="text-xs text-muted-foreground font-black tracking-widest">¿QUÉ SITUACIÓN DESCRIBES?</p>
              <div className="grid grid-cols-2 gap-2">
                {expressTopics.map((t, i) => (
                  <button key={i} onClick={() => handleExpressSelect(i)}
                    className="flex flex-col items-start gap-1.5 p-3 rounded-2xl border text-left transition-all active:scale-95"
                    style={{ background: selectedExpress === i ? "rgba(245,158,11,0.15)" : "rgba(45,22,84,0.5)", border: `2px solid ${selectedExpress === i ? "#f59e0b" : "rgba(139,92,246,0.2)"}` }}>
                    <span className="text-2xl">{t.emoji}</span>
                    <span className="text-xs font-black text-foreground">{t.label}</span>
                  </button>
                ))}
              </div>
              {selectedExpress !== null && (
                <div className="rounded-xl p-4" style={{ background: "rgba(28,13,58,0.9)", border: "1px solid rgba(139,92,246,0.2)" }}>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">{expressTopics[selectedExpress].roar}</p>
                  {showExpressResponse
                    ? <p className="text-sm text-foreground leading-relaxed">{expressTopics[selectedExpress].response}</p>
                    : <div className="flex gap-1.5 items-center py-1"><div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" /><div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0.15s" }} /><div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0.3s" }} /></div>
                  }
                </div>
              )}
            </div>
          )}

          {/* Diagnosis */}
          {activeModule === "diagnosis" && (
            <div className="px-4 py-4 space-y-3">
              <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,rgba(16,185,129,0.1),rgba(16,185,129,0.05))", border: "1px solid rgba(16,185,129,0.3)" }}>
                <p className="text-xs font-black text-emerald-400 tracking-widest mb-1">DIAGNÓSTICO COMPLETO</p>
                <p className="text-sm text-foreground font-semibold">Richy analizó tus finanzas de junio 2025</p>
              </div>
              {diagnosisPoints.map((d, i) => (
                <div key={i} className="bg-card rounded-2xl p-4 border border-border flex items-center gap-3">
                  <span className="text-2xl">{d.icon}</span>
                  <div className="flex-1"><p className="text-sm font-black text-foreground">{d.label}</p><p className="text-xs text-muted-foreground">{d.status}</p></div>
                </div>
              ))}
              <div className="rounded-2xl p-4" style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)" }}>
                <p className="text-xs font-black text-primary mb-2">RECOMENDACIÓN PRINCIPAL</p>
                <p className="text-sm text-foreground font-semibold leading-relaxed">Enfócate en recuperar el presupuesto de Compras este mes. Con eso subirás tu Índice Magnate de 63 a 71. 🐾</p>
              </div>
            </div>
          )}

          {/* Mentor — conversación guiada */}
          {activeModule === "mentor" && (
            <MentorConversation userData={userData} onComplete={onMentorComplete} />
          )}

          {/* Lab */}
          {activeModule === "lab" && (
            <div className="px-4 py-4 space-y-4">
              <div className="rounded-2xl p-4" style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.3)" }}>
                <p className="text-xs font-black text-cyan-400 tracking-widest mb-1">LABORATORIO DEL FUTURO 🧪</p>
                <p className="text-sm text-foreground font-semibold">Simula qué pasa si cambias tus hábitos hoy</p>
              </div>
              {[
                { q: "¿Qué pasa si ahorro $3,000 más?", a: "En 10 años tendrías $198,000 adicionales con 10% de rendimiento.", icon: "💰", color: "#10b981" },
                { q: "¿Qué pasa si invierto más?", a: "Aumentar tu portafolio a $150,000 te da $24,000 extra en rendimientos anuales.", icon: "📈", color: "#8b5cf6" },
                { q: "¿Qué pasa si reduzco gastos?", a: "Recortar $2,000 en gastos hormiga libera $24,000 al año para invertir.", icon: "✂️", color: "#f59e0b" },
              ].map((sc, i) => (
                <div key={i} className="bg-card rounded-2xl p-4 border border-border">
                  <p className="text-sm font-black text-foreground mb-2">{sc.icon} {sc.q}</p>
                  <div className="rounded-xl p-3" style={{ background: sc.color + "12" }}>
                    <p className="text-xs font-semibold" style={{ color: sc.color }}>{sc.a}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Crisis */}
          {activeModule === "crisis" && (
            <div className="px-4 py-4 space-y-3">
              <div className="rounded-2xl p-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.4)" }}>
                <p className="text-xs font-black text-red-400 tracking-widest mb-1">🚨 MODO CRISIS ACTIVADO</p>
                <p className="text-sm text-foreground font-semibold">Richy prioriza tu estabilidad. ¿Cuál es la situación?</p>
              </div>
              {crisisOptions.map((c, i) => (
                <div key={i}>
                  <button onClick={() => setSelectedCrisis(selectedCrisis === i ? null : i)}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all"
                    style={{ background: selectedCrisis === i ? c.color + "15" : "rgba(45,22,84,0.5)", border: `2px solid ${selectedCrisis === i ? c.color : "rgba(139,92,246,0.2)"}` }}>
                    <span className="text-2xl">{c.emoji}</span>
                    <span className="text-sm font-black text-foreground flex-1">{c.label}</span>
                    {selectedCrisis === i ? <ChevronUp className="w-4 h-4" style={{ color: c.color }} /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>
                  {selectedCrisis === i && (
                    <div className="mt-1 mx-2 rounded-2xl p-4" style={{ background: c.color + "10", border: `1px solid ${c.color}30` }}>
                      <p className="text-sm text-foreground font-semibold leading-relaxed">{c.advice}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Planner */}
          {activeModule === "planner" && (
            <div className="px-4 py-4 space-y-3">
              <div className="rounded-2xl p-4" style={{ background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.3)" }}>
                <p className="text-xs font-black text-pink-400 tracking-widest mb-1">PLANIFICADOR FINANCIERO 🗓️</p>
                <p className="text-sm text-foreground font-semibold">Tu hoja de ruta personalizada</p>
              </div>
              {generatePlan({ name: "Valeria", age: "25–32", situation: "employed", goals: ["invest", "emergency"], level: "basic", income: "$20,000 – $40,000", savings: "$10,000 – $50,000", problems: ["spending", "save"] }).map((phase, i) => (
                <div key={i} className="bg-card rounded-2xl p-4 border border-border">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{phase.icon}</span>
                    <div>
                      <p className="text-sm font-black text-foreground">{phase.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{phase.desc}</p>
                      <span className="text-xs text-accent font-bold">{phase.weeks}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div className="bg-card rounded-2xl p-4 border border-border">
                <p className="text-xs text-muted-foreground font-black tracking-widest mb-2">PRÓXIMO PASO</p>
                <p className="text-sm font-semibold text-foreground">Aporta $3,000 al fondo de emergencia antes del 30 de junio. Eso te da +15 puntos en tu Índice Magnate. 🐾</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      `}</style>
    </div>
  );
}

// ─── MAIN TABS ────────────────────────────────────────────────────────────────
// ─── TAB: PERFIL (abre el sheet de perfil) ───────────────────────────────────
function PerfilTabView({ onOpenProfile, onBackToHome }: { onOpenProfile: () => void; onBackToHome: () => void }) {
  useEffect(() => {
    onOpenProfile();
    onBackToHome();
  }, []);
  return null;
}

const tabs = [
  { id: "home", label: "Inicio", icon: Home },
  { id: "finanzas", label: "Finanzas", icon: PieChart },
  { id: "metas", label: "Metas", icon: Target },
  { id: "invertir", label: "Invertir", icon: TrendingUp },
  { id: "aprende", label: "Aprende", icon: BookOpen },
  { id: "perfil", label: "Perfil", icon: User },
];

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = "richy_user_v1";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [onboarded, setOnboarded] = useState(false);
  const [userData, setUserData] = useState<OnboardingData | null>(null);
  const [activeTab, setActiveTab] = useState("home");
  const [richyOpen, setRichyOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mentorCompleted, setMentorCompleted] = useState(false);
  // Progreso compartido (XP, racha, garras, lecciones), guardado en el dispositivo
  const progress = useProgress();
  const xp = progress.p.xp;
  const streak = progress.p.streak;
  const [logOpen, setLogOpen] = useState<false | "today" | "yesterday">(false);
  const [dayCloseOpen, setDayCloseOpen] = useState(false);
  const [movVersion, setMovVersion] = useState(0);
  // El botón flotante se esconde al bajar y vuelve al subir
  const [fabHidden, setFabHidden] = useState(false);
  const lastScrollY = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastScrollY.current + 6 && y > 80) setFabHidden(true);
      else if (y < lastScrollY.current - 6 || y < 80) setFabHidden(false);
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Gastos fijos: se anotan solos el día del mes que les toca
  useEffect(() => { if (applyRecurring() > 0) setMovVersion(v => v + 1); }, []);

  // Load persisted user data on first render
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: OnboardingData = JSON.parse(raw);
        if (parsed?.name) {
          setUserData(parsed);
          setOnboarded(true);
        }
      }
    } catch {}
  }, []);

  function handleOnboardingComplete(data: OnboardingData) {
    setUserData(data);
    setOnboarded(true);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
    setTimeout(() => setRichyOpen(true), 600);
  }

  if (showSplash) {
    return <SplashScreen onDone={() => setShowSplash(false)} />;
  }

  if (!onboarded) {
    return (
      <div className="min-h-screen w-full relative" style={{ fontFamily: "'Manrope', sans-serif", background: "var(--background)" }}>
        <PawBackground />
        <Onboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  const name = userData?.name ?? "Magnate";
  const sym = currencySymbol(userData?.country);
  const dayClosedToday = progress.p.dayClosed === todayKey();

  const renderTab = () => {
    switch (activeTab) {
      case "home": return <HomeTab userData={userData} streak={streak} xp={xp} sym={sym} movVersion={movVersion} dayClosedToday={dayClosedToday} onLog={() => setLogOpen("today")} onDayClose={() => setDayCloseOpen(true)} />;
      case "finanzas": return <FinanzasReal sym={sym} movVersion={movVersion} onLog={() => setLogOpen("today")} />;
      case "metas": return <MetasTab />;
      case "invertir": return <InvertirReal sym={sym} />;
      case "aprende": return <StudyTab api={progress} sym={sym} />;
      case "perfil": return <PerfilTabView onOpenProfile={() => setProfileOpen(true)} onBackToHome={() => setActiveTab("home")} />;
      default: return <HomeTab userData={userData} streak={streak} xp={xp} sym={sym} movVersion={movVersion} dayClosedToday={dayClosedToday} onLog={() => setLogOpen("today")} onDayClose={() => setDayCloseOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen w-full relative" style={{ fontFamily: "'Manrope', sans-serif", background: "var(--background)" }}>
      <PawBackground />
      <div className="relative z-10 max-w-md mx-auto flex flex-col min-h-screen">
        {/* Header */}
        <header className="flex items-center justify-between px-5 pt-7 pb-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <button onClick={() => setProfileOpen(true)} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#1a0d38,#3b1f6e)", border: "1px solid rgba(124,58,237,0.3)" }}>
              <PantherLogo size={30} />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold" style={{ color: "#ede8f5" }}>Richy</p>
              <p className="text-xs" style={{ color: "#9c8ab8" }}>Buenos días, {name}</p>
            </div>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => setLogOpen("today")} aria-label="Anotar gasto"
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "#7c3aed" }}>
              <Plus className="w-4 h-4" style={{ color: "#ffffff" }} />
            </button>
            <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
              style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.15)" }}>
              <Flame className="w-3 h-3" style={{ color: "#f97316" }} />
              <span className="text-xs font-medium" style={{ color: "#f97316" }}>{streak}</span>
            </div>
            <button onClick={() => setRichyOpen(true)}
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
              <MessageCircle className="w-3.5 h-3.5" style={{ color: "#7c3aed" }} />
            </button>
          </div>
        </header>

        {/* First-time mentor nudge — sits just below header */}
        {!mentorCompleted && !richyOpen && (
          <button
            onClick={() => setRichyOpen(true)}
            className="mx-4 mb-1 flex items-center gap-3 rounded-2xl px-4 py-3 transition-all active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.18), rgba(124,58,237,0.08))", border: "1px solid rgba(124,58,237,0.3)" }}>
            <div className="w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#1a0d38,#4c1d95)" }}>
              <PantherLogo size={28} />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold" style={{ color: "#ede8f5" }}>
                Richy quiere conocerte mejor
              </p>
              <p className="text-xs" style={{ color: "#7c3aed" }}>
                Toca para completar tu perfil financiero →
              </p>
            </div>
            <div className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ background: "#22c55e" }} />
          </button>
        )}

        <main className="flex-1 px-4 pb-36 overflow-y-auto">{renderTab()}</main>

        {/* Floating Richy IA: más pequeño y se esconde al bajar, para no tapar contenido */}
        {!richyOpen && !profileOpen && (
          <button onClick={() => setRichyOpen(true)} aria-label="Abrir asistente Richy"
            className="fixed bottom-28 right-4 z-40 w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
            style={{ background: "linear-gradient(135deg,#7c3aed,#a855f7)", boxShadow: "0 8px 32px rgba(139,92,246,0.5)", transform: fabHidden ? "translateX(90px)" : "none", opacity: fabHidden ? 0 : 1, pointerEvents: fabHidden ? "none" : "auto" }}>
            <PantherLogo size={30} />
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-background animate-pulse" />
          </button>
        )}

        {/* Bottom nav */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50">
          <div className="mx-3 mb-4 rounded-2xl border border-border p-1.5 flex items-center justify-around"
            style={{ background: "rgba(6,3,15,0.96)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.07)" }}>
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className="flex-1 flex flex-col items-center gap-1 py-2 rounded-xl transition-all"
                  style={isActive ? { background: "rgba(124,58,237,0.12)" } : {}}>
                  <tab.icon className={`w-4 h-4 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-xs font-black transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {richyOpen && (
        <RichyIAPanel
          onClose={() => setRichyOpen(false)}
          userData={userData}
          startWithMentor={!mentorCompleted}
          onMentorComplete={() => setMentorCompleted(true)}
        />
      )}
      {logOpen && (
        <QuickLog sym={sym} yesterday={logOpen === "yesterday"} onClose={() => setLogOpen(false)}
          onSaved={() => { progress.markActive(5); setMovVersion(v => v + 1); }} />
      )}
      {dayCloseOpen && (
        <DayClose sym={sym} onClose={() => setDayCloseOpen(false)}
          onClosed={() => { progress.update(p => ({ ...p, dayClosed: todayKey() })); progress.markActive(5); setDayCloseOpen(false); setMovVersion(v => v + 1); }}
          onOpenLog={() => { setDayCloseOpen(false); setLogOpen("today"); }}
          onOpenYesterday={() => { setDayCloseOpen(false); setLogOpen("yesterday"); }} />
      )}
      {profileOpen && <ProfileSheet onClose={() => setProfileOpen(false)} userName={name} xp={xp} streak={streak} />}
    </div>
  );
}
