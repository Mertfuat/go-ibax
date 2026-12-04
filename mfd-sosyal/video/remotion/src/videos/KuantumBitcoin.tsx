import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {FONT} from '../theme';
import {CaptionLine, F, RISER_FRAMES, SfxTrack, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: "Bitcoin sıfır dolar mı olacak?" Kuantum / yapay zekâ şifre korkusu.
  Görsel ağırlıklı, sinematik stil: yazı yerine illüstrasyon, gren + vinyet, pop-up etiket yok.
  Kaynak: Reuters, CNBC, Business Standard, Crypto Briefing (NSA uyarısı), BCA/TokenPost (~7 milyon BTC açık anahtar).
  Ses: public/kuantum-ses.mp3. Zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const BTC = '#f7931a';
const RED = '#ff4d55';
const CYAN = '#5fd3ff';
const INK = '#f4f1ea';
const BG = '#05070b';

export const KUANTUM_FRAMES = F(37.4);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(1.8), text: 'Bitcoin sıfır dolar mı olacak?'},
  {from: F(2.19), to: F(4.1), text: 'İki günde yüzde yirmiye yakın eridi.'},
  {from: F(4.47), to: F(6.16), text: 'Sebebi bir borsa krizi değil.'},
  {from: F(6.55), to: F(7.15), text: 'Bir şifre.'},
  {from: F(7.52), to: F(11.21), text: 'Bitcoin cüzdanın, kırılamaz denen bir matematik kilidiyle korunuyor.'},
  {from: F(11.54), to: F(14.11), text: 'Ama kuantum bilgisayarlar bu kilidi kırabilir.'},
  {from: F(14.56), to: F(16.9), text: 'Yapay zekâ da o günü yaklaştırıyor olabilir.'},
  {from: F(17.44), to: F(20.12), text: 'ABD Ulusal Güvenlik Ajansı alarm verdi.'},
  {from: F(20.4), to: F(22.79), text: 'Hedefte yaklaşık yedi milyon bitcoin var.'},
  {from: F(23.21), to: F(26.04), text: "Satoshi'ye ait olduğu düşünülen cüzdanlar da dahil."},
  {from: F(26.44), to: F(29.32), text: 'Kilit kırılırsa, o bitcoinler artık sahibinin değil.'},
  {from: F(29.8), to: F(30.54), text: 'Peki sıfır mı?'},
  {from: F(30.86), to: F(33.11), text: 'Yetkililere göre tehlike acil değil.'},
  {from: F(33.29), to: F(34.24), text: 'Ama saat işliyor.'},
  {from: F(34.55), to: F(37.4), text: 'Sence Bitcoin bu yarışı kazanabilir mi?'},
];

const S = {
  zero: 0,
  melt: F(2.1),
  cipher: F(4.4),
  lock: F(7.4),
  quantum: F(11.4),
  ai: F(14.4),
  alarm: F(17.3),
  target: F(20.3),
  satoshi: F(23.1),
  steal: F(26.3),
  clock: F(29.65),
  race: F(34.4),
};
const T = {
  crackCoin: F(1.35),
  day1: F(2.45),
  day2: F(3.25),
  lockForm: F(6.55),
  curve: F(7.7),
  oneWay: F(9.2),
  blocked: F(10.3),
  beam: F(12.0),
  crack: F(13.3),
  fast: F(15.3),
  siren: F(17.5),
  grid: F(20.5),
  seven: F(21.6),
  chest: F(23.3),
  thief: F(26.6),
  fly: F(27.8),
  needle: F(29.85),
  safe: F(30.9),
  tick: F(33.3),
  go: F(34.6),
};

// ---------- sinematik katmanlar ----------
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.22}}>
      <svg width={1080} height={1920}>
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 12} />
        </filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};
const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.85) 100%)'}} />
);
const Leak: React.FC<{color?: string; x?: number; y?: number}> = ({color = BTC, x = 50, y = 30}) => {
  const frame = useCurrentFrame();
  const o = 0.14 + 0.06 * Math.sin(frame / 20);
  return <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(circle at ${x}% ${y}%, ${color}, transparent 55%)`, opacity: o}} />;
};

// Sahne: bulanıklaşarak giriş/çıkış + yavaş kamera
const Shot: React.FC<{from: number; to: number; children: React.ReactNode; push?: number; drift?: number}> = ({from, to, children, push = 0.06, drift = 0}) => (
  <Sequence from={from} durationInFrames={to - from}>
    <ShotInner dur={to - from} push={push} drift={drift}>
      {children}
    </ShotInner>
  </Sequence>
);
const ShotInner: React.FC<{dur: number; push: number; drift: number; children: React.ReactNode}> = ({dur, push, drift, children}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 8], [0, 1], clamp);
  const outP = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const o = Math.min(inP, outP);
  const blur = (1 - o) * 14;
  const s = 1 + push * (frame / dur);
  return <AbsoluteFill style={{opacity: o, filter: `blur(${blur}px)`, transform: `scale(${s}) translateX(${drift * (frame / dur)}px)`}}>{children}</AbsoluteFill>;
};

// Sade alt yazı: ince, turuncu vurgu, kutusuz
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const line = CAPTIONS.find((l) => frame >= l.from && frame < l.to);
  if (!line) return null;
  const words = line.text.split(' ');
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const starts = weights.map((w) => {
    const s = line.from + (acc / total) * (line.to - line.from);
    acc += w;
    return s;
  });
  let cur = 0;
  for (let i = 0; i < words.length; i++) if (frame >= starts[i]) cur = i;
  const n = Math.ceil(words.length / 4);
  const base = Math.floor(words.length / n);
  const extra = words.length % n;
  const bounds: number[] = [0];
  for (let k = 0; k < n; k++) bounds.push(bounds[k] + base + (k >= n - extra ? 1 : 0));
  let chunk = 0;
  while (cur >= bounds[chunk + 1]) chunk++;
  const shown = words.slice(bounds[chunk], bounds[chunk + 1]);
  const o = interpolate(frame, [starts[bounds[chunk]], starts[bounds[chunk]] + 4], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', top: 1470, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontSize: 60, fontWeight: 800, lineHeight: 1.2, letterSpacing: -0.5, opacity: o, textShadow: '0 4px 24px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.9)'}}>
      {shown.map((w, i) => {
        const idx = bounds[chunk] + i;
        return (
          <span key={idx} style={{color: idx === cur ? BTC : INK, margin: '0 10px', display: 'inline-block'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Coin: React.FC<{size: number; crack?: number; glow?: number}> = ({size, crack = 0, glow = 1}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${30 * glow}px ${BTC}aa)`}}>
    <defs>
      <radialGradient id="cg" cx="35%" cy="30%">
        <stop offset="0%" stopColor="#ffd28a" />
        <stop offset="55%" stopColor={BTC} />
        <stop offset="100%" stopColor="#8a4706" />
      </radialGradient>
    </defs>
    <circle cx={100} cy={100} r={96} fill="url(#cg)" />
    <circle cx={100} cy={100} r={80} fill="none" stroke="#ffffff55" strokeWidth={3} />
    <text x={100} y={132} textAnchor="middle" fontSize={110} fontWeight={900} fill="#fff" fontFamily={FONT}>
      ₿
    </text>
    {crack > 0 && (
      <path
        d="M100 4 L92 48 L112 70 L88 104 L110 130 L96 160 L104 196"
        stroke="#1a0d02"
        strokeWidth={6}
        fill="none"
        strokeDasharray={260}
        strokeDashoffset={260 * (1 - crack)}
        strokeLinejoin="round"
      />
    )}
  </svg>
);

// ---------- 1: Sıfır mı? ----------
const Zero: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(2, 14);
  const price = Math.max(0, 49720 * (1 - interpolate(frame, [4, 50], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)})));
  const crack = interpolate(frame, [T.crackCoin, T.crackCoin + 12], [0, 1], clamp);
  const shake = useShake(T.crackCoin, 12, 16);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Leak />
      <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 300, fontWeight: 900, letterSpacing: -14, color: 'transparent', WebkitTextStroke: `3px ${INK}33`, fontVariantNumeric: 'tabular-nums'}}>
        ${Math.round(price / 1000)}K
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${p})`}}>
        <Coin size={520} crack={crack} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2: İki günde eridi ----------
const Melt: React.FC = () => {
  const frame = useCurrentFrame() + S.melt;
  const c1 = interpolate(frame, [T.day1, T.day1 + 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const c2 = interpolate(frame, [T.day2, T.day2 + 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const prev = [62, 61, 63, 60, 61];
  return (
    <AbsoluteFill>
      <Leak color={RED} y={60} />
      <svg width={1080} height={1200} style={{position: 'absolute', top: 260}}>
        {prev.map((v, i) => (
          <g key={i}>
            <line x1={120 + i * 110} x2={120 + i * 110} y1={300} y2={420} stroke="#3ddc8466" strokeWidth={4} />
            <rect x={95 + i * 110} y={320 + (i % 2) * 20} width={50} height={70} fill="#3ddc84aa" rx={4} />
          </g>
        ))}
        {[
          {x: 680, top: 340, h: 360 * c1},
          {x: 820, top: 340 + 360, h: 240 * c2},
        ].map((c, i) => (
          <g key={i}>
            <line x1={c.x + 30} x2={c.x + 30} y1={c.top - 30} y2={c.top + c.h + 30} stroke={RED} strokeWidth={5} opacity={c.h > 0 ? 1 : 0} />
            <rect x={c.x} y={c.top} width={60} height={c.h} fill={RED} rx={6} style={{filter: `drop-shadow(0 0 20px ${RED})`}} />
            {/* damlalar */}
            {c.h > 20 &&
              [0, 1, 2].map((k) => {
                const t = ((frame + k * 13 + i * 7) % 36) / 36;
                return <ellipse key={k} cx={c.x + 12 + k * 18} cy={c.top + c.h + t * 160} rx={7} ry={11} fill={RED} opacity={1 - t} />;
              })}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 3: Bir şifre (hex yağmuru -> kilit) ----------
const HEX = '0123456789abcdef';
const LOCK_MASK = (x: number, y: number) => {
  // 24x30 ızgarada kilit silueti
  const body = x >= 5 && x <= 18 && y >= 14 && y <= 27;
  const dx = x - 11.5;
  const dy = y - 14;
  const r = Math.sqrt(dx * dx + dy * dy);
  const shackle = y <= 14 && y >= 4 && r >= 5 && r <= 7.2;
  return body || shackle;
};
const Cipher: React.FC = () => {
  const frame = useCurrentFrame() + S.cipher;
  const form = interpolate(frame, [T.lockForm, T.lockForm + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cols = 24;
  const rows = 30;
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const inLock = LOCK_MASK(x, y);
      const ch = HEX[Math.floor(random(`h${x}-${y}-${Math.floor(frame / 3)}`) * 16)];
      const fall = ((frame * (2 + random(`s${x}`) * 3) + random(`o${x}`) * 600) % 1600) - 200;
      const rainY = y * 44 + fall * 0.3;
      const isLit = inLock ? 0.25 + form * 0.75 : 0.18 * (1 - form * 0.8);
      cells.push(
        <text key={`${x}-${y}`} x={60 + x * 40} y={((rainY % 1340) + 1340) % 1340} fill={inLock && form > 0.3 ? BTC : CYAN} opacity={isLit} fontSize={30} fontFamily="monospace" fontWeight={700}>
          {ch}
        </text>,
      );
    }
  }
  // kilit oluşunca harfler ızgaraya oturur
  const settled = [];
  if (form > 0) {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (LOCK_MASK(x, y))
          settled.push(
            <text key={`s${x}-${y}`} x={60 + x * 40} y={260 + y * 34} fill={BTC} opacity={form} fontSize={30} fontFamily="monospace" fontWeight={800} style={{filter: `drop-shadow(0 0 6px ${BTC})`}}>
              {HEX[Math.floor(random(`k${x}-${y}`) * 16)]}
            </text>,
          );
  }
  return (
    <AbsoluteFill>
      <svg width={1080} height={1400} style={{position: 'absolute', top: 120, opacity: 1 - form * 0.75}}>
        {cells}
      </svg>
      <svg width={1080} height={1400} style={{position: 'absolute', top: 120}}>
        {settled}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 4: Matematik kilidi ----------
const Padlock: React.FC<{size: number; curve?: number; crack?: number; glow?: string}> = ({size, curve = 0, crack = 0, glow = BTC}) => {
  // y^2 = x^3 + 7 eğrisinin çizimi (gövde üzerinde)
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const y = -3.2 + (6.4 * i) / 80;
    // x^3 = y^2 - 7 -> x = cbrt(y^2 - 7)
    const x = Math.cbrt(y * y - 7);
    pts.push(`${100 + x * 26},${150 - y * 14}`);
  }
  const n = Math.round(curve * pts.length);
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 200 250" style={{overflow: 'visible', filter: `drop-shadow(0 0 30px ${glow}66)`}}>
      <path d="M55 95 L55 65 A45 45 0 0 1 145 65 L145 95" fill="none" stroke="#b9c2cf" strokeWidth={16} strokeLinecap="round" />
      <rect x={30} y={92} width={140} height={130} rx={22} fill="#1a2230" stroke="#3b4658" strokeWidth={4} />
      <polyline points={pts.slice(0, n).join(' ')} fill="none" stroke={BTC} strokeWidth={4} style={{filter: `drop-shadow(0 0 6px ${BTC})`}} />
      <circle cx={100} cy={165} r={9} fill="#05070b" />
      <rect x={96} y={165} width={8} height={24} rx={3} fill="#05070b" />
      {crack > 0 && (
        <path d="M100 92 L88 120 L112 140 L92 170 L110 196 L98 222" stroke={RED} strokeWidth={5} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - crack)} style={{filter: `drop-shadow(0 0 8px ${RED})`}} />
      )}
    </svg>
  );
};
const LockScene: React.FC = () => {
  const frame = useCurrentFrame() + S.lock;
  const curve = interpolate(frame, [T.curve, T.curve + 40], [0, 1], clamp);
  const one = interpolate(frame, [T.oneWay, T.oneWay + 16], [0, 1], clamp);
  const back = interpolate(frame, [T.blocked, T.blocked + 12], [0, 1], clamp);
  const bounce = back > 0.6 ? Math.sin((frame - T.blocked) * 0.9) * 10 * (1 - back) : 0;
  return (
    <AbsoluteFill>
      <Leak color={CYAN} y={40} />
      <div style={{position: 'absolute', top: 240, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Padlock size={420} curve={curve} />
      </div>
      {/* anahtar -> kilit (tek yön) */}
      <svg width={1080} height={400} style={{position: 'absolute', top: 900}}>
        <g transform="translate(150 150)">
          <circle cx={0} cy={0} r={46} fill="none" stroke={INK} strokeWidth={10} />
          <rect x={40} y={-8} width={110} height={16} rx={6} fill={INK} />
          <rect x={120} y={8} width={12} height={26} fill={INK} />
        </g>
        <line x1={330} x2={330 + 420 * one} y1={140} y2={140} stroke={BTC} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${330 + 420 * one - 4} 110 L${350 + 420 * one} 140 L${330 + 420 * one - 4} 170`} fill="none" stroke={BTC} strokeWidth={10} opacity={one} strokeLinejoin="round" />
        {/* geri yön engelli */}
        <g opacity={back} transform={`translate(${bounce} 0)`}>
          <line x1={740} x2={420} y1={250} y2={250} stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
          <path d="M430 220 L400 250 L430 280" fill="none" stroke={RED} strokeWidth={8} />
          <circle cx={580} cy={250} r={42} fill="#05070b" stroke={RED} strokeWidth={8} />
          <line x1={552} y1={278} x2={608} y2={222} stroke={RED} strokeWidth={8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 5: Kuantum bilgisayar ----------
const QuantumScene: React.FC = () => {
  const frame = useCurrentFrame() + S.quantum;
  const beam = interpolate(frame, [T.beam, T.crack], [0, 1], clamp);
  const crack = interpolate(frame, [T.crack, T.crack + 10], [0, 1], clamp);
  const shake = useShake(T.crack - S.quantum, 14, 26);
  const flash = interpolate(frame, [T.crack, T.crack + 3, T.crack + 14], [0, 0.6, 0], clamp);
  const tiers = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Leak color={CYAN} x={30} y={30} />
      {/* kuantum avize */}
      <svg width={500} height={900} style={{position: 'absolute', top: 160, left: 30}}>
        <line x1={250} x2={250} y1={0} y2={60} stroke="#d9b26a" strokeWidth={10} />
        {tiers.map((i) => {
          const w = 300 - i * 46;
          const y = 60 + i * 140;
          const glow = 0.5 + 0.5 * Math.sin(frame / 6 + i);
          return (
            <g key={i}>
              <rect x={250 - w / 2} y={y} width={w} height={22} rx={8} fill="#d9b26a" />
              {[-1, 1, 0].map((k) => (
                <line key={k} x1={250 + k * (w / 3)} x2={250 + k * (w / 3.6)} y1={y + 22} y2={y + 140} stroke="#c69c55" strokeWidth={5} />
              ))}
              <circle cx={250} cy={y + 80} r={10} fill={CYAN} opacity={glow} style={{filter: `drop-shadow(0 0 12px ${CYAN})`}} />
            </g>
          );
        })}
        <circle cx={250} cy={800} r={26} fill={CYAN} style={{filter: `drop-shadow(0 0 30px ${CYAN})`}} />
      </svg>
      {/* ışın */}
      <svg width={1080} height={1600} style={{position: 'absolute', top: 0}}>
        {beam > 0 &&
          [0, 1, 2].map((k) => {
            const wave = Math.sin(frame / 3 + k) * 20;
            return <path key={k} d={`M280 960 Q 520 ${880 + wave + k * 30} ${280 + 480 * beam} ${700 + k * 20}`} stroke={CYAN} strokeWidth={4 - k} fill="none" opacity={0.8 - k * 0.2} style={{filter: `drop-shadow(0 0 10px ${CYAN})`}} />;
          })}
      </svg>
      <div style={{position: 'absolute', top: 470, left: 600}}>
        <Padlock size={360} curve={1} crack={crack} glow={crack > 0 ? RED : BTC} />
      </div>
      <AbsoluteFill style={{background: `rgba(95,211,255,${flash})`}} />
    </AbsoluteFill>
  );
};

// ---------- 6: Yapay zekâ o günü yaklaştırıyor ----------
const AIScene: React.FC = () => {
  const frame = useCurrentFrame() + S.ai;
  const speed = interpolate(frame, [S.ai, T.fast, T.fast + 20], [1, 1, 12], clamp);
  const ang = ((frame - S.ai) * 6 * speed) % 360;
  const nodes = Array.from({length: 14}, (_, i) => ({x: 140 + random(`nx${i}`) * 800, y: 260 + random(`ny${i}`) * 520}));
  return (
    <AbsoluteFill>
      <Leak color="#9b7bff" y={35} />
      <svg width={1080} height={900} style={{position: 'absolute', top: 120}}>
        {nodes.map((a, i) =>
          nodes.slice(i + 1, i + 4).map((b, j) => {
            const pulse = (Math.sin(frame / 5 + i + j) + 1) / 2;
            return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#9b7bff" strokeWidth={2} opacity={0.2 + pulse * 0.5} />;
          }),
        )}
        {nodes.map((a, i) => (
          <circle key={i} cx={a.x} cy={a.y} r={10} fill="#c9b8ff" style={{filter: 'drop-shadow(0 0 10px #9b7bff)'}} />
        ))}
      </svg>
      {/* hızlanan saat */}
      <svg width={520} height={520} style={{position: 'absolute', top: 900, left: 280}}>
        <circle cx={260} cy={260} r={220} fill="#0c1018" stroke={INK} strokeWidth={8} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={260 + Math.cos(a) * 190} y1={260 + Math.sin(a) * 190} x2={260 + Math.cos(a) * 210} y2={260 + Math.sin(a) * 210} stroke={INK} strokeWidth={6} />;
        })}
        <line x1={260} y1={260} x2={260 + Math.cos(((ang / 12 - 90) * Math.PI) / 180) * 110} y2={260 + Math.sin(((ang / 12 - 90) * Math.PI) / 180) * 110} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <line x1={260} y1={260} x2={260 + Math.cos(((ang - 90) * Math.PI) / 180) * 170} y2={260 + Math.sin(((ang - 90) * Math.PI) / 180) * 170} stroke="#9b7bff" strokeWidth={8} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px #9b7bff)'}} />
        <circle cx={260} cy={260} r={14} fill={INK} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 7: Alarm ----------
const AlarmScene: React.FC = () => {
  const frame = useCurrentFrame() + S.alarm;
  const rot = (frame - S.alarm) * 14;
  const on = frame >= T.siren;
  return (
    <AbsoluteFill>
      {on && (
        <AbsoluteFill
          style={{
            background: `conic-gradient(from ${rot}deg at 50% 46%, rgba(255,77,85,0.55) 0deg, transparent 40deg, transparent 180deg, rgba(255,77,85,0.55) 200deg, transparent 240deg)`,
          }}
        />
      )}
      <svg width={420} height={520} style={{position: 'absolute', top: 560, left: 330, overflow: 'visible'}}>
        <path d="M60 360 L60 200 A150 150 0 0 1 360 200 L360 360 Z" fill={on ? RED : '#5a1f22'} style={{filter: on ? `drop-shadow(0 0 60px ${RED})` : 'none'}} />
        <path d="M110 200 A100 100 0 0 1 200 110" stroke="#ffffff88" strokeWidth={16} fill="none" strokeLinecap="round" />
        <rect x={20} y={360} width={380} height={70} rx={14} fill="#2a2f3a" />
      </svg>
      <div style={{position: 'absolute', top: 1090, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 700, letterSpacing: 8, color: '#ffffff99', opacity: on ? 1 : 0}}>
        ABD ULUSAL GÜVENLİK AJANSI
      </div>
    </AbsoluteFill>
  );
};

// ---------- 8: Hedefte 7 milyon ----------
const TargetScene: React.FC = () => {
  const frame = useCurrentFrame() + S.target;
  const g = interpolate(frame, [T.grid, T.grid + 20], [0, 1], clamp);
  const hit = interpolate(frame, [T.seven, T.seven + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const N = 21 * 15; // 21 milyonu temsil eden ızgara
  const cols = 15;
  const sz = 46;
  const cx = 540;
  const cy = 200 + (7 * 46) / 2 + 220;
  return (
    <AbsoluteFill>
      <Leak color={RED} y={45} />
      <div style={{position: 'absolute', top: 200, left: (1080 - cols * sz) / 2, width: cols * sz, display: 'flex', flexWrap: 'wrap'}}>
        {Array.from({length: N}, (_, i) => {
          const o = interpolate(g, [i / N - 0.05, i / N + 0.05], [0, 1], clamp);
          const red = i < N / 3 && hit > i / (N / 3);
          return (
            <div key={i} style={{width: sz - 10, height: sz - 10, margin: 5, borderRadius: '50%', opacity: o, background: red ? RED : BTC, boxShadow: red ? `0 0 14px ${RED}` : 'none', transform: `scale(${red ? 1.05 : 0.85})`}} />
          );
        })}
      </div>
      {/* nişangah */}
      <svg width={1080} height={1400} style={{position: 'absolute', top: 0, opacity: hit}}>
        <g transform={`translate(${cx} ${cy - 220 + hit * 0}) rotate(${frame * 0.6})`}>
          <circle r={200} fill="none" stroke={RED} strokeWidth={6} />
          <circle r={110} fill="none" stroke={RED} strokeWidth={4} />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1={0} y1={-250} x2={0} y2={-150} stroke={RED} strokeWidth={6} transform={`rotate(${a})`} />
          ))}
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1210, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 150, fontWeight: 900, letterSpacing: -6, color: RED, opacity: hit, textShadow: `0 0 50px ${RED}88`}}>
        ~7M ₿
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9: Satoshi'nin sandığı ----------
const SatoshiScene: React.FC = () => {
  const frame = useCurrentFrame() + S.satoshi;
  const open = interpolate(frame, [T.chest, T.chest + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const dust = Array.from({length: 30}, (_, i) => i);
  return (
    <AbsoluteFill>
      <Leak color="#d9b26a" y={50} />
      <svg width={1080} height={1300} style={{position: 'absolute', top: 120}}>
        {/* toz */}
        {dust.map((i) => {
          const t = ((frame + i * 17) % 120) / 120;
          return <circle key={i} cx={200 + random(`d${i}`) * 680} cy={900 - t * 600} r={2 + random(`r${i}`) * 3} fill="#d9b26a" opacity={0.5 * (1 - t)} />;
        })}
        {/* sandık */}
        <g transform="translate(540 760)">
          <rect x={-300} y={-80} width={600} height={300} rx={20} fill="#3a2614" stroke="#7a5a3a" strokeWidth={8} />
          <rect x={-300} y={20} width={600} height={24} fill="#7a5a3a" />
          <g transform={`translate(0 -80) rotate(${-40 * open} -300 0)`}>
            <path d="M-300 0 L-300 -90 A300 120 0 0 1 300 -90 L300 0 Z" fill="#4a3220" stroke="#7a5a3a" strokeWidth={8} />
          </g>
          {/* coinler */}
          {Array.from({length: 18}, (_, i) => (
            <circle key={i} cx={-240 + (i % 9) * 60} cy={-90 - Math.floor(i / 9) * 30 - open * 20} r={28} fill={BTC} opacity={open} style={{filter: `drop-shadow(0 0 ${12 * open}px ${BTC})`}} />
          ))}
          <rect x={-40} y={-10} width={80} height={90} rx={10} fill="#d9b26a" />
        </g>
        <text x={540} y={1180} textAnchor="middle" fill="#d9b26a" fontSize={64} fontWeight={900} fontFamily={FONT} opacity={0.85} letterSpacing={10}>
          2009
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 10: Artık sahibinin değil ----------
const StealScene: React.FC = () => {
  const frame = useCurrentFrame() + S.steal;
  const t = interpolate(frame, [T.fly, T.fly + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const thief = interpolate(frame, [T.thief, T.thief + 20], [0, 1], clamp);
  const shake = useShake(T.fly - S.steal, 12, 16);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Leak color={RED} x={80} y={40} />
      {/* cüzdan */}
      <svg width={360} height={300} style={{position: 'absolute', top: 760, left: 60}}>
        <rect x={20} y={40} width={300} height={200} rx={30} fill="#1e2735" stroke="#3b4658" strokeWidth={6} />
        <rect x={200} y={110} width={120} height={60} rx={14} fill="#2b3647" />
        <circle cx={240} cy={140} r={12} fill={BTC} />
      </svg>
      {/* uçan coinler */}
      {Array.from({length: 8}, (_, i) => {
        const d = Math.max(0, Math.min(1, t * 1.4 - i * 0.05));
        const x = 260 + d * 520 + Math.sin(i) * 20;
        const y = 860 - Math.sin(d * Math.PI) * (220 + i * 20) + i * 6;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: d > 0 && d < 1 ? 1 : d >= 1 ? 0.3 : 0}}>
            <Coin size={90} glow={0.5} />
          </div>
        );
      })}
      {/* gölge figür */}
      <svg width={420} height={760} style={{position: 'absolute', top: 480, left: 640, opacity: thief}}>
        <path d="M210 60 C140 60 110 130 120 190 C80 230 60 300 60 420 L60 720 L360 720 L360 420 C360 300 340 230 300 190 C310 130 280 60 210 60 Z" fill="#000" stroke={RED} strokeWidth={3} style={{filter: `drop-shadow(0 0 40px ${RED}66)`}} />
        <ellipse cx={180} cy={170} rx={10} ry={5} fill={RED} />
        <ellipse cx={240} cy={170} rx={10} ry={5} fill={RED} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 11: Sıfır mı? Saat işliyor ----------
const ClockScene: React.FC = () => {
  const frame = useCurrentFrame() + S.clock;
  const needle = interpolate(frame, [T.needle, T.needle + 18, T.safe, T.safe + 20], [40, -70, -70, 30], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const showClock = interpolate(frame, [T.tick - 6, T.tick + 6], [0, 1], clamp);
  const sec = frame >= T.tick ? Math.floor((frame - T.tick) / 10) : 0;
  return (
    <AbsoluteFill>
      <Leak color={BTC} y={35} />
      {/* gösterge */}
      <svg width={900} height={560} style={{position: 'absolute', top: 260, left: 90, opacity: 1 - showClock * 0.85}}>
        <path d="M90 470 A360 360 0 0 1 810 470" fill="none" stroke="#2a2f3a" strokeWidth={50} strokeLinecap="round" />
        <path d="M90 470 A360 360 0 0 1 250 175" fill="none" stroke={RED} strokeWidth={50} strokeLinecap="round" />
        <text x={70} y={540} fill={RED} fontSize={54} fontWeight={900} fontFamily={FONT}>$0</text>
        <g transform={`translate(450 470) rotate(${needle})`}>
          <line x1={0} y1={0} x2={0} y2={-320} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <circle r={26} fill={INK} />
        </g>
      </svg>
      {/* saat */}
      <svg width={600} height={600} style={{position: 'absolute', top: 760, left: 240, opacity: showClock}}>
        <circle cx={300} cy={300} r={250} fill="#0c1018" stroke={BTC} strokeWidth={10} style={{filter: `drop-shadow(0 0 30px ${BTC}66)`}} />
        {Array.from({length: 60}, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const L = i % 5 === 0 ? 30 : 12;
          return <line key={i} x1={300 + Math.cos(a) * (230 - L)} y1={300 + Math.sin(a) * (230 - L)} x2={300 + Math.cos(a) * 230} y2={300 + Math.sin(a) * 230} stroke={INK} strokeWidth={i % 5 === 0 ? 6 : 2} />;
        })}
        <line x1={300} y1={300} x2={300 + Math.cos(((sec * 6 - 90) * Math.PI) / 180) * 200} y2={300 + Math.sin(((sec * 6 - 90) * Math.PI) / 180) * 200} stroke={RED} strokeWidth={6} strokeLinecap="round" />
        <circle cx={300} cy={300} r={14} fill={INK} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 12: Yarış ----------
const RaceScene: React.FC = () => {
  const frame = useCurrentFrame() + S.race;
  const t = interpolate(frame, [T.go, KUANTUM_FRAMES], [0, 1], clamp);
  const btcX = 120 + t * 560;
  const qX = 120 + t * 600;
  return (
    <AbsoluteFill>
      <Leak color={BTC} x={20} y={50} />
      <Leak color={CYAN} x={80} y={50} />
      <svg width={1080} height={1200} style={{position: 'absolute', top: 200}}>
        {[380, 760].map((y) => (
          <g key={y}>
            <line x1={60} x2={1020} y1={y + 120} y2={y + 120} stroke="#2a2f3a" strokeWidth={6} />
            {Array.from({length: 12}, (_, i) => (
              <line key={i} x1={60 + ((i * 90 - frame * 12) % 1080 + 1080) % 1080} x2={100 + ((i * 90 - frame * 12) % 1080 + 1080) % 1080} y1={y + 120} y2={y + 120} stroke="#5a6272" strokeWidth={6} />
            ))}
          </g>
        ))}
        {/* bitiş çizgisi */}
        {Array.from({length: 18}, (_, i) => (
          <rect key={i} x={960 + (i % 2) * 20} y={300 + i * 30} width={20} height={30} fill={i % 2 ? INK : '#000'} />
        ))}
      </svg>
      <div style={{position: 'absolute', top: 400, left: btcX}}>
        <Coin size={220} />
      </div>
      <svg width={220} height={220} style={{position: 'absolute', top: 790, left: qX}}>
        <rect x={30} y={30} width={160} height={160} rx={20} fill="#0f2430" stroke={CYAN} strokeWidth={6} style={{filter: `drop-shadow(0 0 20px ${CYAN})`}} />
        {Array.from({length: 4}, (_, i) => (
          <g key={i}>
            <line x1={10} x2={30} y1={60 + i * 34} y2={60 + i * 34} stroke={CYAN} strokeWidth={5} />
            <line x1={190} x2={210} y1={60 + i * 34} y2={60 + i * 34} stroke={CYAN} strokeWidth={5} />
          </g>
        ))}
        <circle cx={110} cy={110} r={30} fill={CYAN} opacity={0.6 + 0.4 * Math.sin(frame / 4)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- efektler (az ve yumuşak) ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(0, 'whoosh', 0.4);
  add(T.crackCoin - 10, 'shock', 0.65, 70);
  add(S.melt, 'whoosh', 0.35);
  add(T.day1, 'boom', 0.45, 40);
  add(T.day2, 'boom', 0.4, 40);
  add(S.cipher, 'typing', 0.22, T.lockForm - S.cipher);
  add(T.lockForm, 'click2', 0.6);
  add(S.lock, 'whoosh', 0.35);
  add(T.oneWay, 'swoosh', 0.35);
  add(T.blocked, 'click', 0.5);
  add(S.quantum, 'whoosh', 0.35);
  add(T.crack - RISER_FRAMES, 'riser', 0.45, RISER_FRAMES + 2);
  add(T.crack - 10, 'shock', 0.85, 70);
  add(S.ai, 'whoosh', 0.35);
  add(T.fast, 'riser', 0.3, RISER_FRAMES);
  add(S.alarm, 'whoosh', 0.3);
  add(T.siren, 'boom', 0.5, 40);
  add(S.target, 'whoosh', 0.35);
  add(T.seven, 'shock', 0.55, 70);
  add(S.satoshi, 'whoosh', 0.35);
  add(T.chest, 'click2', 0.45);
  add(S.steal, 'whoosh', 0.35);
  add(T.fly, 'swoosh', 0.5);
  add(T.fly + 10, 'swoosh', 0.35);
  add(S.clock, 'whoosh', 0.35);
  add(T.needle, 'swoosh', 0.3);
  for (let f = T.tick; f < S.race + 4; f += 10) add(f, 'tick', 0.45, 10);
  add(S.race, 'whoosh', 0.4);
  add(T.go, 'riser', 0.3, RISER_FRAMES);
  return L;
})();

export const KuantumBitcoin: React.FC = () => (
  <AbsoluteFill style={{background: BG, fontFamily: FONT, color: INK}}>
    <Audio src={staticFile('kuantum-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Shot from={S.zero} to={S.melt} push={0.1}><Zero /></Shot>
    <Shot from={S.melt} to={S.cipher} push={0.05} drift={-20}><Melt /></Shot>
    <Shot from={S.cipher} to={S.lock} push={0.04}><Cipher /></Shot>
    <Shot from={S.lock} to={S.quantum} push={0.07}><LockScene /></Shot>
    <Shot from={S.quantum} to={S.ai} push={0.05} drift={20}><QuantumScene /></Shot>
    <Shot from={S.ai} to={S.alarm} push={0.06}><AIScene /></Shot>
    <Shot from={S.alarm} to={S.target} push={0.08}><AlarmScene /></Shot>
    <Shot from={S.target} to={S.satoshi} push={0.05}><TargetScene /></Shot>
    <Shot from={S.satoshi} to={S.steal} push={0.08}><SatoshiScene /></Shot>
    <Shot from={S.steal} to={S.clock} push={0.05} drift={-20}><StealScene /></Shot>
    <Shot from={S.clock} to={S.race} push={0.05}><ClockScene /></Shot>
    <Shot from={S.race} to={KUANTUM_FRAMES} push={0.04}><RaceScene /></Shot>
    <Vignette />
    <Grain />
    <div style={{position: 'absolute', top: 60, right: 60, fontSize: 26, fontWeight: 700, color: '#ffffff55', letterSpacing: 2}}>@Mfdyatirim</div>
    <Captions />
  </AbsoluteFill>
);
