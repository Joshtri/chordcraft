interface Props {
  /** Frets per string, low E first. -1 = muted, 0 = open. */
  shape: number[];
  name: string;
  className?: string;
}

const STRINGS = 6;
const FRETS = 5;
const W = 120;
const H = 140;
const LEFT = 18;
const TOP = 28;
const GAP_X = (W - LEFT - 12) / (STRINGS - 1);
const GAP_Y = (H - TOP - 8) / FRETS;

/** A fretboard diagram drawn as SVG, in the same style as the app. */
export function ChordDiagram({ shape, name, className = '' }: Props) {
  const fretted = shape.filter((f) => f > 0);
  const highest = Math.max(0, ...fretted);
  const base = highest <= FRETS ? 1 : Math.min(...fretted);
  const x = (s: number) => LEFT + s * GAP_X;
  const y = (fret: number) => TOP + (fret - base + 0.5) * GAP_Y;

  // a barre: the lowest fretted fret held across from the first string that uses it
  const barreFret = fretted.length ? Math.min(...fretted) : 0;
  const barreStrings = shape.map((f, s) => (f === barreFret ? s : -1)).filter((s) => s >= 0);
  const hasBarre = barreFret > 0 && barreStrings.length >= 3 && shape.slice(barreStrings[0]).every((f) => f >= barreFret);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={name} className={className}>
      {/* nut or fret number */}
      {base === 1 ? (
        <rect x={LEFT - 1} y={TOP - 3} width={GAP_X * 5 + 2} height={4} rx={1} className="fill-fg" />
      ) : (
        <text x={2} y={TOP + GAP_Y * 0.65} fontSize={10} className="fill-fg-muted font-sans">
          {base}
        </text>
      )}
      {Array.from({ length: FRETS + 1 }, (_, i) => (
        <line key={`f${i}`} x1={LEFT} x2={x(5)} y1={TOP + i * GAP_Y} y2={TOP + i * GAP_Y} className="stroke-line-strong" strokeWidth={1} />
      ))}
      {Array.from({ length: STRINGS }, (_, s) => (
        <line key={`s${s}`} x1={x(s)} x2={x(s)} y1={TOP} y2={TOP + FRETS * GAP_Y} className="stroke-line-strong" strokeWidth={1} />
      ))}
      {hasBarre && (
        <rect
          x={x(barreStrings[0]) - 6}
          y={y(barreFret) - 6}
          width={x(5) - x(barreStrings[0]) + 12}
          height={12}
          rx={6}
          className="fill-accent"
        />
      )}
      {shape.map((fret, s) =>
        fret < 0 ? (
          <text key={s} x={x(s)} y={TOP - 10} textAnchor="middle" fontSize={10} className="fill-fg-muted font-sans">
            ×
          </text>
        ) : fret === 0 ? (
          <circle key={s} cx={x(s)} cy={TOP - 13} r={3.5} fill="none" className="stroke-fg-muted" strokeWidth={1.25} />
        ) : hasBarre && fret === barreFret ? null : (
          <circle key={s} cx={x(s)} cy={y(fret)} r={6} className="fill-accent" />
        ),
      )}
    </svg>
  );
}
