// Original vintage-poster illustrations for the service details and FAQ (no photos needed).
// Colours come from the site's CSS variables, so they follow light and dark mode.
// To use a real photo instead, give the service or FAQ a `photo` (see data/siteContent.js).

const INK = 'var(--tx)';
const CARD = 'var(--card)';
const BG = 'var(--bg)';
const GOLD = 'var(--gold)';
const RED = 'var(--red)';
const GREEN = 'var(--paint)';
const MUT = 'var(--mut)';
const SKY = '#6c9bb0';
const TYRE = '#2a2622';

const p = (fill, stroke = INK, w = 3) => ({ style: { fill, stroke, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' } });
const line = (stroke = INK, w = 3, dash) => ({ style: { fill: 'none', stroke, strokeWidth: w, strokeLinecap: 'round', strokeDasharray: dash } });

// The same car as the hero poster, scaled down
function Car({ paint = GREEN, tint = false, x = 20, y = 72, s = 0.46 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path {...p(paint, INK, 6)} d="M30 160 Q30 130 70 124 L190 110 Q232 48 306 46 L398 46 Q452 52 484 104 L540 112 Q578 120 580 148 L582 168 Q582 176 572 176 L40 176 Q30 176 30 168 Z" />
      <path {...p(tint ? TYRE : CARD, INK, 6)} style={{ fill: tint ? TYRE : CARD, stroke: INK, strokeWidth: 6, strokeLinejoin: 'round', opacity: tint ? 0.85 : 1 }}
        d="M216 104 Q244 64 306 62 L350 62 L350 104 Z M366 62 L400 62 Q438 70 456 104 L366 104 Z" />
      <circle cx="140" cy="176" r="34" style={{ fill: TYRE }} /><circle cx="140" cy="176" r="14" style={{ fill: GOLD }} />
      <circle cx="466" cy="176" r="34" style={{ fill: TYRE }} /><circle cx="466" cy="176" r="14" style={{ fill: GOLD }} />
    </g>
  );
}

const Ground = () => <path {...line()} d="M14 172 H306" />;
const Sun = ({ cx = 160, cy = 92, r = 62, o = 0.85 }) => <circle cx={cx} cy={cy} r={r} style={{ fill: GOLD, opacity: o }} />;
const Sparkle = ({ x, y, r = 9, c = CARD }) => (
  <path {...p(c, INK, 2)} d={`M${x} ${y - r} Q${x + 2} ${y - 2} ${x + r} ${y} Q${x + 2} ${y + 2} ${x} ${y + r} Q${x - 2} ${y + 2} ${x - r} ${y} Q${x - 2} ${y - 2} ${x} ${y - r} Z`} />
);
const Drop = ({ x, y, s = 1, c = SKY }) => (
  <path {...p(c, INK, 2)} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -12 Q9 0 7 6 Q4 12 0 12 Q-4 12 -7 6 Q-9 0 0 -12 Z" />
);

const SCENES = {
  /* ---------- services ---------- */
  wash: () => (
    <>
      <Sun cx={250} cy={56} r={34} />
      <Car paint={SKY} />
      {[[70, 70, 12], [92, 52, 8], [118, 66, 10], [210, 62, 9], [232, 44, 13], [258, 98, 8]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} {...p(CARD, INK, 2)} />
      ))}
      <Drop x={150} y={40} /><Drop x={172} y={54} s={0.8} /><Drop x={190} y={34} s={0.7} />
      <rect x="40" y="120" width="34" height="20" rx="6" transform="rotate(-14 57 130)" {...p(GOLD, INK, 2.5)} />
      <Ground />
    </>
  ),
  interior: () => (
    <>
      <Sun cx={210} cy={80} r={58} />
      <path {...p(RED)} d="M92 40 Q84 36 82 46 L76 124 Q76 134 86 134 L134 134 Q142 134 140 124 L132 50 Q130 40 120 40 Z" />
      <path {...p(RED)} d="M70 134 L176 134 Q188 134 188 146 L188 152 Q188 160 178 160 L76 160 Q66 160 66 150 Z" />
      <rect x="92" y="18" width="34" height="22" rx="8" {...p(RED)} />
      <path {...line(INK, 2, '3 6')} d="M98 60 L98 120 M118 60 L118 120" />
      <circle cx="236" cy="96" r="34" {...p('none', INK, 6)} />
      <circle cx="236" cy="96" r="8" {...p(INK, INK, 2)} />
      <path {...line(INK, 5)} d="M236 104 L236 128 M226 96 L204 96 M246 96 L268 96" />
      <Sparkle x={160} y={34} r={11} /><Sparkle x={182} y={58} r={7} /><Sparkle x={280} y={40} r={8} />
      <Ground />
    </>
  ),
  polish: () => (
    <>
      <Sun cx={110} cy={86} r={58} />
      <Car paint={RED} />
      <g transform="translate(206 26) rotate(18)">
        <ellipse cx="26" cy="40" rx="28" ry="10" {...p(CARD)} />
        <rect x="14" y="12" width="24" height="28" rx="4" {...p(GOLD)} />
        <path {...line(INK, 6)} d="M26 12 L26 -6 L60 -6" />
      </g>
      <path {...line(INK, 2, '2 5')} d="M168 86 A40 14 0 1 0 250 90" />
      <Sparkle x={84} y={84} r={12} /><Sparkle x={128} y={70} r={8} /><Sparkle x={278} y={110} r={9} />
      <Ground />
    </>
  ),
  wax: () => (
    <>
      <Sun cx={200} cy={80} r={56} o={0.6} />
      <Car paint={GREEN} />
      <path {...p(GOLD)} d="M238 22 L270 34 L270 60 Q270 84 238 98 Q206 84 206 60 L206 34 Z" />
      <path {...line(INK, 4)} d="M222 58 L234 70 L256 46" />
      {[[110, 84], [128, 80], [146, 82], [164, 80], [182, 82]].map(([x, y], i) => <Drop key={i} x={x} y={y} s={0.45} />)}
      <Ground />
    </>
  ),
  paint: () => (
    <>
      <Sun cx={96} cy={70} r={46} />
      <Car paint={RED} />
      <circle cx="122" cy="132" r="16" {...p(GOLD, INK, 2.5)} style={{ fill: GOLD, stroke: INK, strokeWidth: 2.5, strokeDasharray: '4 4' }} />
      <g transform="translate(206 20) rotate(32)">
        <rect x="0" y="0" width="14" height="60" rx="4" {...p(CARD)} />
        <rect x="-2" y="58" width="18" height="12" {...p(MUT)} />
        <path {...p(RED)} d="M-2 70 L16 70 L12 96 Q7 104 2 96 Z" />
      </g>
      <path {...p(RED, INK, 2)} d="M178 98 Q182 108 178 114 Q174 108 178 98 Z" />
      <Ground />
    </>
  ),
  scratch: () => (
    <>
      <Sun cx={250} cy={60} r={40} />
      <Car paint={SKY} />
      <path {...line(RED, 3)} d="M88 128 L100 122 L112 130 L124 121 L136 128" />
      <circle cx="210" cy="124" r="30" {...p(CARD, INK, 4)} />
      <path {...line(INK, 7)} d="M232 146 L256 168" />
      <Sparkle x={210} y={124} r={10} c={GOLD} />
      <path {...line(GOLD, 3)} d="M140 116 Q168 100 184 112" />
      <Ground />
    </>
  ),
  tint: () => (
    <>
      <Sun cx={60} cy={52} r={30} o={1} />
      {[[92, 64], [100, 82], [86, 44]].map(([x, y], i) => <path key={i} {...line(GOLD, 3, '6 6')} d={`M${x} ${y} L${x + 34} ${y + 22}`} />)}
      <Car paint="#e9dcb8" tint />
      <g transform="translate(256 22)">
        <rect x="-6" y="0" width="12" height="44" rx="6" {...p(CARD, INK, 2.5)} />
        <rect x="-2" y="20" width="4" height="26" style={{ fill: SKY }} />
        <circle cy="50" r="10" {...p(SKY, INK, 2.5)} />
      </g>
      <Ground />
    </>
  ),
  ppf: () => (
    <>
      <Sun cx={160} cy={82} r={60} o={0.55} />
      <Car paint={GREEN} />
      <path style={{ fill: SKY, opacity: 0.35, stroke: INK, strokeWidth: 2, strokeDasharray: '5 5' }}
        d="M34 146 Q36 128 56 126 L118 120 Q140 92 176 92 L220 92 L232 122 L170 156 L36 160 Z" />
      <path {...p(CARD, INK, 2.5)} d="M220 92 Q248 86 252 104 Q238 98 232 122 Z" />
      <Sparkle x={70} y={110} r={8} /><Sparkle x={262} y={70} r={10} c={GOLD} />
      <Ground />
    </>
  ),
  care: () => (
    <>
      <Sun cx={86} cy={70} r={50} />
      <Car paint={GOLD} x={6} s={0.38} y={90} />
      <g transform="translate(244 96)">
        <circle r="42" {...p(CARD)} />
        <path {...line(INK, 2)} d="M-30 10 A32 32 0 1 1 30 10" />
        <path {...line(RED, 4)} d="M0 0 L20 -20" />
        <circle r="5" {...p(INK, INK, 2)} />
      </g>
      <g transform="translate(212 20) rotate(40)">
        <path {...p(MUT)} d="M0 0 L8 0 L8 40 L0 40 Z" />
        <path {...p(MUT)} d="M-8 -4 Q4 -20 16 -4 L12 4 L8 0 L0 0 L-4 4 Z" />
      </g>
      <Ground />
    </>
  ),
  detail: () => (
    <>
      <Sun />
      <Car paint={GREEN} />
      <Sparkle x={100} y={62} r={12} /><Sparkle x={226} y={50} r={9} /><Sparkle x={270} y={106} r={8} />
      <Ground />
    </>
  ),

  /* ---------- FAQ ---------- */
  calendar: () => (
    <>
      <Sun cx={234} cy={64} r={44} />
      <rect x="70" y="40" width="150" height="122" rx="6" {...p(CARD)} />
      <rect x="70" y="40" width="150" height="30" rx="6" {...p(RED)} />
      <path {...line(INK, 5)} d="M100 30 L100 52 M190 30 L190 52" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
        <rect key={r + '-' + c} x={84 + c * 26} y={80 + r * 19} width="18" height="12" rx="2"
          style={{ fill: r === 1 && c === 2 ? GOLD : BG, stroke: INK, strokeWidth: 1.5 }} />
      )))}
      <path {...line(INK, 3)} d="M137 104 L142 110 L152 98" />
      <Ground />
    </>
  ),
  clock: () => (
    <>
      <Sun cx={100} cy={90} r={56} o={0.6} />
      <circle cx="160" cy="92" r="62" {...p(CARD, INK, 4)} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} {...line(INK, i % 3 ? 2 : 4)} d={`M${160 + Math.sin(a) * 50} ${92 - Math.cos(a) * 50} L${160 + Math.sin(a) * 56} ${92 - Math.cos(a) * 56}`} />;
      })}
      <path {...line(INK, 5)} d="M160 92 L160 56" />
      <path {...line(RED, 4)} d="M160 92 L190 108" />
      <circle cx="160" cy="92" r="5" {...p(INK, INK, 2)} />
      <Ground />
    </>
  ),
  wallet: () => (
    <>
      <Sun cx={220} cy={70} r={50} />
      <rect x="64" y="62" width="160" height="96" rx="10" {...p(GREEN)} />
      <path {...p(GREEN)} d="M64 78 Q64 60 82 58 L196 44 L204 62" />
      <rect x="176" y="92" width="58" height="34" rx="8" {...p(GOLD)} />
      <circle cx="194" cy="109" r="6" {...p(CARD, INK, 2)} />
      <rect x="92" y="28" width="70" height="40" rx="4" transform="rotate(-12 127 48)" {...p(CARD, INK, 2.5)} />
      <path {...line(INK, 2)} d="M104 44 L146 36" transform="rotate(-12 127 48)" />
      <Ground />
    </>
  ),
  weather: () => (
    <>
      <Sun cx={236} cy={58} r={36} o={1} />
      <path {...p(CARD)} d="M58 92 Q52 66 78 62 Q86 38 112 44 Q128 26 150 42 Q176 40 176 66 Q196 72 186 92 Z" />
      <Drop x={84} y={112} s={0.7} /><Drop x={112} y={124} s={0.7} /><Drop x={140} y={110} s={0.7} /><Drop x={168} y={126} s={0.7} />
      <Car paint={RED} x={150} y={112} s={0.26} />
      <Ground />
    </>
  ),
  layers: () => (
    <>
      <Sun cx={250} cy={60} r={40} o={0.7} />
      {[
        [130, GREEN, 'Paint'],
        [104, CARD, 'Clear coat'],
        [78, GOLD, 'Polish'],
        [52, SKY, 'PPF'],
      ].map(([y, c, t]) => (
        <g key={t}>
          <path {...p(c)} style={{ fill: c, stroke: INK, strokeWidth: 3, opacity: t === 'PPF' ? 0.75 : 1 }} d={`M50 ${y} L190 ${y} L230 ${y + 18} L90 ${y + 18} Z`} />
          <text x={238} y={y + 15} style={{ fill: INK, font: "600 13px 'Work Sans',sans-serif" }}>{t}</text>
        </g>
      ))}
      <Ground />
    </>
  ),
  pin: () => (
    <>
      <Sun cx={86} cy={64} r={42} />
      <path {...p(BG, INK, 3)} d="M14 172 L110 112 L210 112 L306 172 Z" />
      <path {...line(GOLD, 4, '14 12')} d="M160 116 L160 170" />
      <path {...p(RED)} d="M220 40 Q244 40 244 64 Q244 84 220 110 Q196 84 196 64 Q196 40 220 40 Z" />
      <circle cx="220" cy="64" r="9" {...p(CARD, INK, 2.5)} />
      <Car paint={GREEN} x={102} y={124} s={0.2} />
    </>
  ),
  sizes: () => (
    <>
      <Sun cx={160} cy={84} r={60} o={0.6} />
      <Car paint={GOLD} x={8.4} y={146.8} s={0.12} />
      <Car paint={SKY} x={82.9} y={136.3} s={0.17} />
      <Car paint={RED} x={185.4} y={125.8} s={0.22} />
      <Ground />
    </>
  ),
  cancel: () => (
    <>
      <Sun cx={236} cy={70} r={48} />
      <rect x="64" y="46" width="128" height="110" rx="6" {...p(CARD)} />
      <rect x="64" y="46" width="128" height="26" rx="6" {...p(GREEN)} />
      <path {...line(RED, 6)} d="M104 94 L152 136 M152 94 L104 136" />
      <path {...line(INK, 4)} d="M212 140 Q262 140 262 104 M262 104 L250 116 M262 104 L274 116" />
      <Ground />
    </>
  ),
};

// Picks the illustration for a scene name. Falls back to a clean car.
export default function Illustration({ scene = 'detail', label, className = '' }) {
  const Scene = SCENES[scene] || SCENES.detail;
  return (
    <svg className={'il ' + className} viewBox="0 0 320 190" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      <Scene />
    </svg>
  );
}
