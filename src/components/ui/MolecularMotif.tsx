// PH-02. Original line art: atoms and bonds. Decorative only. Does not imitate any client artwork.
type Props = { className?: string; variant?: 1 | 2; tone?: "teal" | "mint" };
export function MolecularMotif({ className = "", variant = 1, tone = "teal" }: Props) {
  const c = tone === "teal" ? "var(--color-teal)" : "var(--color-mint)";
  const sets = {
    1: { atoms: [[60, 70, 26], [190, 40, 14], [250, 130, 34], [150, 190, 18], [70, 250, 12], [300, 270, 20]], bonds: [[0, 1], [0, 3], [1, 2], [2, 3], [3, 4], [2, 5]] },
    2: { atoms: [[40, 150, 18], [140, 80, 30], [240, 130, 14], [250, 230, 24], [130, 260, 12], [330, 60, 16]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 4], [2, 5]] },
  } as const;
  const s = sets[variant];
  return (
    <svg viewBox="0 0 360 320" className={className} fill="none" aria-hidden="true" focusable="false">
      {s.bonds.map(([a, b], i) => <line key={i} x1={s.atoms[a][0]} y1={s.atoms[a][1]} x2={s.atoms[b][0]} y2={s.atoms[b][1]} stroke={c} strokeWidth="1.25" strokeOpacity="0.7" />)}
      {s.atoms.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} stroke={c} strokeWidth="1.25" fill={tone === "teal" ? "var(--color-white)" : "transparent"} fillOpacity="0.6" />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill={c} fillOpacity="0.25" />
        </g>
      ))}
    </svg>
  );
}
