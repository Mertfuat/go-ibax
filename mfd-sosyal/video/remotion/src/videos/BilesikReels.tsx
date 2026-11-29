import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background, C, FONT} from '../theme';
import {Character} from '../Character';

/*
  Reels/TikTok versiyonu: Ayşe vs Mehmet (bileşik getiri)
  Aynı metin, karakterli ve hızlı tempolu.
  Hesap: ayda 200$, yıllık %8, aylık bileşik. Enflasyon/vergi hariç.
*/

const MONTHLY = 200;
const R = 0.08 / 12;
const START = 25;
const END = 65;

const sim = (() => {
  const ayse: number[] = [0];
  const mehmet: number[] = [0];
  let a = 0;
  let m = 0;
  for (let i = 1; i <= (END - START) * 12; i++) {
    const age = START + (i - 1) / 12;
    a = a * (1 + R) + (age < 35 ? MONTHLY : 0);
    m = m * (1 + R) + (age >= 35 ? MONTHLY : 0);
    ayse.push(a);
    mehmet.push(m);
  }
  return {ayse, mehmet};
})();
const AYSE_END = sim.ayse[sim.ayse.length - 1];
const MEHMET_END = sim.mehmet[sim.mehmet.length - 1];
const GAP = AYSE_END - MEHMET_END;

const usd = (v: number) => '$' + Math.round(v).toLocaleString('tr-TR');
const kUsd = (v: number) => Math.round(v / 1000).toLocaleString('tr-TR') + ' bin $';

// ---------- Zamanlama (ElevenLabs sesine göre, saniye -> kare) ----------
const F = (sec: number) => Math.round(sec * 30);
const S1 = 0; // kanca
const S2 = F(8.1); // kartlar
const S3 = F(22.1); // para kuleleri
const S3B = F(28.0); // grafik
const S4 = F(31.6); // sonuç
export const BILESIK_REELS_FRAMES = F(39.7);

// Her parça sesteki cümleyle birebir (sessizlik analiziyle ölçüldü)
const CAPTIONS = [
  {from: F(0.0), to: F(2.6), text: 'Ayşe toplam 24 bin dolar yatırdı.'},
  {from: F(2.9), to: F(4.25), text: 'Mehmet 72 bin.'},
  {from: F(4.6), to: F(5.55), text: 'Tam 3 katı.'},
  {from: F(5.95), to: F(7.95), text: '65 yaşında kim daha zengin?'},
  {from: F(8.29), to: F(10.08), text: "Ayşe 25'inde başladı."},
  {from: F(10.36), to: F(11.55), text: 'Ayda 200 dolar.'},
  {from: F(11.97), to: F(14.58), text: "35'inde bıraktı, bir daha hiç eklemedi."},
  {from: F(14.94), to: F(16.68), text: "Mehmet 35'inde başladı."},
  {from: F(16.96), to: F(19.35), text: '30 yıl boyunca her ay 200 dolar.'},
  {from: F(19.77), to: F(22.0), text: 'İkisi de yılda %8 kazanıyor.'},
  {from: F(22.29), to: F(23.87), text: "Ayşe 35'inde duruyor."},
  {from: F(24.12), to: F(26.45), text: 'Parası kendi kendine büyümeye devam ediyor.'},
  {from: F(26.73), to: F(29.26), text: 'Mehmet her ay ekliyor, ekliyor...'},
  {from: F(29.49), to: F(31.34), text: 'Ama arayı bir türlü kapatamıyor.'},
  {from: F(31.68), to: F(32.75), text: '3 kat az para.'},
  {from: F(33.06), to: F(34.52), text: '100 bin dolar daha fazla.'},
  {from: F(34.78), to: F(36.12), text: 'Fark paradan değil,'},
  {from: F(36.29), to: F(37.22), text: 'zamandan geliyor.'},
  {from: F(37.67), to: F(39.7), text: 'Sen kaç yaşında başladın?'},
];

// ---------- Yardımcılar ----------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const usePop = (delay: number, damping = 11) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 180, mass: 0.7}});
};

// Sahne içinde yavaş yakınlaşma (kamera hareketi hissi)
const Zoom: React.FC<{children: React.ReactNode; dur: number; from?: number; to?: number}> = ({children, dur, from = 1, to = 1.06}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], clamp);
  const o = interpolate(frame, [0, 6, dur - 6, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{transform: `scale(${s})`, opacity: o}}>{children}</AbsoluteFill>;
};

// TikTok tarzı alt yazı: 3-4 kelimelik parçalar, o anki kelime sarı ve büyük
const WordCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const line = CAPTIONS.find((l) => frame >= l.from && frame < l.to);
  if (!line) return null;
  const words = line.text.split(' ');
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  const span = line.to - line.from;
  let acc = 0;
  const starts = weights.map((w) => {
    const s = line.from + (acc / total) * span;
    acc += w;
    return s;
  });
  let cur = 0;
  for (let i = 0; i < words.length; i++) if (frame >= starts[i]) cur = i;
  // Parçalar: en fazla 4 kelime, kısa parça önce ("30 yıl boyunca" / "her ay 200 dolar.")
  const n = Math.ceil(words.length / 4);
  const base = Math.floor(words.length / n);
  const extra = words.length % n;
  const bounds: number[] = [0];
  for (let k = 0; k < n; k++) bounds.push(bounds[k] + base + (k >= n - extra ? 1 : 0));
  let chunk = 0;
  while (cur >= bounds[chunk + 1]) chunk++;
  const shown = words.slice(bounds[chunk], bounds[chunk + 1]);
  const chunkStart = starts[bounds[chunk]];
  const pop = interpolate(frame, [chunkStart, chunkStart + 5], [0.85, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 1440,
        left: 60,
        right: 60,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 74,
        fontWeight: 900,
        lineHeight: 1.15,
        letterSpacing: -1,
        transform: `scale(${pop})`,
        textShadow: '0 6px 0 rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8)',
        WebkitTextStroke: '3px #000',
        paintOrder: 'stroke fill',
      }}
    >
      {shown.map((w, i) => {
        const idx = bounds[chunk] + i;
        const active = idx === cur;
        return (
          <span key={idx} style={{color: active ? C.gold : '#fff', display: 'inline-block', margin: '0 16px', transform: active ? 'scale(1.06)' : 'none'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = frame / BILESIK_REELS_FRAMES;
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 10, background: 'rgba(255,255,255,0.08)'}}>
      <div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.accent}, ${C.gold})`}} />
    </div>
  );
};

const Handle: React.FC = () => (
  <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 30, fontWeight: 800, color: 'rgba(255,255,255,0.45)', letterSpacing: 2}}>
    @Mfdyatirim
  </div>
);

const Tag: React.FC<{children: React.ReactNode; color: string; delay: number; big?: boolean}> = ({children, color, delay, big}) => {
  const p = usePop(delay);
  return (
    <div
      style={{
        display: 'inline-block',
        padding: big ? '18px 34px' : '12px 26px',
        borderRadius: 24,
        background: color,
        color: '#06110b',
        fontSize: big ? 64 : 44,
        fontWeight: 900,
        letterSpacing: -1,
        transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
        boxShadow: `0 10px 40px ${color}66`,
      }}
    >
      {children}
    </div>
  );
};

const Name: React.FC<{children: React.ReactNode; color: string}> = ({children, color}) => (
  <div style={{fontSize: 58, fontWeight: 900, color, textAlign: 'center', marginTop: 6, textShadow: '0 4px 0 #000'}}>{children}</div>
);

// ---------- Sahne 1: Kanca ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const inA = usePop(0, 13);
  const inM = usePop(F(2.9), 13);
  const q = usePop(F(5.95), 10);
  const vs = usePop(20, 9);
  const shake = frame > F(5.95) && frame < F(5.95) + 10 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', transform: `scale(${q}) translateX(${shake}px)`}}>
        <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2}}>
          65 yaşında kim
          <br />
          <span style={{color: C.gold}}>daha zengin?</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 560, left: 0, width: 540, textAlign: 'center', transform: `translateX(${(1 - inA) * -600}px)`}}>
        <Tag color={C.accent} delay={8} big>24 bin $</Tag>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 30}}>
          <Character who="ayse" size={430} />
        </div>
        <Name color={C.accent}>Ayşe</Name>
      </div>
      <div style={{position: 'absolute', top: 560, right: 0, width: 540, textAlign: 'center', transform: `translateX(${(1 - inM) * 600}px)`}}>
        <Tag color={C.blue} delay={F(2.95)} big>72 bin $</Tag>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 30}}>
          <Character who="mehmet" size={430} blinkOffset={40} />
        </div>
        <Name color={C.blue}>Mehmet</Name>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 930,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 110,
          fontWeight: 900,
          color: C.gold,
          fontStyle: 'italic',
          transform: `scale(${vs})`,
          textShadow: '0 6px 0 #000, 0 0 40px rgba(245,196,81,0.6)',
        }}
      >
        VS
      </div>
      {frame > F(4.6) && frame < S2 && (
        <div style={{position: 'absolute', top: 480, right: 150, fontSize: 44, fontWeight: 900, color: C.gold, transform: `scale(${usePopInline(frame, F(4.6))})`}}>
          3 katı!
        </div>
      )}
    </AbsoluteFill>
  );
};

const usePopInline = (frame: number, d: number) => interpolate(frame, [d, d + 6, d + 10], [0, 1.2, 1], clamp);

// ---------- Sahne 2: Bilgi kartları ----------
const Row: React.FC<{icon: string; label: string; value: string; delay: number; color: string}> = ({icon, label, value, delay, color}) => {
  const p = usePop(delay, 13);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, marginBottom: 14}}>
      <div style={{fontSize: 46, width: 60, textAlign: 'center'}}>{icon}</div>
      <div style={{flex: 1}}>
        <div style={{fontSize: 26, fontWeight: 700, color: C.muted, lineHeight: 1}}>{label}</div>
        <div style={{fontSize: 46, fontWeight: 900, color, lineHeight: 1.15}}>{value}</div>
      </div>
    </div>
  );
};

const Timeline: React.FC<{from: number; to: number; color: string; delay: number}> = ({from, to, color, delay}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 25], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const l = ((from - START) / (END - START)) * 100;
  const w = ((to - from) / (END - START)) * 100 * p;
  return (
    <div style={{padding: '0 40px', marginTop: 20}}>
      <div style={{position: 'relative', height: 26, borderRadius: 99, background: 'rgba(255,255,255,0.08)'}}>
        <div style={{position: 'absolute', left: `${l}%`, width: `${w}%`, height: '100%', borderRadius: 99, background: color, boxShadow: `0 0 20px ${color}88`}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800, color: C.muted, marginTop: 8}}>
        <span>25</span>
        <span>35</span>
        <span>45</span>
        <span>55</span>
        <span>65</span>
      </div>
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode; color: string; delay: number}> = ({children, color, delay}) => {
  const p = usePop(delay, 14);
  return (
    <div
      style={{
        margin: '0 24px',
        padding: '26px 24px 14px',
        borderRadius: 34,
        background: 'rgba(14,19,27,0.92)',
        border: `3px solid ${color}`,
        boxShadow: `0 0 50px ${color}33`,
        transform: `scale(${p})`,
        transformOrigin: 'bottom center',
        textAlign: 'left',
      }}
    >
      {children}
    </div>
  );
};

const Info: React.FC = () => {
  const frame = useCurrentFrame();
  const rate = usePop(F(19.77) - S2, 10);
  const aMood = frame > F(12.4) - S2 ? 'cool' : 'happy';
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, width: 540}}>
        <Card color={C.accent} delay={3}>
          <Row icon="🎂" label="Başladı" value="25 yaşında" delay={F(8.3) - S2} color="#fff" />
          <Row icon="💵" label="Her ay" value="200 $" delay={F(10.36) - S2} color="#fff" />
          <Row icon="⏳" label="Süre" value="10 yıl" delay={F(11.97) - S2} color={C.accent} />
        </Card>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>
          <Character who="ayse" size={360} mood={aMood} />
        </div>
        <Name color={C.accent}>Ayşe</Name>
        <Timeline from={25} to={35} color={C.accent} delay={F(12.3) - S2} />
      </div>
      <div style={{position: 'absolute', top: 170, right: 0, width: 540}}>
        <Card color={C.blue} delay={F(14.9) - S2}>
          <Row icon="🎂" label="Başladı" value="35 yaşında" delay={F(15.0) - S2} color="#fff" />
          <Row icon="💵" label="Her ay" value="200 $" delay={F(18.1) - S2} color="#fff" />
          <Row icon="⏳" label="Süre" value="30 yıl" delay={F(16.96) - S2} color={C.blue} />
        </Card>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 20, opacity: frame < F(14.9) - S2 ? 0.35 : 1}}>
          <Character who="mehmet" size={360} blinkOffset={40} />
        </div>
        <Name color={C.blue}>Mehmet</Name>
        <Timeline from={35} to={65} color={C.blue} delay={F(17.0) - S2} />
      </div>
      <div style={{position: 'absolute', top: 1270, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{display: 'inline-block', transform: `scale(${rate})`}}>
          <Tag color={C.gold} delay={F(19.77) - S2}>İkisi de yılda %8 📈</Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 3A: Para kuleleri ----------
const RACE_A_END = S3B - S3 - 10;
const TOWER_MAX = 560;

const Tower: React.FC<{value: number; color: string; label: string}> = ({value, color, label}) => {
  const h = (value / AYSE_END) * TOWER_MAX;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: TOWER_MAX + 90}}>
      <div style={{fontSize: 56, fontWeight: 900, letterSpacing: -2, marginBottom: 12, textShadow: '0 4px 0 #000'}}>{label}</div>
      <div
        style={{
          width: 230,
          height: Math.max(h, 6),
          borderRadius: '24px 24px 8px 8px',
          background: `repeating-linear-gradient(0deg, ${color} 0 34px, ${color}cc 34px 40px)`,
          boxShadow: `0 0 50px ${color}66`,
        }}
      />
    </div>
  );
};

const Towers: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [8, RACE_A_END], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const months = Math.round(t * (END - START) * 12);
  const age = START + months / 12;
  const a = sim.ayse[months];
  const m = sim.mehmet[months];
  const mehmetWorking = age >= 35 && age < 65;
  const ayseResting = age >= 35;
  // Mehmet'in üstünde uçuşan +200$
  const plus = mehmetWorking ? (frame % 18) / 18 : -1;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontSize: 34, fontWeight: 800, color: C.muted, letterSpacing: 4}}>YAŞ</div>
        <div style={{fontSize: 150, fontWeight: 900, color: C.gold, lineHeight: 1, textShadow: '0 6px 0 #000'}}>{Math.floor(age)}</div>
      </div>
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'space-around'}}>
        <div style={{position: 'relative'}}>
          <Tower value={a} color={C.accent} label={usd(a)} />
        </div>
        <div style={{position: 'relative'}}>
          <Tower value={m} color={C.blue} label={age < 35 ? 'henüz yok' : usd(m)} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1030, left: 0, right: 0, display: 'flex', justifyContent: 'space-around'}}>
        <div style={{textAlign: 'center', position: 'relative'}}>
          <Character who="ayse" size={330} mood={ayseResting ? 'cool' : 'happy'} />
          {ayseResting && (
            <div style={{position: 'absolute', top: 10, left: -40, fontSize: 34, fontWeight: 900, color: C.accent, transform: 'rotate(-8deg)', textShadow: '0 3px 0 #000'}}>
              bıraktı 😎
            </div>
          )}
        </div>
        <div style={{textAlign: 'center', position: 'relative'}}>
          <Character who="mehmet" size={330} mood={mehmetWorking ? 'tired' : 'happy'} blinkOffset={40} />
          {plus >= 0 && (
            <div style={{position: 'absolute', right: -50, top: 40 - plus * 90, fontSize: 42, fontWeight: 900, color: C.blue, opacity: 1 - plus, textShadow: '0 3px 0 #000'}}>
              +200$
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 3B: Grafik ----------
const GW = 940;
const GH = 760;
const YMAX = 450000;
const gx = (age: number) => ((age - START) / (END - START)) * GW;
const gy = (v: number) => GH - (v / YMAX) * GH;
const path = (arr: number[], months: number) => {
  let d = '';
  for (let i = 0; i <= months; i += 2) d += (d ? ' L ' : 'M ') + gx(START + i / 12).toFixed(1) + ' ' + gy(arr[i]).toFixed(1);
  return d;
};

const Chart: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [4, 52], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const months = Math.round(t * (END - START) * 12);
  const age = START + months / 12;
  const gapP = usePop(F(29.5) - S3B, 12);
  const yA = gy(AYSE_END);
  const yM = gy(MEHMET_END);
  return (
    <AbsoluteFill style={{padding: '170px 70px 0'}}>
      <div style={{fontSize: 70, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>
        40 yılın <span style={{color: C.gold}}>özeti</span>
      </div>
      <svg width={GW} height={GH + 60} style={{marginTop: 60, overflow: 'visible'}}>
        {[100000, 200000, 300000, 400000].map((v) => (
          <g key={v}>
            <line x1={0} x2={GW} y1={gy(v)} y2={gy(v)} stroke={C.grid} strokeWidth={2} />
            <text x={0} y={gy(v) - 10} fill={C.muted} fontSize={26} fontWeight={700}>
              {kUsd(v)}
            </text>
          </g>
        ))}
        {[25, 35, 45, 55, 65].map((ag) => (
          <text key={ag} x={gx(ag)} y={GH + 46} fill={C.muted} fontSize={30} textAnchor="middle" fontWeight={800}>
            {ag}
          </text>
        ))}
        <line x1={gx(35)} x2={gx(35)} y1={0} y2={GH} stroke={C.muted} strokeDasharray="8 10" strokeWidth={3} opacity={0.6} />
        <path d={path(sim.mehmet, months)} fill="none" stroke={C.blue} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <path d={path(sim.ayse, months)} fill="none" stroke={C.accent} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 16px ${C.accent})`}} />
        <circle cx={gx(age)} cy={gy(sim.mehmet[months])} r={16} fill={C.blue} />
        <circle cx={gx(age)} cy={gy(sim.ayse[months])} r={16} fill={C.accent} />
        {/* aradaki fark */}
        <g opacity={gapP}>
          <line x1={GW - 40} x2={GW - 40} y1={yA + 20} y2={yM - 20} stroke={C.gold} strokeWidth={6} />
          <path d={`M${GW - 54} ${yA + 34} L${GW - 40} ${yA + 16} L${GW - 26} ${yA + 34}`} stroke={C.gold} strokeWidth={6} fill="none" />
          <path d={`M${GW - 54} ${yM - 34} L${GW - 40} ${yM - 16} L${GW - 26} ${yM - 34}`} stroke={C.gold} strokeWidth={6} fill="none" />
          <text x={GW - 60} y={yA - 40} fill={C.gold} fontSize={46} fontWeight={900} textAnchor="end">
            fark kapanmıyor
          </text>
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1160, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', fontSize: 44, fontWeight: 900}}>
        <span style={{color: C.accent}}>● Ayşe</span>
        <span style={{color: C.blue}}>● Mehmet</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 4: Sonuç ----------
const CONFETTI = Array.from({length: 46}, (_, i) => ({
  x: (i * 137) % 1080,
  delay: (i * 7) % 30,
  speed: 9 + ((i * 13) % 9),
  size: 14 + ((i * 5) % 14),
  color: [C.accent, C.gold, C.blue, '#ff7ab6'][i % 4],
  rot: (i * 47) % 360,
}));

const Confetti: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {CONFETTI.map((c, i) => {
        const f = frame - start - c.delay;
        if (f < 0) return null;
        const y = -40 + f * c.speed;
        if (y > 1920) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c.x + Math.sin(f / 8 + i) * 30,
              top: y,
              width: c.size,
              height: c.size * 0.5,
              background: c.color,
              transform: `rotate(${c.rot + f * 9}deg)`,
              borderRadius: 3,
            }}
          />
        );
      })}
    </>
  );
};

const Result: React.FC = () => {
  const frame = useCurrentFrame();
  const gap = interpolate(frame, [F(33.06) - S4, F(34.3) - S4], [0, GAP], {...clamp, easing: Easing.out(Easing.cubic)});
  const g = usePop(4, 10);
  const lesson = usePop(F(34.78) - S4, 12);
  const cta = usePop(F(37.67) - S4, 10);
  return (
    <AbsoluteFill>
      <Confetti start={F(33.06) - S4} />
      <div style={{position: 'absolute', top: 160, left: 0, width: 540, textAlign: 'center'}}>
        <Tag color={C.accent} delay={3} big>{kUsd(AYSE_END)}</Tag>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}>
          <Character who="ayse" size={380} crown mood="happy" />
        </div>
        <div style={{fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 4}}>yatırdı: 24 bin $</div>
      </div>
      <div style={{position: 'absolute', top: 160, right: 0, width: 540, textAlign: 'center'}}>
        <Tag color={C.blue} delay={8} big>{kUsd(MEHMET_END)}</Tag>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}>
          <Character who="mehmet" size={380} mood="shock" blinkOffset={40} />
        </div>
        <div style={{fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 4}}>yatırdı: 72 bin $</div>
      </div>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', transform: `scale(${g})`}}>
        <div style={{fontSize: 40, fontWeight: 800, color: '#fff'}}>3 kat az para, ama</div>
        <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -5, color: C.gold, textShadow: '0 8px 0 #000, 0 0 60px rgba(245,196,81,0.5)'}}>
          +{kUsd(gap)}
        </div>
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', opacity: lesson, transform: `translateY(${(1 - lesson) * 40}px)`}}>
        <div style={{fontSize: 66, fontWeight: 900}}>
          Fark para değil, <span style={{color: C.accent}}>zaman.</span>
        </div>
        <div style={{fontSize: 22, color: C.muted, marginTop: 20}}>Yıllık %8, aylık bileşik. Enflasyon ve vergi hariç, temsilidir. YTD.</div>
      </div>
      <div style={{position: 'absolute', top: 1290, left: 0, right: 0, textAlign: 'center', transform: `scale(${cta})`}}>
        <Tag color={C.gold} delay={F(37.67) - S4}>Yoruma yaz 👇</Tag>
      </div>
    </AbsoluteFill>
  );
};


// ---------- Efektler (mutlak kare, dosya, ses seviyesi, süre) ----------
// Dosyalar public/sfx: pop, swoosh, whoosh, click, click2, notify, riser, typing
type Sfx = {f: number; src: string; v: number; d: number};
const RISER = 56; // riser 1,88 sn, sonunda zirve yapıyor
const SFX: Sfx[] = (() => {
  const L: Sfx[] = [];
  const add = (f: number, src: string, v = 0.4, d = 60) => L.push({f: Math.max(0, Math.round(f)), src, v, d});
  // Kanca
  add(0, 'swoosh', 0.5); // Ayşe kayarak girer
  add(8, 'pop', 0.45); // 24 bin $
  add(19, 'whoosh', 0.45); // VS
  add(F(2.9), 'swoosh', 0.5); // Mehmet girer
  add(F(2.95), 'pop', 0.45); // 72 bin $
  add(F(4.6), 'pop', 0.5); // 3 katı!
  add(F(5.95) - RISER, 'riser', 0.35, RISER + 4); // soruya gerilim
  add(F(5.95), 'pop', 0.6); // soru
  // Kartlar
  add(S2, 'whoosh', 0.4);
  add(S2 + 3, 'pop', 0.35); // Ayşe kartı
  add(F(8.3), 'click', 0.5);
  add(F(10.36), 'click', 0.5);
  add(F(11.97), 'click', 0.5);
  add(F(12.4), 'swoosh', 0.3); // gözlük takılır
  add(F(14.9), 'pop', 0.4); // Mehmet kartı
  add(F(15.0) + 2, 'click', 0.5);
  add(F(16.96), 'click', 0.5);
  add(F(18.1), 'click', 0.5);
  add(F(19.77), 'notify', 0.35, 50); // %8
  // Para kuleleri: sayaç akarken klavye dokusu, "ekliyor" kısmında +200$ tıkları
  add(S3, 'whoosh', 0.45);
  add(S3 + 8, 'typing', 0.16, S3B - S3 - 18);
  for (let lf = 54; lf < S3B - S3; lf += 18) {
    if (S3 + lf >= F(26.73)) add(S3 + lf, 'click2', 0.4, 15);
  }
  // Grafik
  add(S3B, 'whoosh', 0.45);
  add(F(29.5), 'pop', 0.45); // fark kapanmıyor
  add(S4 - RISER, 'riser', 0.4, RISER + 4); // sonuca gerilim
  // Sonuç
  add(S4, 'swoosh', 0.55);
  add(S4 + 3, 'pop', 0.45);
  add(S4 + 8, 'pop', 0.45);
  add(F(33.06), 'typing', 0.3, F(34.3) - F(33.06)); // +102 bin $ sayarken
  add(F(34.3), 'notify', 0.45, 60); // rakam oturur, konfeti
  add(F(34.78), 'swoosh', 0.3); // ders cümlesi
  add(F(37.67), 'pop', 0.55); // Yoruma yaz
  return L;
})();

const SfxTrack: React.FC = () => (
  <>
    {SFX.map((x, i) => (
      <Sequence key={i} from={x.f} durationInFrames={x.d}>
        <Audio src={staticFile(`sfx/${x.src}.wav`)} volume={x.v} />
      </Sequence>
    ))}
  </>
);

export const BilesikReels: React.FC = () => (
  <Background>
    <Audio src={staticFile('bilesik-ses.mp3')} />
    <SfxTrack />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1}><Hook /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2} from={1.02} to={1.0}><Info /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S3B - S3}>
      <Zoom dur={S3B - S3}><Towers /></Zoom>
    </Sequence>
    <Sequence from={S3B} durationInFrames={S4 - S3B}>
      <Zoom dur={S4 - S3B} from={1.04} to={1.0}><Chart /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={BILESIK_REELS_FRAMES - S4}>
      <Zoom dur={BILESIK_REELS_FRAMES - S4} from={1} to={1.04}><Result /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar />
    <WordCaptions />
  </Background>
);
