import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: Borsa İstanbul yukarı yönlü devre kesici (1 Aralık 2026, %5)
  Ses: public/devre-ses.mp3. Görsel: public/bist-duyuru.jpg (BİST 30.11.2026 duyurusu).
  Zamanlar sessizlik + hece hızı analiziyle ölçüldü. Hisse grafikleri TEMSİLİ.
*/

const S1 = 0; // duyuru
const S1B = F(3.1); // grafik %5'e çarpar
const S2 = F(6.05); // tavan değil, mola
const S3 = F(8.5); // 10 dk emir toplama
const S4 = F(12.3); // %10 tavana gidebilir
const S5 = F(14.85); // 6 yıl sonra
const S6 = F(17.1); // asıl hedef
const S7 = F(20.48); // soru
export const DEVRE_FRAMES = F(24.8);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(0.6), text: 'Bugünden'},
  {from: F(0.81), to: F(5.8), text: "itibaren Borsa İstanbul'da hisseniz %5 yükselince işlemler duruyor."},
  {from: F(6.2), to: F(7.45), text: 'Ama bu bir tavan değil,'},
  {from: F(7.66), to: F(8.15), text: 'bir mola.'},
  {from: F(8.63), to: F(12.15), text: '10 dakika emir toplanıyor, işlem kaldığı yerden devam ediyor.'},
  {from: F(12.38), to: F(14.6), text: 'Hisse yine %10 tavana gidebilir.'},
  {from: F(14.98), to: F(16.92), text: 'Bu kural 6 yıl sonra geri döndü.'},
  {from: F(17.25), to: F(18.15), text: 'Bence asıl hedef,'},
  {from: F(18.32), to: F(20.37), text: 'küçük hisselerdeki ani yükselişler.'},
  {from: F(20.59), to: F(22.42), text: 'Sizce yatırımcıyı korur mu,'},
  {from: F(22.54), to: F(24.8), text: 'yoksa piyasayı yavaşlatır mı?'},
];
const SPOKEN: Record<string, string> = {'%5': 'yüzde beş', '%10': 'yüzde on', '10': 'on', '6': 'altı'};

const T = {
  doc: 3,
  mark: F(1.3),
  five: F(3.23), // "%5"
  stop: F(4.62), // "işlemler duruyor"
  degil: F(6.95), // "değil"
  mola: F(7.67),
  count: F(8.7),
  resume: F(10.14), // "işlem kaldığı yerden"
  rise2: F(12.6),
  tavan: F(13.55),
  y2020: F(15.3),
  y2026: F(16.2), // "geri döndü"
  hedef: F(17.3),
  spikes: F(18.35),
  calm: F(19.6),
  q1: F(20.6),
  q2: F(22.55),
  cta: F(23.7),
};

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number; delay?: number}> = ({children, top = 170, size = 76, delay = 0}) => {
  const p = usePop(delay, 14);
  return (
    <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontSize: size, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
      {children}
    </div>
  );
};

// ---------- 1: Duyuru ----------
const IMG_W = 1280;
const IMG_H = 943;
const Doc: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = usePop(T.doc, 14);
  const W = 980;
  const s = W / IMG_W;
  const zoom = interpolate(frame, [T.mark - 6, T.mark + 18], [1, 1.16], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const mark1 = interpolate(frame, [T.mark, T.mark + 14], [0, 1], clamp);
  const mark2 = interpolate(frame, [T.mark + 14, T.mark + 26], [0, 1], clamp);
  // vurgulanan cümle satırları (kaynak görsel pikselleri)
  const lines = [
    {x: 50, y: 598, w: 1100, h: 36, p: mark1},
    {x: 50, y: 636, w: 870, h: 36, p: mark2},
  ];
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 330,
          left: 50,
          width: W,
          height: IMG_H * s,
          transform: `translateY(${(1 - inP) * 900}px) rotate(${(1 - inP) * 6 - 1.2}deg) scale(${zoom})`,
          transformOrigin: `50% ${(617 / IMG_H) * 100}%`,
          boxShadow: '0 30px 90px rgba(0,0,0,0.7)',
          borderRadius: 14,
          overflow: 'hidden',
          background: '#fff',
        }}
      >
        <Img src={staticFile('bist-duyuru.jpg')} style={{width: W, height: IMG_H * s, display: 'block'}} />
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: l.x * s,
              top: l.y * s,
              width: l.w * s * l.p,
              height: l.h * s,
              background: 'rgba(245,196,81,0.55)',
              mixBlendMode: 'multiply',
              borderRadius: 4,
            }}
          />
        ))}
      </div>
      <Title top={150} size={64}>
        Borsa İstanbul'dan <span style={{color: C.gold}}>yeni kural</span>
      </Title>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center'}}>
        <Tag color={C.gold} delay={T.mark + 20} big>Yukarı yönlü devre kesici: %5</Tag>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Grafik (1B ve 4) ----------
const GW = 900;
const GH = 720;
const gy = (pct: number) => GH - (pct / 11) * GH;
const STOCK = (t: number) => {
  // 0-0.4 yükseliş 0->5, 0.4-0.6 mola (yatay), 0.6-1 yükseliş 5->10 (dalgalı)
  if (t <= 0.4) return (t / 0.4) * 5 + Math.sin(t * 40) * 0.25 * (t / 0.4);
  if (t <= 0.6) return 5;
  return 5 + ((t - 0.6) / 0.4) * 5 + Math.sin(t * 50) * 0.2 * (1 - (t - 0.6) / 0.4);
};
const Chart: React.FC<{phase: 'first' | 'full'; base: number}> = ({phase, base}) => {
  const frame = useCurrentFrame() + base;
  const t =
    phase === 'first'
      ? interpolate(frame, [S1B + 4, T.stop], [0, 0.4], {...clamp, easing: Easing.in(Easing.quad)})
      : interpolate(frame, [S4, S4 + 8], [0.4, 0.6], clamp) + interpolate(frame, [T.rise2, T.tavan], [0, 0.4], {...clamp, easing: Easing.inOut(Easing.quad)});
  const N = 120;
  const n = Math.max(1, Math.round(t * N));
  const pts = Array.from({length: n + 1}, (_, i) => `${((i / N) * GW).toFixed(1)},${gy(STOCK(i / N)).toFixed(1)}`).join(' ');
  const cur = STOCK(n / N);
  const stopP = usePop(T.stop - base, 9);
  const tavanP = usePop(T.tavan - base, 9);
  const shake = useShake(phase === 'first' ? T.stop - base : T.tavan - base, 12, 18);
  const showPause = phase === 'full' || frame >= T.stop;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title top={150} size={64}>
        {phase === 'first' ? (
          <>
            Hisse <span style={{color: C.accent}}>%5</span> yükselince
          </>
        ) : (
          <>
            Mola biter, <span style={{color: C.accent}}>yükseliş sürebilir</span>
          </>
        )}
      </Title>
      <svg width={GW} height={GH + 60} style={{position: 'absolute', top: 360, left: 90, overflow: 'visible'}}>
        {/* tavan ve devre kesici çizgileri */}
        <line x1={0} x2={GW} y1={gy(10)} y2={gy(10)} stroke={C.down} strokeWidth={5} strokeDasharray="16 10" />
        <text x={GW} y={gy(10) - 14} fill={C.down} fontSize={34} fontWeight={900} textAnchor="end">%10 tavan</text>
        <line x1={0} x2={GW} y1={gy(5)} y2={gy(5)} stroke={C.gold} strokeWidth={5} strokeDasharray="16 10" />
        <text x={0} y={gy(5) - 14} fill={C.gold} fontSize={34} fontWeight={900}>%5 devre kesici</text>
        <line x1={0} x2={GW} y1={gy(0)} y2={gy(0)} stroke={C.grid} strokeWidth={3} />
        <text x={0} y={gy(0) + 46} fill={C.muted} fontSize={28} fontWeight={800}>açılış</text>
        {/* mola bölgesi */}
        {showPause && (
          <g opacity={phase === 'full' ? 1 : stopP}>
            <rect x={0.4 * GW} y={0} width={0.2 * GW} height={GH} fill="rgba(245,196,81,0.12)" />
            <text x={0.5 * GW} y={gy(5) + 80} fill={C.gold} fontSize={56} textAnchor="middle">⏸</text>
            <text x={0.5 * GW} y={gy(5) + 125} fill={C.gold} fontSize={30} fontWeight={900} textAnchor="middle">~10 dk</text>
          </g>
        )}
        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${C.accent})`}} />
        <circle cx={(n / N) * GW} cy={gy(cur)} r={16} fill={C.accent} />
      </svg>
      <div style={{position: 'absolute', top: 290, left: 90, fontSize: 64, fontWeight: 900, color: C.accent, textShadow: '0 4px 0 #000'}}>+%{cur.toFixed(1).replace('.', ',')}</div>
      {phase === 'first' && frame >= T.stop && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(245,196,81,${0.12 * stopP})`}}>
          <div style={{transform: `scale(${0.6 + stopP * 0.4}) rotate(-8deg)`, opacity: stopP, fontSize: 120, fontWeight: 900, color: C.gold, border: `12px solid ${C.gold}`, borderRadius: 32, padding: '10px 44px', background: 'rgba(7,9,13,0.88)', marginBottom: 300}}>
            ⏸ İŞLEM DURDU
          </div>
        </AbsoluteFill>
      )}
      {phase === 'full' && frame >= T.tavan && (
        <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center', transform: `scale(${tavanP})`}}>
          <Tag color={C.down} delay={T.tavan - base} dark={false} big>TAVAN 🔒</Tag>
        </div>
      )}
      <div style={{position: 'absolute', top: 1330, right: 90, fontSize: 22, color: C.muted}}>Temsili grafik</div>
    </AbsoluteFill>
  );
};

// ---------- 2: Tavan değil, mola ----------
const NotCeiling: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  const a = usePop(3, 13);
  const strike = interpolate(frame, [T.degil, T.degil + 8], [0, 1], clamp);
  const m = usePop(T.mola - S2, 9);
  const shake = useShake(T.mola - S2, 10, 16);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 380, transform: `translateX(${shake}px)`}}>
      <div style={{position: 'relative', opacity: a, transform: `scale(${0.8 + a * 0.2})`}}>
        <div style={{fontSize: 190, fontWeight: 900, letterSpacing: -6, color: C.muted}}>TAVAN</div>
        <div style={{position: 'absolute', left: -20, top: '52%', height: 22, width: `${strike * 112}%`, background: C.down, borderRadius: 12, transform: 'rotate(-6deg)'}} />
      </div>
      <div style={{marginTop: 50, opacity: m, transform: `scale(${0.4 + m * 0.6})`}}>
        <div style={{fontSize: 210, fontWeight: 900, letterSpacing: -6, color: C.gold, textShadow: `0 0 60px ${C.gold}88`}}>MOLA ⏸</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: 10 dk emir toplama ----------
const Countdown: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const p = usePop(3, 13);
  const prog = interpolate(frame, [T.count, T.resume], [0, 1], clamp);
  const mins = Math.max(0, Math.ceil(10 * (1 - prog)));
  const res = usePop(T.resume - S3, 10);
  const R = 230;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Title top={150} size={66}>
        Mola sırasında <span style={{color: C.gold}}>ne oluyor?</span>
      </Title>
      <svg width={600} height={600} style={{position: 'absolute', top: 330, left: 240, transform: `scale(${p})`}}>
        <circle cx={300} cy={300} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={44} />
        <circle cx={300} cy={300} r={R} fill="none" stroke={prog >= 1 ? C.accent : C.gold} strokeWidth={44} strokeLinecap="round" strokeDasharray={`${circ * prog} ${circ}`} transform="rotate(-90 300 300)" />
        <text x={300} y={300} fill="#fff" fontSize={150} fontWeight={900} textAnchor="middle" dominantBaseline="middle">
          {prog >= 1 ? '▶' : mins}
        </text>
        <text x={300} y={400} fill={C.muted} fontSize={40} fontWeight={800} textAnchor="middle">
          {prog >= 1 ? 'işlem devam' : 'dakika'}
        </text>
      </svg>
      <div style={{position: 'absolute', top: 980, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center'}}>
        <Tag color={C.gold} delay={T.count - S3}>📥 Emirler toplanıyor</Tag>
        {frame >= T.resume && (
          <div style={{transform: `scale(${res})`}}>
            <Tag color={C.accent} delay={T.resume - S3}>▶ Tek fiyat oluşur, işlem devam</Tag>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: 6 yıl sonra ----------
const Return: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const a = usePop(T.y2020 - S5, 12);
  const line = interpolate(frame, [T.y2020 + 6, T.y2026], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const b = usePop(T.y2026 - S5, 10);
  return (
    <AbsoluteFill>
      <Title top={150} size={70}>
        <span style={{color: C.gold}}>6 yıl</span> sonra geri döndü
      </Title>
      <div style={{position: 'absolute', top: 640, left: 110, right: 110, height: 14, borderRadius: 99, background: 'rgba(255,255,255,0.08)'}}>
        <div style={{width: `${line * 100}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${C.down}, ${C.accent})`}} />
      </div>
      <div style={{position: 'absolute', top: 470, left: 40, width: 360, textAlign: 'center', opacity: a, transform: `scale(${a})`}}>
        <div style={{fontSize: 110, fontWeight: 900, color: C.down}}>2020</div>
      </div>
      <div style={{position: 'absolute', top: 720, left: 40, width: 360, textAlign: 'center', opacity: a}}>
        <div style={{fontSize: 70}}>✕</div>
        <div style={{fontSize: 36, fontWeight: 800, color: C.muted, lineHeight: 1.2}}>Pandemide<br />kaldırıldı</div>
      </div>
      <div style={{position: 'absolute', top: 470, right: 40, width: 360, textAlign: 'center', opacity: b, transform: `scale(${b})`}}>
        <div style={{fontSize: 110, fontWeight: 900, color: C.accent}}>2026</div>
      </div>
      <div style={{position: 'absolute', top: 720, right: 40, width: 360, textAlign: 'center', opacity: b}}>
        <div style={{fontSize: 70}}>✓</div>
        <div style={{fontSize: 36, fontWeight: 800, color: C.muted, lineHeight: 1.2}}>1 Aralık'ta<br />geri geldi</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: Asıl hedef ----------
const spark = (k: number) =>
  Array.from({length: 41}, (_, i) => {
    const t = i / 40;
    const base = Math.sin(i * (0.7 + k * 0.2)) * 0.06;
    const jump = t > 0.55 + k * 0.05 ? Math.min(1, (t - 0.55 - k * 0.05) * 6) : 0;
    return 0.15 + base + jump * 0.75;
  });
const Target: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const h = usePop(T.hedef - S6, 11);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', transform: `scale(${h})`}}>
        <div style={{fontSize: 110}}>🎯</div>
        <div style={{fontSize: 72, fontWeight: 900, letterSpacing: -2}}>
          Bence <span style={{color: C.gold}}>asıl hedef</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 520, left: 60, right: 60, display: 'flex', flexDirection: 'column', gap: 26}}>
        {[0, 1, 2].map((k) => {
          const p = usePop(T.spikes - S6 + k * 5, 13);
          const draw = interpolate(frame, [T.spikes + k * 5, T.spikes + k * 5 + 22], [0, 1], clamp);
          const data = spark(k);
          const n = Math.max(1, Math.round(draw * 40));
          const pts = data.slice(0, n + 1).map((v, i) => `${(i / 40) * 560},${130 - v * 120}`).join(' ');
          const calm = usePop(T.calm - S6 + k * 4, 10);
          return (
            <div key={k} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '18px 26px', borderRadius: 26, background: C.bg2, border: '2px solid rgba(255,255,255,0.08)', opacity: p, transform: `translateX(${(1 - p) * -80}px)`}}>
              <div style={{width: 200}}>
                <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>küçük hisse</div>
                <div style={{fontSize: 54, fontWeight: 900}}>{['ABC', 'XYZ', 'QWE'][k]}</div>
              </div>
              <svg width={560} height={140} style={{overflow: 'visible'}}>
                <polyline points={pts} fill="none" stroke={C.accent} strokeWidth={7} strokeLinejoin="round" />
              </svg>
              {frame >= T.calm + k * 4 && <div style={{fontSize: 70, transform: `scale(${calm})`}}>⏸</div>}
              {frame < T.calm + k * 4 && draw > 0.7 && <div style={{fontSize: 60}}>🚀</div>}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1330, right: 70, fontSize: 22, color: C.muted}}>Temsili, kişisel yorum</div>
    </AbsoluteFill>
  );
};

// ---------- 7: Soru ----------
const Question: React.FC = () => {
  const a = usePop(T.q1 - S7, 11);
  const b = usePop(T.q2 - S7, 11);
  const c = usePop(T.cta - S7, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 180, left: 50, right: 50, display: 'flex', gap: 30}}>
        <div style={{flex: 1, padding: '40px 20px', borderRadius: 34, background: 'rgba(61,220,132,0.12)', border: `4px solid ${C.accent}`, textAlign: 'center', transform: `scale(${a})`}}>
          <div style={{fontSize: 110}}>🛡️</div>
          <div style={{fontSize: 52, fontWeight: 900, color: C.accent, lineHeight: 1.1}}>Yatırımcıyı<br />korur</div>
        </div>
        <div style={{flex: 1, padding: '40px 20px', borderRadius: 34, background: 'rgba(255,90,95,0.12)', border: `4px solid ${C.down}`, textAlign: 'center', transform: `scale(${b})`}}>
          <div style={{fontSize: 110}}>🐢</div>
          <div style={{fontSize: 52, fontWeight: 900, color: C.down, lineHeight: 1.1}}>Piyasayı<br />yavaşlatır</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={380} mood="happy" blinkOffset={40} />
      </div>
      <div style={{position: 'absolute', top: 600, left: 640, fontSize: 90, background: '#fff', borderRadius: 60, padding: '6px 24px', transform: `scale(${a})`}}>🤔</div>
      <div style={{position: 'absolute', top: 1200, left: 0, right: 0, textAlign: 'center', transform: `scale(${c})`}}>
        <Tag color={C.gold} delay={T.cta - S7} big>Yoruma yaz 👇</Tag>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.doc, 'whoosh', 0.5);
  add(T.mark, 'swoosh', 0.3);
  add(T.mark, 'typing', 0.2, 26);
  add(T.mark + 20, 'pop', 0.45);
  add(S1B, 'swoosh', 0.45);
  add(T.stop - RISER_FRAMES, 'riser', 0.35, RISER_FRAMES + 2);
  add(T.stop, 'pop', 0.7);
  add(S2, 'whoosh', 0.45);
  add(T.degil, 'click', 0.55);
  add(T.mola, 'pop', 0.7);
  add(S3, 'swoosh', 0.45);
  add(T.count, 'typing', 0.18, T.resume - T.count);
  add(T.resume, 'notify', 0.4, 50);
  add(S4, 'whoosh', 0.45);
  add(T.rise2, 'swoosh', 0.35);
  add(T.tavan, 'pop', 0.6);
  add(T.tavan + 2, 'click2', 0.45);
  add(S5, 'swoosh', 0.45);
  add(T.y2020, 'click', 0.5);
  add(T.y2026, 'pop', 0.55);
  add(S6, 'whoosh', 0.45);
  add(T.hedef, 'pop', 0.5);
  for (let k = 0; k < 3; k++) add(T.spikes + k * 5, 'swoosh', 0.25);
  for (let k = 0; k < 3; k++) add(T.calm + k * 4, 'click', 0.45);
  add(S7, 'whoosh', 0.45);
  add(T.q1, 'pop', 0.5);
  add(T.q2, 'pop', 0.5);
  add(T.cta, 'notify', 0.4, 40);
  return L;
})();

export const DevreKesici: React.FC = () => (
  <Background>
    <Audio src={staticFile('devre-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S1B - S1}>
      <Zoom dur={S1B - S1} from={1} to={1.02}><Doc /></Zoom>
    </Sequence>
    <Sequence from={S1B} durationInFrames={S2 - S1B}>
      <Zoom dur={S2 - S1B}><Chart phase="first" base={S1B} /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2}><NotCeiling /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3} from={1.02} to={1}><Countdown /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4}><Chart phase="full" base={S4} /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={S6 - S5}>
      <Zoom dur={S6 - S5}><Return /></Zoom>
    </Sequence>
    <Sequence from={S6} durationInFrames={S7 - S6}>
      <Zoom dur={S7 - S6} from={1.02} to={1}><Target /></Zoom>
    </Sequence>
    <Sequence from={S7} durationInFrames={DEVRE_FRAMES - S7}>
      <Zoom dur={DEVRE_FRAMES - S7}><Question /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={DEVRE_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
