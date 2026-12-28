const STRIPES = [0, 1, 2, 3, 4, 5, 6, 7];

/** Decorative drawing of the shop. */
export function Storefront() {
  return (
    <svg viewBox="0 0 480 388" aria-hidden="true">
      <rect x="50" y="110" width="380" height="270" fill="var(--wall)" />
      <rect x="78" y="200" width="190" height="130" fill="var(--glass)" />
      <rect x="78" y="296" width="190" height="8" fill="var(--ink)" />
      <path d="M103 252v-26M111 252v-34M119 252v-22" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
      <rect x="98" y="250" width="26" height="46" rx="4" fill="var(--tomato)" />
      <rect x="146" y="238" width="44" height="58" rx="3" fill="var(--ink)" />
      <rect x="153" y="238" width="4" height="58" fill="var(--sun)" />
      <path d="M212 296h40l-6-32h-28z" fill="var(--wall)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <rect x="302" y="200" width="96" height="180" fill="var(--ink)" />
      <rect x="316" y="214" width="68" height="84" fill="var(--glass)" />
      <circle cx="384" cy="318" r="5" fill="var(--sun)" />
      {STRIPES.map((i) => (
        <path
          key={i}
          d={`M${30 + i * 52.5} 90h52.5v64a26.25 26.25 0 0 1-52.5 0z`}
          fill={i % 2 ? "var(--wall)" : "var(--tomato)"}
          stroke="var(--ink)"
          strokeWidth="3"
        />
      ))}
      <rect x="28" y="70" width="424" height="22" fill="var(--ink)" />
      <rect x="0" y="380" width="480" height="8" fill="var(--ink)" />
    </svg>
  );
}
