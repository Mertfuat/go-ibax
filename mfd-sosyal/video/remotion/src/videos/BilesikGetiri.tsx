import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Background, Brand, C, Caption, Kicker, useIn} from '../theme';

/*
  Video: "3 kat az para yatırdı, yine de daha zengin"
  Ayşe: 25-35 yaş arası ayda 200$, sonra hiç eklemiyor.
  Mehmet: 35-65 yaş arası ayda 200$.
  Yıllık %8, aylık bileşik. Enflasyon/vergi hariç, temsili.
  Bütün rakamlar aşağıda hesaplanıyor.
*/

const MONTHLY = 200;
const R = 0.08 / 12;
const START = 25;
const END = 65;

// yaş başına (aylık çözünürlükte) bakiyeler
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

const AYSE_PAID = MONTHLY * 12 * 10; // 24.000
const MEHMET_PAID = MONTHLY * 12 * 30; // 72.000
const AYSE_END = sim.ayse[sim.ayse.length - 1];
const MEHMET_END = sim.mehmet[sim.mehmet.length - 1];
const GAP = AYSE_END - MEHMET_END;

const usd = (v: number) => '$' + Math.round(v).toLocaleString('tr-TR');
const kUsd = (v: number) => Math.round(v / 1000).toLocaleString('tr-TR') + ' bin $';

// ---------- Zamanlama (30 fps) ----------
const S1 = 0;
const S2 = 130;
const S3 = 330;
const S4 = 720;
export const BILESIK_FRAMES = 930;

const RACE_START = 20; // S3 içinde
const RACE_END = 340;

const CAPTIONS = [
  {from: 5, to: 45, text: `Ayşe toplam ${kUsd(AYSE_PAID)} yatırdı.`},
  {from: 45, to: 85, text: `Mehmet ${kUsd(MEHMET_PAID)}. Tam 3 katı.`},
  {from: 85, to: 128, text: '65 yaşında kim daha zengin?'},
  {from: S2 + 5, to: S2 + 75, text: "Ayşe 25'inde başladı. Ayda 200 dolar. 35'inde bıraktı, bir daha hiç eklemedi."},
  {from: S2 + 75, to: S2 + 145, text: "Mehmet 35'inde başladı. 30 yıl boyunca her ay 200 dolar."},
  {from: S2 + 145, to: S2 + 198, text: 'İkisi de yılda %8 kazanıyor.'},
  {from: S3 + 20, to: S3 + 120, text: "Ayşe 35'inde duruyor. Parası kendi kendine büyümeye devam ediyor."},
  {from: S3 + 120, to: S3 + 250, text: 'Mehmet her ay ekliyor, ekliyor...'},
  {from: S3 + 250, to: S3 + 385, text: 'Ama arayı bir türlü kapatamıyor.'},
  {from: S4 + 15, to: S4 + 110, text: `3 kat az para. ${kUsd(GAP)} daha fazla.`},
  {from: S4 + 110, to: S4 + 205, text: 'Fark paradan değil, zamandan geliyor. Sen kaç yaşında başladın?'},
];

// ---------- Sahne 1: Kanca ----------
const Person: React.FC<{name: string; paid: number; color: string; delay: number}> = ({name, paid, color, delay}) => {
  const p = useIn(delay, 14);
  return (
    <div
      style={{
        flex: 1,
        padding: '50px 30px',
        borderRadius: 36,
        background: C.bg2,
        border: `3px solid ${color}55`,
        textAlign: 'center',
        opacity: p,
        transform: `translateY(${(1 - p) * 80}px) scale(${0.9 + p * 0.1})`,
      }}
    >
      <div style={{fontSize: 56, fontWeight: 800, color}}>{name}</div>
      <div style={{fontSize: 30, color: C.muted, fontWeight: 600, marginTop: 20}}>toplam yatırdı</div>
      <div style={{fontSize: 92, fontWeight: 900, letterSpacing: -3, marginTop: 6}}>{kUsd(paid).replace(' $', '')}</div>
      <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>bin $</div>
    </div>
  );
};

const Hook: React.FC = () => {
  const q = useIn(85, 12);
  return (
    <AbsoluteFill style={{padding: '0 60px', justifyContent: 'center', paddingBottom: 280}}>
      <div style={{display: 'flex', gap: 30}}>
        <Person name="Ayşe" paid={AYSE_PAID} color={C.accent} delay={5} />
        <Person name="Mehmet" paid={MEHMET_PAID} color={C.blue} delay={45} />
      </div>
      <div
        style={{
          marginTop: 80,
          textAlign: 'center',
          fontSize: 86,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: -2,
          opacity: q,
          transform: `scale(${0.85 + q * 0.15})`,
        }}
      >
        65 yaşında kim
        <br />
        <span style={{color: C.gold}}>daha zengin?</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 2: Kurallar ----------
const Rule: React.FC<{color: string; name: string; text: React.ReactNode; delay: number}> = ({color, name, text, delay}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        display: 'flex',
        gap: 30,
        alignItems: 'center',
        opacity: p,
        transform: `translateX(${(1 - p) * -80}px)`,
        marginBottom: 50,
      }}
    >
      <div style={{width: 16, alignSelf: 'stretch', borderRadius: 99, background: color}} />
      <div>
        <div style={{fontSize: 54, fontWeight: 900, color}}>{name}</div>
        <div style={{fontSize: 46, fontWeight: 600, lineHeight: 1.3, marginTop: 6}}>{text}</div>
      </div>
    </div>
  );
};

const Rules: React.FC = () => (
  <AbsoluteFill style={{padding: '330px 70px 0'}}>
    <Kicker>Kurallar</Kicker>
    <div style={{height: 60}} />
    <Rule
      color={C.accent}
      name="Ayşe"
      delay={5}
      text={
        <>
          25–35 yaş, ayda <b>200$</b>
          <br />
          <span style={{color: C.muted}}>sonra hiç eklemiyor</span>
        </>
      }
    />
    <Rule
      color={C.blue}
      name="Mehmet"
      delay={75}
      text={
        <>
          35–65 yaş, ayda <b>200$</b>
          <br />
          <span style={{color: C.muted}}>30 yıl hiç aksatmıyor</span>
        </>
      }
    />
    <Rule color={C.gold} name="İkisi de" delay={145} text={<>yılda <b>%8</b> getiri</>} />
  </AbsoluteFill>
);

// ---------- Sahne 3: Yarış ----------
const W = 940;
const H = 820;
const YMAX = Math.ceil(Math.max(AYSE_END, MEHMET_END) / 50000) * 50000;
const x = (age: number) => ((age - START) / (END - START)) * W;
const y = (v: number) => H - (v / YMAX) * H;

const pathUpTo = (arr: number[], months: number, from = 0) => {
  let d = '';
  for (let i = from; i <= months; i++) {
    const px = x(START + i / 12);
    const py = y(arr[i]);
    d += (d ? ' L ' : 'M ') + px.toFixed(1) + ' ' + py.toFixed(1);
  }
  return d;
};

const Race: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [RACE_START, RACE_END], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const months = Math.round(t * (END - START) * 12);
  const age = START + months / 12;
  const a = sim.ayse[months];
  const m = sim.mehmet[months];
  const stopP = interpolate(age, [35, 37], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ticks = [];
  for (let v = 0; v <= YMAX; v += 100000) ticks.push(v);

  return (
    <AbsoluteFill style={{padding: '220px 70px 0'}}>
      {/* sayaçlar */}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div>
          <div style={{fontSize: 40, fontWeight: 800, color: C.accent}}>Ayşe</div>
          <div style={{fontSize: 68, fontWeight: 900, letterSpacing: -2}}>{usd(a)}</div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 28, fontWeight: 700, color: C.muted}}>YAŞ</div>
          <div style={{fontSize: 96, fontWeight: 900, color: C.gold, lineHeight: 1}}>{Math.floor(age)}</div>
        </div>
        <div style={{textAlign: 'right'}}>
          <div style={{fontSize: 40, fontWeight: 800, color: C.blue}}>Mehmet</div>
          <div style={{fontSize: 68, fontWeight: 900, letterSpacing: -2}}>{usd(m)}</div>
        </div>
      </div>

      <svg width={W} height={H + 60} style={{marginTop: 50, overflow: 'visible'}}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke={C.grid} strokeWidth={2} />
            <text x={0} y={y(v) - 10} fill={C.muted} fontSize={24} textAnchor="start" fontWeight={600}>
              {v === 0 ? '' : kUsd(v)}
            </text>
          </g>
        ))}
        {[25, 35, 45, 55, 65].map((ag) => (
          <text key={ag} x={x(ag)} y={H + 45} fill={C.muted} fontSize={28} textAnchor="middle" fontWeight={700}>
            {ag}
          </text>
        ))}
        {/* Ayşe'nin bıraktığı nokta */}
        <line x1={x(35)} x2={x(35)} y1={0} y2={H} stroke={C.accent} strokeDasharray="8 10" strokeWidth={3} opacity={stopP * 0.7} />
        <text x={x(35) + 16} y={50} fill={C.accent} fontSize={30} fontWeight={800} opacity={stopP}>
          Ayşe yatırımı bıraktı
        </text>
        <text x={x(35) + 16} y={88} fill={C.blue} fontSize={30} fontWeight={800} opacity={stopP}>
          Mehmet başladı
        </text>

        <path d={pathUpTo(sim.mehmet, months)} fill="none" stroke={C.blue} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <path
          d={pathUpTo(sim.ayse, months)}
          fill="none"
          stroke={C.accent}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{filter: `drop-shadow(0 0 14px ${C.accent}88)`}}
        />
        <circle cx={x(age)} cy={y(m)} r={14} fill={C.blue} />
        <circle cx={x(age)} cy={y(a)} r={14} fill={C.accent} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Sahne 4: Sonuç ----------
const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useIn(5, 14);
  const b = useIn(30, 14);
  const c = useIn(110);
  const gap = interpolate(frame, [30, 75], [0, GAP], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{padding: '300px 70px 0', textAlign: 'center'}}>
      <div style={{display: 'flex', gap: 30, opacity: a, transform: `scale(${0.9 + a * 0.1})`}}>
        {[
          {n: 'Ayşe', paid: AYSE_PAID, end: AYSE_END, col: C.accent, win: true},
          {n: 'Mehmet', paid: MEHMET_PAID, end: MEHMET_END, col: C.blue, win: false},
        ].map((p) => (
          <div
            key={p.n}
            style={{
              flex: 1,
              padding: '36px 20px',
              borderRadius: 32,
              background: C.bg2,
              border: `3px solid ${p.win ? p.col : C.grid}`,
              boxShadow: p.win ? `0 0 60px ${p.col}44` : 'none',
            }}
          >
            <div style={{fontSize: 46, fontWeight: 800, color: p.col}}>{p.n}</div>
            <div style={{fontSize: 28, color: C.muted, fontWeight: 600, marginTop: 14}}>yatırdı {kUsd(p.paid)}</div>
            <div style={{fontSize: 74, fontWeight: 900, letterSpacing: -2, marginTop: 10}}>{kUsd(p.end)}</div>
          </div>
        ))}
      </div>
      <div style={{marginTop: 70, opacity: b}}>
        <div style={{fontSize: 44, fontWeight: 700, color: C.muted}}>3 kat az para, ama</div>
        <div style={{fontSize: 140, fontWeight: 900, letterSpacing: -4, color: C.gold}}>+{kUsd(gap)}</div>
      </div>
      <div style={{marginTop: 30, fontSize: 64, fontWeight: 900, opacity: c, transform: `translateY(${(1 - c) * 30}px)`}}>
        Fark para değil, <span style={{color: C.accent}}>zaman.</span>
      </div>
      <div style={{position: 'absolute', bottom: 150, left: 70, right: 70, fontSize: 24, color: C.muted, opacity: c}}>
        Yıllık %8, aylık bileşik. Enflasyon ve vergi hariç, temsilidir. Yatırım tavsiyesi değildir.
      </div>
    </AbsoluteFill>
  );
};

const Fade: React.FC<{children: React.ReactNode; dur: number}> = ({children, dur}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8, dur - 8, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const BilesikGetiri: React.FC = () => (
  <Background>
    <Brand />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Fade dur={S2 - S1}><Hook /></Fade>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Fade dur={S3 - S2}><Rules /></Fade>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Fade dur={S4 - S3}><Race /></Fade>
    </Sequence>
    <Sequence from={S4} durationInFrames={BILESIK_FRAMES - S4}>
      <Fade dur={BILESIK_FRAMES - S4}><Reveal /></Fade>
    </Sequence>
    <Caption lines={CAPTIONS} />
  </Background>
);
