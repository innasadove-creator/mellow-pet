// Ілюстрації товарів у єдиному стилі бренду. viewBox 200×200, предмет по центру.

const PawMark = ({ x, y, s = 1, fill = '#1E1611', o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={o}>
    <ellipse cx="0" cy="4" rx="7.5" ry="6.3" />
    <circle cx="-8.5" cy="-4.5" r="3.2" /><circle cx="-3" cy="-9.5" r="3.2" />
    <circle cx="3" cy="-9.5" r="3.2" /><circle cx="8.5" cy="-4.5" r="3.2" />
  </g>
);

const shapes = {
  bag: ({ c1, c2 }) => (
    <>
      <path d="M52 52 L148 52 L156 168 Q100 176 44 168 Z" fill={c1} />
      <path d="M52 52 L148 52 L150 64 L50 64 Z" fill="#000" opacity="0.12" />
      <path d="M58 40 L142 40 L148 52 L52 52 Z" fill={c1} />
      <path d="M62 44 h76" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
      <rect x="64" y="86" width="72" height="58" rx="14" fill={c2} />
      <PawMark x={100} y={110} s={1.1} fill={c1} />
      <rect x="78" y="128" width="44" height="5" rx="2.5" fill={c1} opacity="0.6" />
      <path d="M140 64 L146 160" stroke="#fff" strokeOpacity="0.18" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  can: ({ c1, c2 }) => (
    <>
      <ellipse cx="100" cy="150" rx="46" ry="12" fill={c1} />
      <rect x="54" y="78" width="92" height="72" fill={c2} />
      <rect x="54" y="92" width="92" height="40" fill={c1} />
      <ellipse cx="100" cy="78" rx="46" ry="12" fill="#D8D2CB" />
      <ellipse cx="100" cy="78" rx="38" ry="8" fill="#C4BDB5" />
      <path d="M86 76 h28" stroke="#A9A198" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 112 q10 -10 22 0 q12 10 22 0" stroke={c2} strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="118" cy="109" r="2.5" fill={c2} />
      <rect x="62" y="80" width="8" height="68" fill="#fff" opacity="0.25" />
    </>
  ),
  ball: ({ c1 }) => (
    <>
      <circle cx="100" cy="112" r="50" fill={c1} />
      <circle cx="100" cy="112" r="50" fill="url(#pa-shine)" />
      <path d="M56 92 C 82 100 82 128 58 140 M144 92 C 118 100 118 128 142 140" stroke="#FBE3D3" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="84" cy="88" r="9" fill="#fff" opacity="0.3" />
    </>
  ),
  bed: ({ c1, c2 }) => (
    <>
      <ellipse cx="100" cy="132" rx="82" ry="34" fill={c1} />
      <ellipse cx="100" cy="122" rx="82" ry="30" fill={c2} />
      <ellipse cx="100" cy="124" rx="54" ry="18" fill={c1} opacity="0.75" />
      <ellipse cx="100" cy="128" rx="46" ry="13" fill={c2} />
      <path d="M30 118 q8 -10 18 -2 M152 116 q10 -8 18 2" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="92" y="143" width="16" height="10" rx="2" fill="#1E1611" />
    </>
  ),
  shampoo: ({ c1, c2 }) => (
    <>
      <rect x="90" y="30" width="20" height="18" rx="3" fill="#2E2420" />
      <path d="M110 36 h14 q6 0 6 6" stroke="#2E2420" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M72 62 Q72 48 86 48 L114 48 Q128 48 128 62 L132 156 Q132 168 120 168 L80 168 Q68 168 68 156 Z" fill={c1} />
      <rect x="78" y="90" width="44" height="52" rx="10" fill={c2} />
      <PawMark x={100} y={112} s={0.9} fill={c1} />
      <rect x="86" y="128" width="28" height="4" rx="2" fill={c1} opacity="0.7" />
      <rect x="74" y="60" width="7" height="94" rx="3.5" fill="#fff" opacity="0.5" />
    </>
  ),
  jar: ({ c1, c2 }) => (
    <>
      <rect x="64" y="42" width="72" height="24" rx="6" fill="#2E2420" />
      <rect x="58" y="64" width="84" height="104" rx="18" fill={c1} />
      <rect x="66" y="92" width="68" height="50" rx="10" fill={c2} />
      <PawMark x={100} y={112} s={0.95} fill={c1} />
      <rect x="82" y="128" width="36" height="4" rx="2" fill={c1} opacity="0.6" />
      <rect x="64" y="72" width="7" height="88" rx="3.5" fill="#fff" opacity="0.22" />
      <ellipse cx="150" cy="160" rx="10" ry="5.5" fill={c2} transform="rotate(-20 150 160)" />
      <ellipse cx="44" cy="164" rx="10" ry="5.5" fill={c2} transform="rotate(25 44 164)" />
    </>
  ),
  brush: ({ c1, c2 }) => (
    <g transform="rotate(-28 100 110)">
      <rect x="92" y="96" width="16" height="84" rx="8" fill={c1} />
      <rect x="54" y="40" width="92" height="64" rx="24" fill={c1} />
      <rect x="62" y="48" width="76" height="48" rx="18" fill={c2} />
      {Array.from({ length: 6 }).map((_, i) =>
        Array.from({ length: 4 }).map((__, j) => (
          <circle key={`${i}-${j}`} cx={72 + i * 11} cy={58 + j * 10} r="2.2" fill="#E9DCCB" />
        ))
      )}
      <rect x="96" y="150" width="8" height="20" rx="4" fill="#fff" opacity="0.3" />
    </g>
  ),
  leash: ({ c1, c2 }) => (
    <>
      <path d="M70 60 C 30 70 30 150 90 152 C 150 154 168 110 150 86" stroke={c2} strokeWidth="8" fill="none" strokeLinecap="round" />
      <rect x="96" y="54" width="72" height="54" rx="26" fill={c1} />
      <rect x="108" y="96" width="30" height="40" rx="12" fill={c1} />
      <circle cx="132" cy="80" r="12" fill={c2} />
      <rect x="62" y="52" width="16" height="14" rx="4" fill="#B6A89A" />
      <circle cx="70" cy="70" r="7" fill="none" stroke="#B6A89A" strokeWidth="4" />
    </>
  ),
};

export default function ProductArt({ art, className = '' }) {
  const Shape = shapes[art.type] || shapes.bag;
  return (
    <svg viewBox="0 0 200 200" className={`product-art ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="pa-shine" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="174" rx="62" ry="8" fill="#3B2A20" opacity="0.1" />
      <Shape {...art} />
    </svg>
  );
}

export { PawMark };
