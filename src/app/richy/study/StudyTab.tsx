import { useEffect, useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import { dailyGoal, loadMovements, money, spentInWeek, type Progress, type StudyPlan } from "../store";
import { BONUS, SECTIONS, type Bonus, type Lesson, type Unit } from "./content";
import { C, LessonPlayer, PawIcon, PrimaryButton, fmt } from "./LessonPlayer";

type Api = {
  p: Progress;
  update: (fn: (p: Progress) => Progress) => void;
  markActive: (xp?: number) => void;
  maxGarras: number;
};

type Playing =
  | { type: "lesson"; unit: Unit; lesson: Lesson }
  | { type: "bonus"; bonus: Bonus }
  | null;

type Finished = { title: string; xp: number; precision: number; bonus: boolean; garraGained?: boolean } | null;

const section = SECTIONS[0];

function lessonState(p: Progress) {
  // Las lecciones se desbloquean en orden; la primera sin completar es la actual
  const flat = section.units.flatMap(u => u.lessons.map(l => ({ unit: u, lesson: l })));
  const currentIdx = flat.findIndex(x => !p.completed.includes(x.lesson.id));
  return { flat, currentIdx: currentIdx === -1 ? flat.length : currentIdx };
}

export function StudyTab({ api, sym }: { api: Api; sym: string }) {
  const { p, update, markActive, maxGarras } = api;
  const [tab, setTab] = useState<"camino" | "profundiza">("camino");
  const [playing, setPlaying] = useState<Playing>(null);
  const [finished, setFinished] = useState<Finished>(null);
  const [noGarras, setNoGarras] = useState(false);
  const { flat, currentIdx } = useMemo(() => lessonState(p), [p]);
  const goal = dailyGoal(p.plan);
  // Al abrir el camino, llevar la vista a la lección actual
  useEffect(() => {
    if (tab !== "camino" || playing || finished) return;
    const t = setTimeout(() => document.getElementById("leccion-actual")?.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
    return () => clearTimeout(t);
  }, [tab, playing, finished, p.plan]);

  if (!p.plan) return <PlanChooser onPick={(plan) => update(prev => ({ ...prev, plan }))} />;

  if (playing?.type === "lesson") {
    return (
      <LessonPlayer
        title={playing.lesson.title} exercises={playing.lesson.exercises} sym={sym}
        garras={p.garras} useGarras
        onWrong={() => update(prev => ({ ...prev, garras: Math.max(0, prev.garras - 1) }))}
        onExit={() => setPlaying(null)}
        onOutOfGarras={() => { setPlaying(null); setNoGarras(true); }}
        onFinish={(ok, total) => {
          const xp = 10 + ok;
          const id = playing.lesson.id;
          update(prev => ({ ...prev, completed: prev.completed.includes(id) ? prev.completed : [...prev.completed, id], lessonsToday: prev.lessonsToday + 1 }));
          markActive(xp);
          setFinished({ title: playing.lesson.title, xp, precision: Math.round((ok / total) * 100), bonus: false });
          setPlaying(null);
        }}
      />
    );
  }
  if (playing?.type === "bonus" && playing.bonus.kind === "mito") {
    const b = playing.bonus;
    return (
      <LessonPlayer
        title="Mito o realidad" exercises={b.exercises} sym={sym} garras={maxGarras} useGarras={false}
        onWrong={() => {}} onExit={() => setPlaying(null)} onOutOfGarras={() => {}}
        onFinish={(ok, total) => {
          const gained = p.garras < maxGarras;
          update(prev => ({ ...prev, bonusDone: prev.bonusDone.includes(b.id) ? prev.bonusDone : [...prev.bonusDone, b.id], garras: Math.min(maxGarras, prev.garras + 1) }));
          markActive(b.xp);
          setFinished({ title: b.title, xp: b.xp, precision: Math.round((ok / total) * 100), bonus: true, garraGained: gained });
          setPlaying(null);
        }}
      />
    );
  }
  if (playing?.type === "bonus") {
    const b = playing.bonus;
    const complete = () => {
      update(prev => ({ ...prev, bonusDone: prev.bonusDone.includes(b.id) ? prev.bonusDone : [...prev.bonusDone, b.id] }));
      markActive(b.xp);
      setFinished({ title: b.title, xp: b.xp, precision: 100, bonus: true });
      setPlaying(null);
    };
    return b.kind === "debate"
      ? <DebateView bonus={b} onExit={() => setPlaying(null)} onDone={complete} />
      : b.kind === "numeros" ? <NumbersView bonus={b} sym={sym} onExit={() => setPlaying(null)} onDone={complete} /> : null;
  }
  if (finished) return <Complete f={finished} streak={p.streak} today={p.lessonsToday} goal={goal} plan={p.plan} onClose={() => setFinished(null)} />;

  const current = flat[currentIdx];
  const unitOfCurrent = current?.unit ?? section.units[0];
  const unitNumber = section.units.indexOf(unitOfCurrent) + 1;
  const reachableUnits = section.units.filter((u, i) => i === 0 || section.units[i - 1].lessons.every(l => p.completed.includes(l.id)) && section.units[i - 1].lessons.length > 0);

  return (
    <div style={{ color: C.text, fontFamily: "Manrope, sans-serif", paddingTop: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 4px 12px" }}>
        <Stat color="#FB923C" label={`${p.streak} ${p.streak === 1 ? "día" : "días"}`} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2.5 2.5 3 4 .5-3 0-5 0-8z" /></svg>} />
        <Stat color={C.gold} label={`${p.xp} XP`} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.gold} strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>} />
        <Stat color="#C4B5FD" label={`${p.garras} garras`} icon={<PawIcon color="#C4B5FD" size={20} />} />
      </div>

      <div style={{ display: "flex", gap: 6, padding: 4, background: C.card, borderRadius: 14 }} role="tablist">
        {(["camino", "profundiza"] as const).map(t => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "Manrope, sans-serif", fontSize: 14, fontWeight: 800, background: tab === t ? (t === "camino" ? C.violet : C.gold) : "transparent", color: tab === t ? (t === "camino" ? "#fff" : "#2A1E05") : C.soft }}>
            {t === "camino" ? "Camino" : "Profundiza · bonus"}
          </button>
        ))}
      </div>

      {noGarras && (
        <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 16, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.4)", display: "flex", gap: 12, alignItems: "center" }}>
          <Moneda size={44} mood="triste" />
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: "#FECDD3" }}>Te quedaste sin garras. Recupera una con un <b>Mito o realidad</b> en Profundiza, o vuelve mañana: se recargan cada día.</p>
        </div>
      )}

      {tab === "camino" ? (
        <>
          <div style={{ marginTop: 14, padding: "16px 18px", borderRadius: 18, background: C.violet, boxShadow: `0 5px 0 ${C.violetDark}` }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: "#E9DDFF" }}>SECCIÓN 1 · UNIDAD {unitNumber}</p>
            <p style={{ margin: "4px 0 0", fontSize: 21, fontWeight: 800, color: "#fff" }}>{unitOfCurrent.title}</p>
          </div>

          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "26px 0 10px" }}>
            {section.units.map((u, ui) => (
              <UnitPath key={u.id} unit={u} unitIndex={ui} flat={flat} currentIdx={currentIdx} completed={p.completed}
                onStart={(lesson) => { if (p.garras <= 0) { setNoGarras(true); return; } setNoGarras(false); setPlaying({ type: "lesson", unit: u, lesson }); }} />
            ))}
          </div>

          <div style={{ marginTop: 6, padding: "12px 14px", borderRadius: 14, background: C.card, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.soft }}>{p.plan === "six" ? "Plan 6 meses" : "Plan 1 año"} · Meta de hoy</p>
              <div style={{ marginTop: 8, height: 8, borderRadius: 4, background: C.line }}>
                <div style={{ width: `${Math.min(100, (p.lessonsToday / goal) * 100)}%`, height: 8, borderRadius: 4, background: C.green }} />
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>{Math.min(p.lessonsToday, goal)} / {goal}</p>
          </div>
        </>
      ) : (
        <Profundiza units={reachableUnits} done={p.bonusDone} onOpen={(b) => setPlaying({ type: "bonus", bonus: b })} />
      )}
    </div>
  );
}

function Stat({ color, label, icon }: { color: string; label: string; icon: React.ReactNode }) {
  return <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 15, color }}>{icon}{label}</div>;
}

const OFFSETS = [0, 45, 60, 25, -30, -55, -20];

function UnitPath({ unit, unitIndex, flat, currentIdx, completed, onStart }: {
  unit: Unit; unitIndex: number; flat: { unit: Unit; lesson: Lesson }[]; currentIdx: number; completed: string[]; onStart: (l: Lesson) => void;
}) {
  if (unit.lessons.length === 0) {
    return (
      <div style={{ width: "100%", padding: "14px 16px", borderRadius: 16, border: `1.5px dashed ${C.line2}`, display: "flex", alignItems: "center", gap: 12, boxSizing: "border-box" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6B5F85" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: C.soft }}>Unidad {unitIndex + 1} · {unit.title}</p>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: C.mute }}>Próximamente</p>
        </div>
      </div>
    );
  }
  return (
    <>
      {unitIndex > 0 && <p style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 800, color: C.mute }}>Unidad {unitIndex + 1} · {unit.title}</p>}
      {unit.lessons.map((l, li) => {
        const gi = flat.findIndex(x => x.lesson.id === l.id);
        const done = completed.includes(l.id);
        const isCurrent = gi === currentIdx;
        const x = OFFSETS[li % OFFSETS.length] - 25;
        if (isCurrent) {
          return (
            <div key={l.id} id="leccion-actual" style={{ transform: `translateX(${x}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative" }}>
              <div style={{ padding: "8px 14px", borderRadius: 12, background: "#fff", color: C.violetDark, fontWeight: 800, fontSize: 13 }}>EMPEZAR · {l.title}</div>
              <div style={{ position: "relative" }}>
              <button onClick={() => onStart(l)} aria-label={`Empezar ${l.title}`}
                style={{ width: 80, height: 80, borderRadius: "50%", border: "none", cursor: "pointer", background: C.violet, boxShadow: `0 6px 0 ${C.violetDark}, 0 0 0 8px rgba(124,58,237,0.22)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2l2.9 6.3 6.8.7-5.1 4.6 1.5 6.7L12 16.9 5.9 20.3l1.5-6.7L2.3 9l6.8-.7z" /></svg>
              </button>
              <div style={{ position: "absolute", left: "100%", marginLeft: 22, top: -6, pointerEvents: "none" }}><Moneda size={80} mood="feliz" /></div>
              </div>
            </div>
          );
        }
        return (
          <button key={l.id} onClick={() => done && onStart(l)} disabled={!done} aria-label={done ? `Repetir ${l.title}` : `${l.title}, bloqueada`}
            style={{ transform: `translateX(${x}px)`, width: 64, height: 64, borderRadius: "50%", border: "none", cursor: done ? "pointer" : "default", background: done ? C.gold : C.card2, boxShadow: `0 6px 0 ${done ? "#A9822F" : "#120D1F"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {done
              ? <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#3B2A08" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
              : <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6B5F85" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>}
          </button>
        );
      })}
    </>
  );
}

function PlanChooser({ onPick }: { onPick: (p: StudyPlan) => void }) {
  const [pick, setPick] = useState<StudyPlan>("year");
  const opt = (id: StudyPlan, title: string, sub: string) => (
    <button onClick={() => setPick(id)} aria-pressed={pick === id}
      style={{ textAlign: "left", padding: "16px 18px", borderRadius: 16, cursor: "pointer", background: pick === id ? "rgba(124,58,237,0.2)" : C.card, border: `2px solid ${pick === id ? C.lilac : C.line}`, color: C.text, fontFamily: "Manrope, sans-serif" }}>
      <p style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{title}</p>
      <p style={{ margin: "4px 0 0", fontSize: 13, color: C.soft }}>{sub}</p>
    </button>
  );
  return (
    <div style={{ color: C.text, fontFamily: "Manrope, sans-serif", display: "flex", flexDirection: "column", gap: 12, paddingTop: 16 }}>
      <div style={{ alignSelf: "center" }}><Moneda size={110} mood="feliz" /></div>
      <h1 style={{ margin: "6px 0 0", fontSize: 24, fontWeight: 800, textAlign: "center" }}>Elige tu ritmo</h1>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: C.soft, textAlign: "center" }}>El programa es el mismo: 6 secciones, de finanzas personales a contabilidad. Tú decides la velocidad y puedes cambiarla cuando quieras.</p>
      {opt("year", "Plan 1 año", "1 lección al día · unos 5 minutos")}
      {opt("six", "Plan 6 meses", "2 lecciones al día · unos 10 minutos")}
      <div style={{ marginTop: 8 }}><PrimaryButton onClick={() => onPick(pick)}>EMPEZAR</PrimaryButton></div>
    </div>
  );
}

function Complete({ f, streak, today, goal, plan, onClose }: { f: NonNullable<Finished>; streak: number; today: number; goal: number; plan: StudyPlan | null; onClose: () => void }) {
  const box = (label: string, value: string, color: string, ink: string) => (
    <div style={{ borderRadius: 16, border: `2px solid ${color}`, overflow: "hidden", textAlign: "center" }}>
      <p style={{ margin: 0, padding: 6, background: color, color: ink, fontSize: 11, fontWeight: 800, letterSpacing: "0.06em" }}>{label}</p>
      <p style={{ margin: 0, padding: "14px 4px", fontSize: 22, fontWeight: 800, color }}>{value}</p>
    </div>
  );
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, background: C.bg, color: C.text, fontFamily: "Manrope, sans-serif", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 448, display: "flex", flexDirection: "column", alignItems: "center", padding: "56px 20px 24px", boxSizing: "border-box" }}>
        <Moneda size={170} mood="celebrando" />
        <h1 style={{ margin: "18px 0 0", fontSize: 28, fontWeight: 800, color: C.gold, textAlign: "center" }}>{f.bonus ? "¡Bonus completado!" : "¡Lección completa!"}</h1>
        <p style={{ margin: "6px 0 0", fontSize: 15, color: C.soft, textAlign: "center" }}>{f.title}</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, width: "100%", marginTop: 26 }}>
          {box("XP GANADO", `+${f.xp}`, C.gold, "#2A1E05")}
          {box("PRECISIÓN", `${f.precision}%`, C.green, "#052E16")}
        </div>
        <div style={{ marginTop: 14, width: "100%", boxSizing: "border-box", padding: "14px 16px", borderRadius: 16, background: C.card, fontSize: 14, lineHeight: 1.45 }}>
          <b>Racha de {streak} {streak === 1 ? "día" : "días"}.</b>{" "}
          {f.garraGained ? "Además recuperaste una garra. " : ""}
          {!f.bonus && (today >= goal ? `Cumpliste tu meta de hoy del ${plan === "six" ? "plan de 6 meses" : "plan de 1 año"}.` : `Te falta ${goal - today} lección para tu meta de hoy.`)}
        </div>
        <div style={{ flex: 1 }} />
        <PrimaryButton onClick={onClose}>CONTINUAR</PrimaryButton>
      </div>
    </div>
  );
}

function Profundiza({ units, done, onOpen }: { units: Unit[]; done: string[]; onOpen: (b: Bonus) => void }) {
  const meta: Record<Bonus["kind"], { label: string; color: string }> = {
    debate: { label: "PENSAMIENTO CRÍTICO", color: "#F0ABFC" },
    mito: { label: "MITO O REALIDAD · RECUPERA UNA GARRA", color: "#FDBA74" },
    numeros: { label: "CON TUS NÚMEROS", color: "#86EFAC" },
  };
  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Profundiza</h2>
          <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5, color: C.soft }}>Para ir más allá de la lección. Ganas XP extra y no pierdes garras.</p>
        </div>
        <Moneda size={64} mood="pensando" />
      </div>
      {units.filter(u => BONUS[u.id]).map(u => (
        <div key={u.id}>
          <p style={{ margin: "18px 0 10px", fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: C.mute }}>DE LA UNIDAD · {u.title.toUpperCase()}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {BONUS[u.id].map(b => (
              <button key={b.id} onClick={() => onOpen(b)}
                style={{ textAlign: "left", padding: "14px 16px", borderRadius: 16, background: C.card, border: `2px solid ${done.includes(b.id) ? "#3F6B4A" : C.line}`, color: C.text, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, fontWeight: 800, letterSpacing: "0.06em" }}>
                  <span style={{ color: meta[b.kind].color }}>{meta[b.kind].label}</span>
                  <span style={{ color: done.includes(b.id) ? "#86EFAC" : C.gold, whiteSpace: "nowrap" }}>{done.includes(b.id) ? "HECHO" : `+${b.xp} XP · ${b.minutes} min`}</span>
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 16, fontWeight: 800 }}>{b.title}</p>
              </button>
            ))}
          </div>
        </div>
      ))}
      <p style={{ margin: "18px 0 0", fontSize: 13, color: C.mute, textAlign: "center" }}>Se agregan bonus nuevos con cada unidad que desbloqueas.</p>
    </div>
  );
}

function Shell({ title, onExit, children }: { title: string; onExit: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, background: C.bg, color: C.text, fontFamily: "Manrope, sans-serif", display: "flex", justifyContent: "center", overflowY: "auto" }}>
      <div style={{ width: "100%", maxWidth: 448, padding: "18px 20px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", minHeight: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onExit} aria-label="Cerrar" style={{ width: 44, height: 44, background: "none", border: "none", cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.mute} strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: C.gold }}>{title}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function DebateView({ bonus, onExit, onDone }: { bonus: Extract<Bonus, { kind: "debate" }>; onExit: () => void; onDone: () => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const col = (title: string, items: string[], color: string) => (
    <div style={{ padding: "14px 16px", borderRadius: 16, background: C.card, borderTop: `3px solid ${color}` }}>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color }}>{title}</p>
      {items.map((t, i) => <p key={i} style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.5, color: "#D9D0EA" }}>• {t}</p>)}
    </div>
  );
  return (
    <Shell title="PENSAMIENTO CRÍTICO" onExit={onExit}>
      <h1 style={{ margin: "12px 0 0", fontSize: 24, lineHeight: 1.3, fontWeight: 800 }}>{bonus.title}</h1>
      <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.5, color: C.soft }}>{bonus.intro}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
        {col("A favor", bonus.favor, C.green)}
        {col("En contra", bonus.contra, "#FB7185")}
      </div>
      <p style={{ margin: "20px 0 10px", fontSize: 16, fontWeight: 800 }}>{bonus.question}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {bonus.options.map((o, i) => (
          <button key={i} onClick={() => !answered && setPick(i)} aria-pressed={pick === i}
            style={{ textAlign: "left", padding: "14px 16px", borderRadius: 14, cursor: "pointer", background: pick === i ? "rgba(124,58,237,0.2)" : C.card, border: `2px solid ${pick === i ? C.lilac : C.line}`, color: C.text, font: "700 15px Manrope, sans-serif" }}>{o}</button>
        ))}
      </div>
      {answered && (
        <div style={{ marginTop: 16, padding: "14px 16px", borderRadius: 16, background: "rgba(232,182,76,0.1)", display: "flex", gap: 12, alignItems: "center" }}>
          <Moneda size={48} mood="feliz" />
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#FDE9B8" }}>No hay respuesta única: lo importante es decidir con argumentos. {bonus.closing}</p>
        </div>
      )}
      <div style={{ flex: 1, minHeight: 20 }} />
      {answered
        ? <PrimaryButton onClick={onDone}>TERMINAR</PrimaryButton>
        : <PrimaryButton onClick={() => setAnswered(true)} disabled={pick === null}>ELEGIR MI POSTURA</PrimaryButton>}
    </Shell>
  );
}

function NumbersView({ bonus, sym, onExit, onDone }: { bonus: Extract<Bonus, { kind: "numeros" }>; sym: string; onExit: () => void; onDone: () => void }) {
  const list = useMemo(() => loadMovements(), []);
  const thisWeek = spentInWeek(list, undefined, 0);
  const lastWeek = spentInWeek(list, undefined, 1);
  const byCat: Record<string, number> = {};
  list.filter(m => m.type === "gasto").forEach(m => { byCat[m.category] = (byCat[m.category] || 0) + m.amount; });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const hasData = list.some(m => m.type === "gasto");
  return (
    <Shell title="CON TUS NÚMEROS" onExit={onExit}>
      <h1 style={{ margin: "12px 0 0", fontSize: 24, lineHeight: 1.3, fontWeight: 800 }}>{bonus.title}</h1>
      {!hasData ? (
        <div style={{ marginTop: 20, padding: 18, borderRadius: 16, background: C.card, display: "flex", gap: 12, alignItems: "center" }}>
          <Moneda size={56} mood="pensando" />
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#D9D0EA" }}>Todavía no tienes gastos anotados. Anota tus gastos de esta semana con el botón + y vuelve: este ejercicio se arma con tus propios números.</p>
        </div>
      ) : bonus.focus === "top" ? (
        <div style={{ marginTop: 20, padding: 18, borderRadius: 16, background: C.card }}>
          <p style={{ margin: 0, fontSize: 13, color: C.mute }}>Tu categoría con más gasto</p>
          <p style={{ margin: "6px 0 0", fontSize: 26, fontWeight: 800 }}>{top[0]} · {money(top[1], sym)}</p>
          <p style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.55, color: "#D9D0EA" }}>Piensa como analista: ¿cuánto de esto fue necesidad y cuánto deseo? Si recortaras un 20%, ahorrarías {money(Math.round(top[1] * 0.2), sym)} con el mismo ritmo de gasto.</p>
        </div>
      ) : (
        <div style={{ marginTop: 20, padding: 18, borderRadius: 16, background: C.card }}>
          <p style={{ margin: 0, fontSize: 13, color: C.mute }}>Gasto de esta semana</p>
          <p style={{ margin: "6px 0 0", fontSize: 26, fontWeight: 800 }}>{money(thisWeek, sym)}</p>
          <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.55, color: "#D9D0EA" }}>
            {lastWeek > 0 ? `La semana pasada fueron ${money(lastWeek, sym)}. ` : "Cuando tengas una semana completa anotada, Richy la comparará con esta. "}
            Pregúntate: ¿qué gasto de esta semana no repetirías?
          </p>
        </div>
      )}
      <div style={{ flex: 1, minHeight: 20 }} />
      <PrimaryButton onClick={onDone} disabled={!hasData}>{hasData ? "TERMINAR" : "ANOTA GASTOS PRIMERO"}</PrimaryButton>
    </Shell>
  );
}

export { fmt };
