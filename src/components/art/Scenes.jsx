import ProductArt, { PawMark } from './ProductArt';

// ——— Композиції для карток категорій ———
export function CategoryArt({ id }) {
  if (id === 'nutrition')
    return (
      <svg viewBox="0 0 240 200" className="cat-art" aria-hidden="true">
        <g className="float-bits" fill="#B8733F">
          <circle cx="150" cy="30" r="7" /><circle cx="170" cy="55" r="6" /><circle cx="138" cy="62" r="5" /><circle cx="186" cy="24" r="5" />
        </g>
        <ellipse cx="120" cy="178" rx="84" ry="9" fill="#000" opacity="0.25" />
        <ellipse cx="120" cy="118" rx="76" ry="14" fill="#6B3F26" />
        <g fill="#B8733F">
          {[-56, -40, -24, -8, 8, 24, 40, 56, -32, 0, 32, -16, 16].map((x, i) => (
            <circle key={i} cx={120 + x} cy={i > 8 ? 102 : 112 - (i % 3) * 3} r="8" />
          ))}
        </g>
        <path d="M40 118 Q 46 170 72 176 L168 176 Q 194 170 200 118 Z" fill="#EDE3D6" />
        <ellipse cx="120" cy="118" rx="80" ry="11" fill="none" stroke="#F7F0E6" strokeWidth="6" />
        <PawMark x={120} y={148} s={1.3} fill="#1E1611" />
      </svg>
    );
  if (id === 'grooming')
    return (
      <svg viewBox="0 0 240 200" className="cat-art" aria-hidden="true">
        <ellipse cx="120" cy="182" rx="90" ry="8" fill="#3B2A20" opacity="0.12" />
        <g transform="translate(108 4) scale(0.9)"><ProductArtInline type="shampoo" c1="#FFFFFF" c2="#E9DFD2" /></g>
        <g transform="translate(-6 50) scale(0.72)"><ProductArtInline type="brush" c1="#C9A27A" c2="#4A372B" /></g>
        <circle className="bubble b1" cx="70" cy="40" r="9" fill="none" stroke="#C9B8A4" strokeWidth="2" />
        <circle className="bubble b2" cx="92" cy="22" r="5" fill="none" stroke="#C9B8A4" strokeWidth="2" />
      </svg>
    );
  if (id === 'wellness')
    return (
      <svg viewBox="0 0 240 200" className="cat-art" aria-hidden="true">
        <ellipse cx="120" cy="182" rx="80" ry="8" fill="#000" opacity="0.25" />
        <g transform="translate(40 0) scale(0.92)"><ProductArtInline type="jar" c1="#7A4529" c2="#E8C9A0" /></g>
        <g className="float-bits" fill="#E8C9A0">
          <ellipse cx="44" cy="150" rx="13" ry="7" transform="rotate(-20 44 150)" />
          <ellipse cx="196" cy="158" rx="13" ry="7" transform="rotate(30 196 158)" />
          <ellipse cx="190" cy="60" rx="10" ry="5.5" transform="rotate(-40 190 60)" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 240 200" className="cat-art" aria-hidden="true">
      <ellipse cx="120" cy="184" rx="96" ry="8" fill="#3B2A20" opacity="0.12" />
      <g transform="translate(6 20) scale(1.14)"><ProductArtInline type="bed" c1="#D3BC9C" c2="#F1E6D7" /></g>
      <g className="float-bits">
        <path d="M170 40 q 18 8 10 30 q -6 16 14 26" stroke="#C9A27A" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="168" cy="38" r="12" fill="#D9B98F" />
        <circle cx="194" cy="98" r="12" fill="#D9B98F" />
      </g>
    </svg>
  );
}

// ProductArt без власного <svg>, щоб вкладати в композиції
function ProductArtInline(art) {
  return (
    <svg x="0" y="0" width="200" height="200" viewBox="0 0 200 200" overflow="visible">
      <ProductArt art={art} />
    </svg>
  );
}

// ——— Портрети тварин (вибір улюбленця, відгуки) ———
export function PetFace({ kind, bg = '#F1E4D3' }) {
  return (
    <svg viewBox="0 0 120 120" className="pet-face" aria-hidden="true">
      <circle cx="60" cy="60" r="60" fill={bg} />
      {kind === 'dog' && (
        <g>
          <ellipse cx="60" cy="66" rx="34" ry="31" fill="#E6AA69" />
          <path d="M30 42 C 14 46 10 74 16 90 C 20 100 32 98 34 88 C 38 72 40 52 30 42 Z" fill="#B8743C" />
          <path d="M90 42 C 106 46 110 74 104 90 C 100 100 88 98 86 88 C 82 72 80 52 90 42 Z" fill="#B8743C" />
          <ellipse cx="60" cy="80" rx="19" ry="14" fill="#F7E0BA" />
          <ellipse cx="47" cy="62" rx="5" ry="6" fill="#2A1A12" /><ellipse cx="73" cy="62" rx="5" ry="6" fill="#2A1A12" />
          <circle cx="48.5" cy="60" r="1.6" fill="#fff" /><circle cx="74.5" cy="60" r="1.6" fill="#fff" />
          <ellipse cx="60" cy="74" rx="7" ry="5" fill="#2A1A12" />
          <path d="M51 83 q4.5 5 9 0 q4.5 5 9 0" stroke="#2A1A12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {kind === 'cat' && (
        <g>
          <path d="M30 48 L32 18 L52 36 Z M90 48 L88 18 L68 36 Z" fill="#A49D96" />
          <path d="M35 42 L36 26 L46 36 Z M85 42 L84 26 L74 36 Z" fill="#E8B4A6" />
          <ellipse cx="60" cy="64" rx="36" ry="31" fill="#ABA49D" />
          <ellipse cx="53" cy="78" rx="9" ry="7" fill="#F3EEE8" /><ellipse cx="67" cy="78" rx="9" ry="7" fill="#F3EEE8" />
          <ellipse cx="46" cy="61" rx="7" ry="7.5" fill="#D2BE68" /><ellipse cx="74" cy="61" rx="7" ry="7.5" fill="#D2BE68" />
          <ellipse cx="46" cy="61" rx="2" ry="5.5" fill="#1B1410" /><ellipse cx="74" cy="61" rx="2" ry="5.5" fill="#1B1410" />
          <path d="M56 71 L64 71 L60 75 Z" fill="#D98B83" />
          <path d="M55 40 v8 M60 38 v10 M65 40 v8" stroke="#857E77" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'small' && (
        <g>
          <circle cx="36" cy="40" r="12" fill="#D9A877" /><circle cx="84" cy="40" r="12" fill="#D9A877" />
          <circle cx="36" cy="40" r="6" fill="#EFC3B4" /><circle cx="84" cy="40" r="6" fill="#EFC3B4" />
          <ellipse cx="60" cy="68" rx="38" ry="32" fill="#E9BE8C" />
          <ellipse cx="60" cy="80" rx="24" ry="17" fill="#FBEBD7" />
          <circle cx="46" cy="62" r="5" fill="#2A1A12" /><circle cx="74" cy="62" r="5" fill="#2A1A12" />
          <circle cx="47.5" cy="60.5" r="1.5" fill="#fff" /><circle cx="75.5" cy="60.5" r="1.5" fill="#fff" />
          <ellipse cx="60" cy="72" rx="4" ry="3" fill="#D98B83" />
          <ellipse cx="38" cy="76" rx="6" ry="4" fill="#F2B7A5" opacity="0.7" /><ellipse cx="82" cy="76" rx="6" ry="4" fill="#F2B7A5" opacity="0.7" />
        </g>
      )}
      {kind === 'bird' && (
        <g>
          <path d="M60 28 q-4 -12 4 -16 q2 8 -1 16 z" fill="#C07A43" />
          <ellipse cx="60" cy="66" rx="34" ry="36" fill="#9DBF9A" />
          <ellipse cx="60" cy="80" rx="22" ry="20" fill="#F4E7C7" />
          <path d="M28 70 Q 22 92 44 98 Q 38 82 40 70 Z" fill="#7FA07D" /><path d="M92 70 Q 98 92 76 98 Q 82 82 80 70 Z" fill="#7FA07D" />
          <circle cx="48" cy="58" r="5.5" fill="#2A1A12" /><circle cx="72" cy="58" r="5.5" fill="#2A1A12" />
          <circle cx="49.5" cy="56.5" r="1.6" fill="#fff" /><circle cx="73.5" cy="56.5" r="1.6" fill="#fff" />
          <path d="M53 66 L67 66 L60 76 Z" fill="#E8A54B" />
        </g>
      )}
    </svg>
  );
}

// ——— Обкладинки статей блогу ———
export function BlogArt({ kind }) {
  const bg = { food: '#E9D7C1', groom: '#DCE3D6', toys: '#F0D2C2' }[kind];
  return (
    <svg viewBox="0 0 400 260" className="blog-art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="260" fill={bg} />
      <circle cx="320" cy="40" r="90" fill="#fff" opacity="0.25" />
      <g opacity="0.18" fill="#1E1611">
        <PawMark x={46} y={52} s={1.2} /><PawMark x={74} y={92} s={1.2} /><PawMark x={52} y={136} s={1.2} />
      </g>
      {kind === 'food' && (
        <>
          <g transform="translate(130 40) scale(0.95)"><ProductArtInline type="bag" c1="#C07A43" c2="#F2DDC2" /></g>
          <g transform="translate(250 120) scale(0.55)"><ProductArtInline type="can" c1="#5E7C8A" c2="#E9D9C6" /></g>
        </>
      )}
      {kind === 'groom' && (
        <>
          <g transform="translate(110 70) scale(0.85)"><ProductArtInline type="brush" c1="#C9A27A" c2="#3A2A20" /></g>
          <g transform="translate(220 40) scale(0.95)"><ProductArtInline type="shampoo" c1="#FFFFFF" c2="#8DA38A" /></g>
        </>
      )}
      {kind === 'toys' && (
        <>
          <g transform="translate(110 70) scale(0.8)"><ProductArtInline type="ball" c1="#D8613C" /></g>
          <g transform="translate(215 60) scale(0.9)"><ProductArtInline type="leash" c1="#2E2420" c2="#C07A43" /></g>
        </>
      )}
    </svg>
  );
}

// ——— Ілюстрація промо-банера: цуценя в подарунковій коробці ———
export function PromoArt() {
  return (
    <svg viewBox="0 0 520 440" className="promo-art" aria-hidden="true">
      <ellipse cx="260" cy="418" rx="190" ry="16" fill="#000" opacity="0.18" />
      {/* голова цуценяти над коробкою */}
      <g transform="translate(260 210)">
        <path d="M-70 -60 C -118 -52 -130 20 -112 66 C -104 88 -76 84 -72 60 C -66 20 -56 -30 -70 -60 Z" fill="#B8743C" />
        <path d="M70 -60 C 118 -52 130 20 112 66 C 104 88 76 84 72 60 C 66 20 56 -30 70 -60 Z" fill="#B8743C" />
        <ellipse cx="0" cy="0" rx="92" ry="86" fill="#E8AC6B" />
        <ellipse cx="0" cy="-38" rx="46" ry="28" fill="#F6CC92" opacity="0.7" />
        <ellipse cx="0" cy="40" rx="50" ry="36" fill="#F7E0BA" />
        <ellipse cx="-36" cy="-4" rx="15" ry="17" fill="#2A1A12" /><ellipse cx="36" cy="-4" rx="15" ry="17" fill="#2A1A12" />
        <circle cx="-31" cy="-10" r="4.5" fill="#fff" /><circle cx="41" cy="-10" r="4.5" fill="#fff" />
        <path d="M-18 18 C -18 6 18 6 18 18 C 18 28 6 34 0 34 C -6 34 -18 28 -18 18 Z" fill="#2A1A12" />
        <path d="M0 34 v10 M-22 46 q11 12 22 0 q11 12 22 0" stroke="#2A1A12" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M-12 50 h24 v14 a12 12 0 0 1 -24 0 z" fill="#E8797A" />
        {/* бантик */}
        <g transform="translate(58 -70) rotate(18)">
          <path d="M0 0 C -26 -22 -36 4 -14 10 Z M0 0 C 26 -22 36 4 14 10 Z" fill="#D8613C" />
          <circle r="7" fill="#B9472A" />
        </g>
      </g>
      {/* лапки на краю коробки */}
      <ellipse cx="200" cy="276" rx="30" ry="18" fill="#F2CF9C" />
      <ellipse cx="320" cy="276" rx="30" ry="18" fill="#F2CF9C" />
      {/* коробка */}
      <rect x="110" y="284" width="300" height="136" rx="16" fill="#F4EBDF" />
      <rect x="96" y="270" width="328" height="34" rx="12" fill="#FFFFFF" />
      <rect x="242" y="270" width="36" height="150" fill="#D8613C" />
      <g transform="translate(176 360)" opacity="0.5"><PawMark x={0} y={0} s={1.6} fill="#C07A43" /></g>
      <g transform="translate(344 360)" opacity="0.5"><PawMark x={0} y={0} s={1.6} fill="#C07A43" /></g>
    </svg>
  );
}

export { ProductArtInline };
