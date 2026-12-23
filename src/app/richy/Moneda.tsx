// Mascota temporal de Richy: una moneda con expresiones.
export type MonedaMood = "neutral" | "feliz" | "pensando" | "triste" | "celebrando";

const INK = "#3B2A08";

export function Moneda({ size = 64, mood = "neutral", hat = false }: { size?: number; mood?: MonedaMood; hat?: boolean }) {
  return (
    <svg width={size} height={size * 136 / 120} viewBox="0 -16 120 136" role="img" aria-label={`Moneda de Richy, ${mood}`}>
      <ellipse cx="60" cy="116" rx="34" ry="4" fill="#000" opacity="0.3" />
      <circle cx="60" cy="60" r="52" fill="#C9962F" />
      <circle cx="60" cy="57" r="52" fill="#E8B64C" />
      <circle cx="60" cy="57" r="43" fill="none" stroke="#F7D98A" strokeWidth="2.5" />
      <path d="M30 30 C38 20 50 15 62 15" stroke="#FFF3C9" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.85" />
      {hat && (
        <g fill="#2A2038" stroke="#F7D98A" strokeWidth="1.5">
          <rect x="45" y="-14" width="30" height="26" rx="3" />
          <rect x="45.75" y="3" width="28.5" height="5" fill="#7C3AED" stroke="none" />
          <rect x="33" y="9" width="54" height="5" rx="2.5" />
        </g>
      )}
      {mood === "neutral" && (
        <g>
          <ellipse cx="46" cy="54" rx="5" ry="7" fill={INK} />
          <ellipse cx="74" cy="54" rx="5" ry="7" fill={INK} />
          <circle cx="47.5" cy="51.5" r="1.8" fill="#FFF3C9" />
          <circle cx="75.5" cy="51.5" r="1.8" fill="#FFF3C9" />
          <path d="M48 72 C54 78 66 78 72 72" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {(mood === "feliz" || mood === "celebrando") && (
        <g>
          <path d="M39 56 C42 48 50 48 53 56" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M67 56 C70 48 78 48 81 56" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={mood === "celebrando" ? "M42 66 C46 88 74 88 78 66 Z" : "M45 68 C49 83 71 83 75 68 Z"} fill={INK} />
          <path d="M52 77 C56 81 64 81 68 77 C64 73 56 73 52 77 Z" fill="#F07A8E" />
          <circle cx="36" cy="68" r="5" fill="#F59E7B" opacity="0.55" />
          <circle cx="84" cy="68" r="5" fill="#F59E7B" opacity="0.55" />
        </g>
      )}
      {mood === "celebrando" && (
        <g>
          <path d="M8 20 L10 26 L16 28 L10 30 L8 36 L6 30 L0 28 L6 26 Z" fill="#A78BFA" />
          <path d="M110 4 L112 9 L117 11 L112 13 L110 18 L108 13 L103 11 L108 9 Z" fill="#F7D98A" />
          <path d="M112 80 L113.5 84 L117.5 85.5 L113.5 87 L112 91 L110.5 87 L106.5 85.5 L110.5 84 Z" fill="#A78BFA" />
        </g>
      )}
      {mood === "pensando" && (
        <g>
          <path d="M38 44 L54 46" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M66 42 C71 37 78 37 82 41" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="47" cy="55" rx="4.5" ry="5" fill={INK} />
          <ellipse cx="74" cy="53" rx="5" ry="7" fill={INK} />
          <path d="M50 75 L70 72" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {mood === "triste" && (
        <g>
          <path d="M37 50 L52 45" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M83 50 L68 45" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="46" cy="58" rx="4.5" ry="5.5" fill={INK} />
          <ellipse cx="74" cy="58" rx="4.5" ry="5.5" fill={INK} />
          <path d="M48 80 C54 72 66 72 72 80" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M80 64 C80 70 86 70 86 64 C86 61 83 58 83 56 C83 58 80 61 80 64 Z" fill="#7DD3FC" />
        </g>
      )}
    </svg>
  );
}
