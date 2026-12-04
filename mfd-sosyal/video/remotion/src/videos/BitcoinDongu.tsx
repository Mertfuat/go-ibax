import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: Bitcoin 50 bin $'ın altında, döngüler (4 Aralık 2026)
  Zirveler/dipler (yaklaşık): 2013 1.150 -> 2015 170 (-%85) | 2017 19.700 -> 2018 3.200 (-%84)
  | 2021 69.000 -> 2022 15.500 (-%77) | Eki 2025 126.200 -> bugün ~49.700 (-%61)
  Halving: Kas 2012, Tem 2016, May 2020, Nis 2024. Kasım 2026 spot BTC ETF çıkışı: rekor 6,2 milyar $.
  Grafik yalnızca bilinen dönüm noktalarından çizilir; logaritmik ölçek, yaklaşık değerler.
  Ses: public/btc-ses.mp3, zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const BTC = '#f7931a';

const S1 = 0; // 50 bin kırıldı
const S2 = F(4.95); // zirveden %61 + panik
const S3 = F(8.75); // döngü grafiği
const S4 = F(28.4); // örüntü 1
const S5 = F(41.2); // örüntü 2
const S6 = F(48.95); // kural değil alışkanlık + ETF
const S7 = F(54.98); // ETF çıkışı
const S8 = F(59.85); // soru
export const BTC_FRAMES = F(64.4);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(1.02), text: 'Bitcoin bugün,'},
  {from: F(1.2), to: F(4.85), text: "2024'ten beri ilk kez 50 bin doların altına düştü."},
  {from: F(5.24), to: F(7.87), text: "Zirvesinden %60'tan fazla aşağıda."},
  {from: F(8.29), to: F(8.75), text: 'Panik mi?'},
  {from: F(9.12), to: F(10.38), text: 'Önce geçmişe bakalım.'},
  {from: F(10.68), to: F(12.59), text: 'Çünkü bu film daha önce de oynandı.'},
  {from: F(13.04), to: F(15.13), text: "2017'de 20 bin dolara çıktı."},
  {from: F(15.47), to: F(17.82), text: 'Bir yıl sonra %84 düştü.'},
  {from: F(18.13), to: F(20.61), text: "2021'de 69 bine çıktı."},
  {from: F(20.93), to: F(23.22), text: 'Bir yıl sonra %77 düştü.'},
  {from: F(23.53), to: F(26.09), text: "2025'te 126 bine çıktı."},
  {from: F(26.4), to: F(26.9), text: 'Şimdi'},
  {from: F(27.06), to: F(28.25), text: '%60 aşağıda.'},
  {from: F(28.59), to: F(30.34), text: 'Burada iki şey dikkat çekiyor.'},
  {from: F(30.67), to: F(31.46), text: 'Birincisi:'},
  {from: F(31.6), to: F(32.32), text: 'Her zirve,'},
  {from: F(32.46), to: F(36.22), text: "halving'den, yani yeni bitcoin arzının yarıya indiği andan"},
  {from: F(36.37), to: F(38.2), text: 'yaklaşık 1,5 yıl sonra geldi.'},
  {from: F(38.58), to: F(41.04), text: 'Dipler de zirveden yaklaşık bir yıl sonra.'},
  {from: F(41.39), to: F(42.2), text: 'İkincisi:'},
  {from: F(42.48), to: F(43.16), text: 'Her düşüş'},
  {from: F(43.3), to: F(44.65), text: 'bir öncekinden daha sığ.'},
  {from: F(44.99), to: F(46.9), text: '%85, 84,'},
  {from: F(47.04), to: F(47.68), text: '77.'},
  {from: F(48.01), to: F(48.89), text: 'Şimdilik 60.'},
  {from: F(49.15), to: F(50.68), text: 'Ama döngü bir kural değil,'},
  {from: F(50.92), to: F(51.76), text: 'bir alışkanlık.'},
  {from: F(52.0), to: F(54.86), text: "Artık oyunda ETF'ler ve büyük fonlar var."},
  {from: F(55.13), to: F(59.7), text: "Sadece Kasım'da Bitcoin ETF'lerinden rekor 6 milyar dolar çıktı."},
  {from: F(59.99), to: F(61.16), text: 'Sence bu dip mi,'},
  {from: F(61.32), to: F(62.74), text: 'yoksa daha aşağısı var mı?'},
  {from: F(63.07), to: F(64.4), text: 'Yorumlara yaz.'},
];
const SPOKEN: Record<string, string> = {
  "2024'ten": 'iki bin yirmi dörtten',
  '50': 'elli',
  "%60'tan": 'yüzde altmıştan',
  "2017'de": 'iki bin on yedide',
  '20': 'yirmi',
  '%84': 'yüzde seksen dört',
  "2021'de": 'iki bin yirmi birde',
  '69': 'altmış dokuz',
  '%77': 'yüzde yetmiş yedi',
  "2025'te": 'iki bin yirmi beşte',
  '126': 'yüz yirmi altı',
  '%60': 'yüzde altmış',
  '1,5': 'bir buçuk',
  '%85,': 'yüzde seksen beş',
  '84': 'seksen dört',
  '77': 'yetmiş yedi',
  '60': 'altmış',
  "ETF'ler": 'itefler',
  "ETF'lerinden": 'iteflerinden',
  '6': 'altı',
};

const T = {
  price: 4,
  breakLine: F(4.06), // "altına"
  peakGauge: F(5.3),
  pct61: F(5.96),
  panic: F(8.29),
  draw: F(9.15),
  p2017: F(13.9),
  d2018: F(16.3),
  p2021: F(19.0),
  d2022: F(21.7),
  p2025: F(24.4),
  now: F(26.4),
  now61: F(27.1),
  two: F(28.6),
  one: F(30.67),
  halv: F(32.5),
  halvPeak: F(36.9),
  dips: F(38.6),
  dipsYear: F(40.0),
  second: F(41.39),
  shallow: F(43.3),
  b85: F(45.0),
  b84: F(45.95),
  b77: F(47.04),
  b61: F(48.01),
  rule: F(49.15),
  notRule: F(50.2),
  habit: F(50.92),
  etf: F(52.9),
  funds: F(54.0),
  outflow: F(55.2),
  record: F(57.6),
  q1: F(60.0),
  q2: F(61.35),
  write: F(63.07),
};

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number; delay?: number}> = ({children, top = 150, size = 68, delay = 0}) => {
  const p = usePop(delay, 14);
  return (
    <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontSize: size, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
      {children}
    </div>
  );
};

const Coin: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffc56b, ${BTC} 55%, #b8650a)`, boxShadow: `0 0 ${size / 3}px ${BTC}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: '#fff'}}>
    ₿
  </div>
);

// ---------- 1: 50 bin kırıldı ----------
const Break: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(T.price, 12);
  const fall = interpolate(frame, [T.price + 6, T.breakLine], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const after = interpolate(frame, [T.breakLine, T.breakLine + 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const price = frame < T.breakLine ? 53500 - 3500 * fall : 50000 - 280 * after;
  const coinY = 330 + fall * 330 + after * 160;
  const shake = useShake(T.breakLine, 16, 28);
  const flash = interpolate(frame, [T.breakLine, T.breakLine + 3, T.breakLine + 14], [0, 0.5, 0.08], clamp);
  const broken = frame >= T.breakLine;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', transform: `scale(${p})`}}>
        <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>BTC / USD</div>
        <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -5, color: broken ? C.down : '#fff', fontVariantNumeric: 'tabular-nums'}}>{Math.round(price).toLocaleString('tr-TR')} $</div>
      </div>
      {/* 50 bin çizgisi */}
      <div style={{position: 'absolute', top: 780, left: 60, right: 60, height: 10, display: 'flex', gap: broken ? 40 * after : 0, justifyContent: 'center'}}>
        <div style={{flex: 1, height: 10, borderRadius: 6, background: C.gold, transform: `rotate(${broken ? 6 * after : 0}deg)`, boxShadow: `0 0 20px ${C.gold}`}} />
        <div style={{flex: 1, height: 10, borderRadius: 6, background: C.gold, transform: `rotate(${broken ? -6 * after : 0}deg)`, boxShadow: `0 0 20px ${C.gold}`}} />
      </div>
      <div style={{position: 'absolute', top: 720, left: 70, fontSize: 40, fontWeight: 900, color: C.gold}}>50.000 $</div>
      <div style={{position: 'absolute', top: coinY, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `rotate(${(fall + after) * 40}deg)`}}>
        <Coin size={260} />
      </div>
      {broken && (
        <div style={{position: 'absolute', top: 1190, left: 0, right: 0, textAlign: 'center'}}>
          <Tag color={C.down} delay={T.breakLine} dark={false} big>Ağustos 2024'ten beri ilk kez</Tag>
        </div>
      )}
      <AbsoluteFill style={{background: `rgba(255,90,95,${flash})`}} />
    </AbsoluteFill>
  );
};

// ---------- 2: Zirveden %61 ----------
const FromPeak: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  const g = interpolate(frame, [T.peakGauge, T.pct61 + 10], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const v = 126200 - (126200 - 49700) * g;
  const b = usePop(T.pct61 - S2, 9);
  const pn = usePop(T.panic - S2, 8);
  const H = 640;
  return (
    <AbsoluteFill>
      <Title size={64} delay={2}>
        Zirveden <span style={{color: C.down}}>ne kadar</span> aşağıda?
      </Title>
      <div style={{position: 'absolute', top: 320, left: 300, width: 260, height: H, borderRadius: 26, border: `4px dashed ${C.muted}`}} />
      <div style={{position: 'absolute', top: 320 + H - H * (v / 126200), left: 300, width: 260, height: H * (v / 126200), borderRadius: 26, background: `linear-gradient(${BTC}, ${BTC}88)`, boxShadow: `0 0 40px ${BTC}66`}} />
      <div style={{position: 'absolute', top: 300, left: 590, fontSize: 36, fontWeight: 800, color: C.muted}}>Zirve (Eki 2025)</div>
      <div style={{position: 'absolute', top: 340, left: 590, fontSize: 56, fontWeight: 900}}>126.200 $</div>
      <div style={{position: 'absolute', top: 320 + H - H * (v / 126200) - 20, left: 590, fontSize: 56, fontWeight: 900, color: BTC}}>{Math.round(v).toLocaleString('tr-TR')} $</div>
      {frame >= T.pct61 && (
        <div style={{position: 'absolute', top: 790, left: 590, transform: `scale(${b}) rotate(-6deg)`}}>
          <Tag color={C.down} delay={T.pct61 - S2} dark={false} big>-%61</Tag>
        </div>
      )}
      {frame >= T.panic && (
        <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, transform: `scale(${pn})`}}>
          <Character who="mehmet" size={230} mood="shock" blinkOffset={40} />
          <div style={{fontSize: 130, fontWeight: 900, color: C.gold, transform: 'rotate(-6deg)'}}>PANİK?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: Döngü grafiği ----------
const PTS: [number, number][] = [
  [2012.0, 5],
  [2013.3, 230],
  [2013.5, 70],
  [2013.92, 1150],
  [2015.04, 170],
  [2016.0, 430],
  [2016.5, 650],
  [2017.96, 19700],
  [2018.96, 3200],
  [2019.5, 13000],
  [2020.2, 5000],
  [2020.9, 19000],
  [2021.3, 63000],
  [2021.55, 30000],
  [2021.86, 69000],
  [2022.87, 15500],
  [2023.9, 42000],
  [2024.2, 72000],
  [2024.6, 50000],
  [2024.95, 100000],
  [2025.3, 76000],
  [2025.76, 126200],
  [2026.92, 49700],
];
const HALVINGS = [2012.91, 2016.52, 2020.36, 2024.3];
const CW = 960;
const CH = 760;
const cx = (yr: number) => ((yr - 2012) / 15.2) * CW;
const cy = (v: number) => CH - ((Math.log10(v) - Math.log10(3)) / (Math.log10(300000) - Math.log10(3))) * CH;

type Mark = {at: number; yr: number; v: number; label: string; kind: 'peak' | 'drop'; from?: [number, number]};
const MARKS: Mark[] = [
  {at: T.draw + 30, yr: 2015.04, v: 170, label: '-%85', kind: 'drop', from: [2013.92, 1150]},
  {at: T.p2017, yr: 2017.96, v: 19700, label: '~19.700 $', kind: 'peak'},
  {at: T.d2018, yr: 2018.96, v: 3200, label: '-%84', kind: 'drop', from: [2017.96, 19700]},
  {at: T.p2021, yr: 2021.86, v: 69000, label: '~69.000 $', kind: 'peak'},
  {at: T.d2022, yr: 2022.87, v: 15500, label: '-%77', kind: 'drop', from: [2021.86, 69000]},
  {at: T.p2025, yr: 2025.76, v: 126200, label: '~126.200 $', kind: 'peak'},
  {at: T.now61, yr: 2026.92, v: 49700, label: '-%61', kind: 'drop', from: [2025.76, 126200]},
];
// grafiğin hangi yıla kadar çizileceği
const drawYear = (frame: number) =>
  interpolate(frame, [T.draw, T.p2017, T.d2018, T.p2021, T.d2022, T.p2025, T.now], [2012, 2017.96, 2018.96, 2021.86, 2022.87, 2025.76, 2026.92], clamp);

const Cycles: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const upto = drawYear(frame);
  const pts: string[] = [];
  for (let i = 0; i < PTS.length; i++) {
    const [y, v] = PTS[i];
    if (y <= upto) pts.push(`${cx(y).toFixed(1)},${cy(v).toFixed(1)}`);
    else {
      const [y0, v0] = PTS[i - 1];
      const t = (upto - y0) / (y - y0);
      const lv = Math.log10(v0) + (Math.log10(v) - Math.log10(v0)) * t;
      pts.push(`${cx(upto).toFixed(1)},${cy(Math.pow(10, lv)).toFixed(1)}`);
      break;
    }
  }
  const shake = useShake(T.now61 - S3, 12, 18);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={62} delay={2}>
        Bu film <span style={{color: BTC}}>daha önce oynandı</span>
      </Title>
      <svg width={CW} height={CH + 70} style={{position: 'absolute', top: 330, left: 60, overflow: 'visible'}}>
        {[10, 100, 1000, 10000, 100000].map((v) => (
          <g key={v}>
            <line x1={0} x2={CW} y1={cy(v)} y2={cy(v)} stroke={C.grid} strokeWidth={2} />
            <text x={0} y={cy(v) - 8} fill={C.muted} fontSize={24} fontWeight={700}>
              {v >= 1000 ? `${v / 1000}K $` : `${v} $`}
            </text>
          </g>
        ))}
        {HALVINGS.map((h) => (
          <g key={h} opacity={upto >= h ? 1 : 0}>
            <line x1={cx(h)} x2={cx(h)} y1={0} y2={CH} stroke={C.blue} strokeWidth={3} strokeDasharray="10 10" opacity={0.6} />
            <text x={cx(h) + 6} y={CH - 10} fill={C.blue} fontSize={22} fontWeight={800}>halving</text>
          </g>
        ))}
        {[2014, 2016, 2018, 2020, 2022, 2024, 2026].map((y) => (
          <text key={y} x={cx(y)} y={CH + 40} fill={C.muted} fontSize={26} fontWeight={800} textAnchor="middle">
            {y}
          </text>
        ))}
        <polyline points={pts.join(' ')} fill="none" stroke={BTC} strokeWidth={7} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 10px ${BTC})`}} />
        {MARKS.map((m, i) => {
          const o = interpolate(frame, [m.at, m.at + 8], [0, 1], clamp);
          const sc = interpolate(frame, [m.at, m.at + 6, m.at + 10], [0.3, 1.2, 1], clamp);
          if (o <= 0) return null;
          const x = cx(m.yr);
          const y = cy(m.v);
          if (m.kind === 'peak') {
            return (
              <g key={i} opacity={o} transform={`translate(${x} ${y - 30}) scale(${sc})`}>
                <circle cx={0} cy={30} r={12} fill={C.gold} />
                <rect x={-110} y={-52} width={220} height={56} rx={14} fill={C.gold} />
                <text x={0} y={-13} fill="#06110b" fontSize={30} fontWeight={900} textAnchor="middle">{m.label}</text>
              </g>
            );
          }
          const [fy, fv] = m.from!;
          return (
            <g key={i} opacity={o}>
              <line x1={cx(fy)} y1={cy(fv)} x2={x} y2={y} stroke={C.down} strokeWidth={5} strokeDasharray="12 8" />
              <circle cx={x} cy={y} r={12} fill={C.down} />
              <g transform={`translate(${x} ${y + 44}) scale(${sc})`}>
                <rect x={-80} y={-28} width={160} height={56} rx={14} fill={C.down} />
                <text x={0} y={12} fill="#fff" fontSize={34} fontWeight={900} textAnchor="middle">{m.label}</text>
              </g>
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', top: 1335, right: 60, fontSize: 20, color: C.muted}}>Logaritmik ölçek, yaklaşık değerler</div>
    </AbsoluteFill>
  );
};

// ---------- 4: Örüntü 1 ----------
const Pattern1: React.FC = () => {
  const frame = useCurrentFrame() + S4;
  const one = usePop(T.one - S4, 10);
  const rows = [
    {h: 'Tem 2016', p: 'Ara 2017', d: 'Ara 2018'},
    {h: 'May 2020', p: 'Kas 2021', d: 'Kas 2022'},
    {h: 'Nis 2024', p: 'Eki 2025', d: '?'},
  ];
  return (
    <AbsoluteFill>
      <Title size={62} delay={T.two - S4}>
        <span style={{color: C.gold}}>2 örüntü</span> dikkat çekiyor
      </Title>
      <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', transform: `scale(${one})`}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 20}}>
          <div style={{width: 80, height: 80, borderRadius: 99, background: C.gold, color: '#06110b', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>1</div>
          <div style={{fontSize: 48, fontWeight: 900}}>Zamanlama</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 440, left: 50, right: 50, display: 'flex', flexDirection: 'column', gap: 26}}>
        {rows.map((r, i) => {
          const a = usePop(T.halv - S4 + i * 6, 12);
          const b = usePop(T.halvPeak - S4 + i * 5, 11);
          const c = usePop(T.dipsYear - S4 + i * 5, 11);
          const last = i === rows.length - 1;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '22px 20px', borderRadius: 26, background: C.bg2, border: `3px solid ${last ? BTC + '88' : 'rgba(255,255,255,0.1)'}`, opacity: a}}>
              <Cell top="Halving" v={r.h} color={C.blue} />
              <Arrow p={b} label="~1,5 yıl" />
              <Cell top="Zirve" v={r.p} color={C.gold} o={b} />
              <Arrow p={c} label="~1 yıl" />
              <Cell top="Dip" v={r.d} color={last ? BTC : C.down} o={c} />
            </div>
          );
        })}
      </div>
      {frame >= T.dipsYear + 20 && (
        <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center'}}>
          <Tag color={BTC} delay={T.dipsYear + 20 - S4}>Bu döngüde zirveden bu yana 14 ay geçti</Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};
const Cell: React.FC<{top: string; v: string; color: string; o?: number}> = ({top, v, color, o = 1}) => (
  <div style={{flex: 1, textAlign: 'center', opacity: o}}>
    <div style={{fontSize: 24, fontWeight: 800, color: C.muted}}>{top}</div>
    <div style={{fontSize: 38, fontWeight: 900, color}}>{v}</div>
  </div>
);
const Arrow: React.FC<{p: number; label: string}> = ({p, label}) => (
  <div style={{width: 120, textAlign: 'center', opacity: p, transform: `scale(${0.6 + p * 0.4})`}}>
    <div style={{fontSize: 22, fontWeight: 800, color: C.muted}}>{label}</div>
    <div style={{fontSize: 44, color: C.muted, lineHeight: 0.8}}>➜</div>
  </div>
);

// ---------- 5: Örüntü 2 ----------
const DROPS = [
  {y: '2014', v: 85, at: T.b85},
  {y: '2018', v: 84, at: T.b84},
  {y: '2022', v: 77, at: T.b77},
  {y: '2026', v: 61, at: T.b61},
];
const Pattern2: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const two = usePop(T.second - S5, 10);
  const H = 640;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', transform: `scale(${two})`}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 20}}>
          <div style={{width: 80, height: 80, borderRadius: 99, background: C.gold, color: '#06110b', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>2</div>
          <div style={{fontSize: 54, fontWeight: 900}}>
            Düşüşler <span style={{color: C.accent}}>sığlaşıyor</span>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 330, left: 110, right: 110, height: H, display: 'flex', alignItems: 'flex-start', gap: 40}}>
        {DROPS.map((d, i) => {
          const g = interpolate(frame, [d.at, d.at + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const last = i === DROPS.length - 1;
          const pulse = last ? 0.7 + 0.3 * Math.sin(frame / 4) : 1;
          return (
            <div key={d.y} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{fontSize: 38, fontWeight: 900, marginBottom: 12}}>{d.y}</div>
              <div style={{width: '100%', height: (d.v / 90) * (H - 140) * g, borderRadius: '8px 8px 22px 22px', background: last ? `repeating-linear-gradient(45deg, ${C.down}, ${C.down} 14px, ${C.down}88 14px, ${C.down}88 28px)` : C.down, opacity: pulse, boxShadow: `0 0 30px ${C.down}55`}} />
              <div style={{fontSize: 56, fontWeight: 900, color: C.down, marginTop: 12, opacity: g}}>
                -%{d.v}
                {last ? '?' : ''}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1335, right: 60, fontSize: 20, color: C.muted}}>Zirveden dibe düşüş, yaklaşık. 2026: şimdilik.</div>
    </AbsoluteFill>
  );
};

// ---------- 6: Kural değil alışkanlık ----------
const Habit: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const a = usePop(T.rule - S6, 12);
  const strike = interpolate(frame, [T.notRule, T.notRule + 8], [0, 1], clamp);
  const h = usePop(T.habit - S6, 9);
  const e = usePop(T.etf - S6, 11);
  const f = usePop(T.funds - S6, 11);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', opacity: a}}>
        <div style={{fontSize: 52, fontWeight: 800, color: C.muted}}>Döngü bir</div>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 10}}>
          <div style={{fontSize: 140, fontWeight: 900, color: C.muted, letterSpacing: -4}}>KURAL</div>
          <div style={{position: 'absolute', left: -10, top: '52%', height: 18, width: `${strike * 108}%`, background: C.down, borderRadius: 9, transform: 'rotate(-5deg)'}} />
        </div>
        <div style={{fontSize: 52, fontWeight: 800, color: C.muted}}>değil, bir</div>
        <div style={{fontSize: 140, fontWeight: 900, color: C.gold, letterSpacing: -4, transform: `scale(${h})`}}>ALIŞKANLIK</div>
      </div>
      <div style={{position: 'absolute', top: 1000, left: 80, right: 80, display: 'flex', justifyContent: 'center', gap: 30}}>
        <div style={{transform: `scale(${e})`}}>
          <Tag color={C.blue} delay={T.etf - S6} dark={false}>🏦 ETF'ler</Tag>
        </div>
        <div style={{transform: `scale(${f})`}}>
          <Tag color={C.blue} delay={T.funds - S6} dark={false}>🏢 Büyük fonlar</Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7: ETF çıkışı ----------
const Outflow: React.FC = () => {
  const frame = useCurrentFrame() + S7;
  const g = interpolate(frame, [T.outflow + 6, T.record + 6], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const r = usePop(T.record - S7, 9);
  const shake = useShake(T.record - S7, 10, 14);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={64} delay={2}>
        Kasım'da <span style={{color: C.down}}>ETF'lerden çıkış</span>
      </Title>
      <div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -6, color: C.down, fontVariantNumeric: 'tabular-nums'}}>-{(6.2 * g).toFixed(1).replace('.', ',')} mlr $</div>
        <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>spot Bitcoin ETF'leri, Kasım 2026</div>
      </div>
      <div style={{position: 'absolute', top: 760, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 30}}>
        {Array.from({length: 6}, (_, i) => {
          const t = ((frame + i * 9) % 40) / 40;
          return (
            <div key={i} style={{fontSize: 80, transform: `translateY(${t * 200}px)`, opacity: frame >= T.outflow ? 1 - t : 0}}>
              💸
            </div>
          );
        })}
      </div>
      {frame >= T.record && (
        <div style={{position: 'absolute', top: 1140, left: 0, right: 0, textAlign: 'center', transform: `scale(${r})`}}>
          <Tag color={C.down} delay={T.record - S7} dark={false} big>REKOR</Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 8: Soru ----------
const Ask: React.FC = () => {
  const frame = useCurrentFrame() + S8;
  const a = usePop(T.q1 - S8, 11);
  const b = usePop(T.q2 - S8, 11);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 180, left: 50, right: 50, display: 'flex', gap: 30}}>
        <div style={{flex: 1, padding: '44px 20px', borderRadius: 34, background: 'rgba(61,220,132,0.12)', border: `4px solid ${C.accent}`, textAlign: 'center', transform: `scale(${a})`}}>
          <div style={{fontSize: 100}}>🟢</div>
          <div style={{fontSize: 58, fontWeight: 900, color: C.accent}}>Dip burası</div>
        </div>
        <div style={{flex: 1, padding: '44px 20px', borderRadius: 34, background: 'rgba(255,90,95,0.12)', border: `4px solid ${C.down}`, textAlign: 'center', transform: `scale(${b})`}}>
          <div style={{fontSize: 100}}>🔻</div>
          <div style={{fontSize: 58, fontWeight: 900, color: C.down}}>Daha aşağısı var</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={340} mood={frame >= T.q2 ? 'tired' : 'happy'} blinkOffset={40} />
      </div>
      <div style={{position: 'absolute', top: 600, left: 680}}>
        <Coin size={150} />
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center'}}>
        <Tag color={C.gold} delay={T.write - S8} big>Yoruma yaz 👇</Tag>
      </div>
      <div style={{position: 'absolute', top: 1320, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>Geçmiş performans geleceğin garantisi değildir. Yatırım tavsiyesi değildir.</div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.price, 'swoosh', 0.45);
  add(T.breakLine - RISER_FRAMES, 'riser', 0.35, RISER_FRAMES + 2);
  add(T.breakLine - 10, 'shock', 0.85, 70);
  add(S2, 'whoosh', 0.45);
  add(T.peakGauge, 'typing', 0.2, T.pct61 + 10 - T.peakGauge);
  add(T.pct61, 'pop', 0.55);
  add(T.panic, 'pop', 0.6);
  add(S3, 'whoosh', 0.45);
  add(T.draw, 'swoosh', 0.35);
  MARKS.forEach((m, i) => add(m.at, m.kind === 'peak' ? (['tring3', 'tring4', 'tring5'][Math.min(2, Math.floor(i / 2))] as string) : 'click2', m.kind === 'peak' ? 0.5 : 0.55, 30));
  add(T.now61 - 10, 'shock', 0.55, 70);
  add(S4, 'whoosh', 0.45);
  add(T.one, 'pop', 0.5);
  for (let i = 0; i < 3; i++) add(T.halv + i * 6, 'click', 0.35);
  for (let i = 0; i < 3; i++) add(T.halvPeak + i * 5, 'tring2', 0.35, 30);
  for (let i = 0; i < 3; i++) add(T.dipsYear + i * 5, 'click2', 0.4);
  add(S5, 'whoosh', 0.45);
  add(T.second, 'pop', 0.5);
  DROPS.forEach((d) => add(d.at, 'click', 0.5));
  add(T.b61, 'pop', 0.5);
  add(S6, 'whoosh', 0.45);
  add(T.notRule, 'click2', 0.55);
  add(T.habit, 'pop', 0.6);
  add(T.etf, 'pop', 0.4);
  add(T.funds, 'pop', 0.4);
  add(S7, 'whoosh', 0.45);
  add(T.outflow, 'typing', 0.2, T.record - T.outflow);
  add(T.record - 10, 'shock', 0.6, 70);
  add(S8, 'whoosh', 0.45);
  add(T.q1, 'pop', 0.5);
  add(T.q2, 'pop', 0.5);
  add(T.write, 'notify', 0.4, 30);
  return L;
})();

export const BitcoinDongu: React.FC = () => (
  <Background>
    <Audio src={staticFile('btc-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1} from={1} to={1.03}><Break /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2}><FromPeak /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3} from={1} to={1.02}><Cycles /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4}><Pattern1 /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={S6 - S5}>
      <Zoom dur={S6 - S5} from={1.02} to={1}><Pattern2 /></Zoom>
    </Sequence>
    <Sequence from={S6} durationInFrames={S7 - S6}>
      <Zoom dur={S7 - S6}><Habit /></Zoom>
    </Sequence>
    <Sequence from={S7} durationInFrames={S8 - S7}>
      <Zoom dur={S8 - S7} from={1.02} to={1}><Outflow /></Zoom>
    </Sequence>
    <Sequence from={S8} durationInFrames={BTC_FRAMES - S8}>
      <Zoom dur={BTC_FRAMES - S8}><Ask /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={BTC_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
