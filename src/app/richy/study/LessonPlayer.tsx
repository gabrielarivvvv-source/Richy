import { useMemo, useState } from "react";
import { Moneda } from "../Moneda";
import type { Exercise } from "./content";

export const C = {
  bg: "#0B0717", card: "#151027", card2: "#1E1730", line: "#2A2038", line2: "#3B2F55",
  text: "#EDE8F5", soft: "#B8AED0", mute: "#9C8AB8", violet: "#7C3AED", violetDark: "#5B21B6",
  lilac: "#A78BFA", gold: "#E8B64C", green: "#22C55E", red: "#F43F5E",
};

export const fmt = (s: string, sym: string) => s.split("{m}").join(sym);

const TAGS: Record<Exercise["kind"], string> = { choice: "ELIGE", truefalse: "VERDADERO O FALSO", classify: "CLASIFICA", number: "CALCULA" };

export function PrimaryButton({ children, onClick, disabled, color = C.violet, shadow = C.violetDark }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; color?: string; shadow?: string }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ width: "100%", padding: 16, borderRadius: 16, border: "none", background: disabled ? C.card2 : color, boxShadow: disabled ? "none" : `0 5px 0 ${shadow}`, color: disabled ? "#6B5F85" : "#fff", fontWeight: 800, fontSize: 16, letterSpacing: "0.04em", cursor: disabled ? "default" : "pointer", fontFamily: "Manrope, sans-serif" }}>
      {children}
    </button>
  );
}

export function PawIcon({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <ellipse cx="12" cy="16" rx="5" ry="4" /><circle cx="6" cy="10" r="2.2" /><circle cx="10" cy="6.5" r="2.2" /><circle cx="14" cy="6.5" r="2.2" /><circle cx="18" cy="10" r="2.2" />
    </svg>
  );
}

type Result = { ok: boolean; correctText: string };

function checkExercise(ex: Exercise, answer: unknown, sym: string): Result {
  switch (ex.kind) {
    case "choice": return { ok: answer === ex.answer, correctText: fmt(ex.options[ex.answer], sym) };
    case "truefalse": return { ok: answer === ex.answer, correctText: ex.answer ? "Verdadero" : "Falso" };
    case "number": {
      const v = Number(String(answer ?? "").replace(/[^0-9.]/g, ""));
      return { ok: Math.abs(v - ex.answer) < 0.01, correctText: `${ex.money ? sym : ""}${ex.answer.toLocaleString("en")}` };
    }
    case "classify": {
      const placed = answer as Record<number, 0 | 1>;
      const ok = ex.items.every((it, i) => placed[i] === it.bin);
      return { ok, correctText: ex.items.map(it => `${it.label}: ${ex.bins[it.bin]}`).join(" · ") };
    }
  }
}

function isReady(ex: Exercise, answer: unknown) {
  if (ex.kind === "classify") return Object.keys((answer as object) || {}).length === ex.items.length;
  if (ex.kind === "number") return String(answer ?? "").trim() !== "";
  return answer !== undefined && answer !== null;
}

/** Reproduce una lista de ejercicios. Los que se fallan se repiten al final, como en Duolingo. */
export function LessonPlayer({ title, exercises, sym, garras, useGarras, onWrong, onExit, onFinish, onOutOfGarras }: {
  title: string; exercises: Exercise[]; sym: string; garras: number; useGarras: boolean;
  onWrong: () => void; onExit: () => void; onFinish: (firstTryCorrect: number, total: number) => void; onOutOfGarras: () => void;
}) {
  const [queue, setQueue] = useState<number[]>(() => exercises.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [answer, setAnswer] = useState<unknown>(undefined);
  const [result, setResult] = useState<Result | null>(null);
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [lives, setLives] = useState(garras);
  const idx = queue[pos];
  const ex = exercises[idx];
  const done = pos; // ejercicios superados
  const progress = Math.round((done / queue.length) * 100);

  function check() {
    const r = checkExercise(ex, answer, sym);
    setResult(r);
    if (!r.ok) {
      setMissed(prev => new Set(prev).add(idx));
      setQueue(q => [...q, idx]);
      if (useGarras) { onWrong(); setLives(l => l - 1); }
    }
  }
  function next() {
    if (useGarras && lives <= 0) { onOutOfGarras(); return; }
    if (pos + 1 >= queue.length) { onFinish(exercises.length - missed.size, exercises.length); return; }
    setPos(pos + 1); setAnswer(undefined); setResult(null);
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, background: C.bg, color: C.text, fontFamily: "Manrope, sans-serif", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 448, display: "flex", flexDirection: "column", padding: "18px 20px 24px", boxSizing: "border-box", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button onClick={onExit} aria-label="Salir de la lección" style={{ width: 44, height: 44, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.mute} strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la lección" style={{ flex: 1, height: 14, borderRadius: 7, background: C.card2 }}>
            <div style={{ width: `${progress}%`, height: 14, borderRadius: 7, background: C.green, transition: "width .3s" }} />
          </div>
          {useGarras ? (
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 800, color: lives <= 1 ? "#FB7185" : "#C4B5FD" }} aria-label={`${lives} garras`}>
              <PawIcon color={lives <= 1 ? "#FB7185" : "#C4B5FD"} />{lives}
            </div>
          ) : <span style={{ fontSize: 12, fontWeight: 800, color: C.gold }}>BONUS</span>}
        </div>

        <div style={{ flex: 1, overflowY: "auto", paddingBottom: result ? 260 : 0 }}>
          <p style={{ margin: "22px 0 0", fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: C.lilac }}>
            {(ex.kind === "choice" && ex.tag) || TAGS[ex.kind]} · {title.toUpperCase()}
          </p>
          {"context" in ex && ex.context && (
            <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 16, background: C.card, fontSize: 14, lineHeight: 1.55, color: "#D9D0EA" }}>{fmt(ex.context, sym)}</div>
          )}
          <h1 style={{ margin: "14px 0 0", fontSize: 22, lineHeight: 1.3, fontWeight: 800 }}>{fmt(ex.prompt, sym)}</h1>
          <div style={{ marginTop: 18 }}>
            <ExerciseBody key={pos} ex={ex} sym={sym} answer={answer} setAnswer={setAnswer} locked={!!result} />
          </div>
        </div>

        {!result && (
          <PrimaryButton onClick={check} disabled={!isReady(ex, answer)}>COMPROBAR</PrimaryButton>
        )}

        {result && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 20px 24px", borderRadius: "24px 24px 0 0", background: result.ok ? "#0B2A18" : "#2A0F1C", borderTop: `2px solid ${result.ok ? C.green : C.red}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Moneda size={56} mood={result.ok ? "feliz" : "triste"} />
              <p style={{ margin: 0, fontSize: 19, fontWeight: 800, color: result.ok ? "#86EFAC" : "#FDA4AF" }}>
                {result.ok ? "¡Correcto!" : "No es la respuesta"}
              </p>
            </div>
            {!result.ok && <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 700, color: "#FECDD3" }}>Respuesta: {result.correctText}</p>}
            <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.55, color: result.ok ? "#D1FAE5" : "#FBD5DC" }}>{fmt(ex.explain, sym)}</p>
            {!result.ok && <p style={{ margin: "8px 0 0", fontSize: 12, color: "#FDA4AF" }}>Este ejercicio volverá al final para que lo practiques.</p>}
            <div style={{ marginTop: 16 }}>
              <PrimaryButton onClick={next} color={result.ok ? C.green : C.red} shadow={result.ok ? "#15803D" : "#9F1239"}>CONTINUAR</PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function optionStyle(selected: boolean): React.CSSProperties {
  return {
    width: "100%", textAlign: "left", padding: "14px 16px", borderRadius: 14, cursor: "pointer",
    background: selected ? "rgba(124,58,237,0.2)" : C.card, border: `2px solid ${selected ? C.lilac : C.line}`,
    color: selected ? "#fff" : "#D9D0EA", font: "700 15px Manrope, sans-serif", lineHeight: 1.4,
  };
}

function ExerciseBody({ ex, sym, answer, setAnswer, locked }: { ex: Exercise; sym: string; answer: unknown; setAnswer: (a: unknown) => void; locked: boolean }) {
  if (ex.kind === "choice") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {ex.options.map((o, i) => (
          <button key={i} disabled={locked} onClick={() => setAnswer(i)} style={optionStyle(answer === i)}>{fmt(o, sym)}</button>
        ))}
      </div>
    );
  }
  if (ex.kind === "truefalse") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[true, false].map(v => (
          <button key={String(v)} disabled={locked} onClick={() => setAnswer(v)} style={{ ...optionStyle(answer === v), textAlign: "center", padding: "22px 10px", fontSize: 17 }}>
            {v ? "Verdadero" : "Falso"}
          </button>
        ))}
      </div>
    );
  }
  if (ex.kind === "number") {
    return (
      <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 16, background: C.card, border: `2px solid ${C.line2}` }}>
        <span style={{ fontSize: 24, fontWeight: 800, color: C.mute }}>{ex.money ? sym : ""}</span>
        <input inputMode="decimal" autoFocus disabled={locked} value={String(answer ?? "")} aria-label="Tu respuesta"
          onChange={e => setAnswer(e.target.value.replace(/[^0-9.,]/g, "").replace(",", ""))}
          placeholder="Escribe el resultado"
          style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 24, fontWeight: 800, fontFamily: "Manrope, sans-serif" }} />
      </label>
    );
  }
  return <Classify ex={ex} answer={(answer as Record<number, 0 | 1>) || {}} setAnswer={setAnswer} locked={locked} />;
}

function Classify({ ex, answer, setAnswer, locked }: { ex: Extract<Exercise, { kind: "classify" }>; answer: Record<number, 0 | 1>; setAnswer: (a: unknown) => void; locked: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const pool = useMemo(() => ex.items.map((_, i) => i).filter(i => answer[i] === undefined), [ex, answer]);
  function place(bin: 0 | 1) {
    if (picked === null || locked) return;
    setAnswer({ ...answer, [picked]: bin }); setPicked(null);
  }
  function unplace(i: number) {
    if (locked) return;
    const next = { ...answer }; delete next[i]; setAnswer(next);
  }
  return (
    <div>
      <p style={{ margin: "0 0 12px", fontSize: 13, color: C.soft }}>Toca una opción y luego la columna donde va.</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {([0, 1] as const).map(bin => (
          <div key={bin} style={{ border: `2px dashed ${picked !== null ? C.lilac : C.line2}`, borderRadius: 16, padding: 10, minHeight: 150, display: "flex", flexDirection: "column", gap: 8 }}>
            <button onClick={() => place(bin)} disabled={locked}
              style={{ background: picked !== null ? "rgba(124,58,237,0.25)" : "transparent", border: "none", borderRadius: 10, padding: 8, color: C.text, fontWeight: 800, fontSize: 15, cursor: picked !== null ? "pointer" : "default", fontFamily: "Manrope, sans-serif" }}>
              {ex.bins[bin].toUpperCase()}
            </button>
            {ex.items.map((it, i) => answer[i] === bin && (
              <button key={i} onClick={() => unplace(i)} disabled={locked} aria-label={`Quitar ${it.label}`}
                style={{ padding: 10, borderRadius: 12, background: C.card2, border: `2px solid ${C.line2}`, color: C.text, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>{it.label}</button>
            ))}
          </div>
        ))}
      </div>
      {pool.length > 0 && <p style={{ margin: "18px 0 10px", fontSize: 13, fontWeight: 700, color: C.mute }}>Por clasificar</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {pool.map(i => (
          <button key={i} onClick={() => setPicked(picked === i ? null : i)} disabled={locked} aria-pressed={picked === i}
            style={{ padding: "12px 16px", borderRadius: 12, background: picked === i ? "rgba(124,58,237,0.3)" : C.card, border: `2px solid ${picked === i ? C.lilac : "#4B3A70"}`, boxShadow: `0 4px 0 ${C.line}`, color: C.text, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "Manrope, sans-serif" }}>
            {ex.items[i].label}
          </button>
        ))}
      </div>
    </div>
  );
}
