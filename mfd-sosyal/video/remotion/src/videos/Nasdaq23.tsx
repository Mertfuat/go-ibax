import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {
  CaptionLine,
  F,
  Handle,
  ProgressBar,
  RISER_FRAMES,
  SfxTrack,
  Tag,
  WordCaptions,
  Zoom,
  clamp,
  sfxBuilder,
  usePop,
  useShake,
} from '../reels';

/*
  Video: Nasdaq 23/5 (6 Aralık 2026 hedef başlangıç)
  Türkiye saati, ABD kış saatine göre (fark 8 saat).
  Ses: public/nasdaq-ses.mp3. Zamanlar sessizlik + hece hızı analiziyle ölçüldü.
  Gece fiyat grafiği ve hacim çubukları TEMSİLİDİR, ekranda yazılı.
*/

const SA = 0; // giriş
const SB = F(7.1); // takvim
const SC = F(15.6); // gece 3
const SD = F(19.6); // asıl seans
const SE = F(31.6); // gece likiditesi
const SF = F(39.1); // yanıltıcı fiyat
const SG = F(46.3); // ders
const SH = F(51.1); // gönder
export const NASDAQ_FRAMES = F(55.4);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(4.08), text: "6 Aralık'tan itibaren Nasdaq'ta hisseler neredeyse hiç durmayacak."},
  {from: F(4.46), to: F(7.02), text: 'Haftada 5 gün, günde 23 saat işlem.'},
  {from: F(7.28), to: F(10.07), text: "Türkiye saatiyle pazartesi sabah 5'te açılıyor,"},
  {from: F(10.3), to: F(12.16), text: "cumartesi sabah 4'e kadar sürüyor."},
  {from: F(12.48), to: F(14.42), text: 'Arada sadece 1 saatlik mola var.'},
  {from: F(15.93), to: F(18.44), text: "Gece 3'te uyanıp Apple almak mantıklı mı?"},
  {from: F(18.86), to: F(19.45), text: 'Bence değil.'},
  {from: F(19.88), to: F(22.62), text: 'Çünkü asıl para hâlâ aynı saatlerde dönüyor.'},
  {from: F(23.1), to: F(26.14), text: 'Türkiye saatiyle akşam 17.30 ile gece yarısı arası.'},
  {from: F(26.44), to: F(28.98), text: 'Hisse opsiyonları o saatlerde işlem görüyor,'},
  {from: F(29.3), to: F(31.32), text: 'büyük fonlar o saatlerde alıp satıyor.'},
  {from: F(31.84), to: F(33.3), text: 'Gece ise hacim çok düşük.'},
  {from: F(33.68), to: F(35.91), text: 'Alış ve satış fiyatı arasındaki fark açılıyor.'},
  {from: F(36.38), to: F(38.97), text: 'Birkaç küçük emir bile fiyatı sertçe oynatabiliyor.'},
  {from: F(39.28), to: F(42.16), text: "Yani gece ekranda gördüğün %5'lik düşüş,"},
  {from: F(42.39), to: F(44.04), text: 'açılışta bir anda kaybolabilir.'},
  {from: F(44.41), to: F(46.07), text: 'Ya da stop emrin boşuna patlar.'},
  {from: F(46.44), to: F(48.09), text: '23 saat açık olması,'},
  {from: F(48.32), to: F(50.84), text: '23 saat doğru fiyat olduğu anlamına gelmiyor.'},
  {from: F(51.23), to: F(55.4), text: 'ABD hissesi alan bir arkadaşın varsa, bu videoyu ona gönder.'},
];

const SPOKEN: Record<string, string> = {
  "6": 'altı',
  "Aralık'tan": "Aralık'tan",
  '5': 'beş',
  '23': 'yirmi üç',
  "5'te": 'beşte',
  "4'e": 'dörde',
  '1': 'bir',
  "3'te": 'üçte',
  '17.30': 'beş buçukla',
  ile: '',
  "%5'lik": 'yüzde beşlik',
  ABD: 'abede',
};

const T = {
  date: F(0.15),
  nasdaq: F(1.2),
  week: F(4.5),
  hours: F(5.6), // "23 saat"
  open: F(7.9), // "pazartesi sabah 5'te"
  close: F(10.35), // "cumartesi"
  gap: F(12.6),
  night: F(15.95),
  apple: F(17.0),
  no: F(18.86),
  clock: F(19.9),
  arc: F(24.0), // "akşam 17.30"
  options: F(26.5),
  funds: F(29.35),
  volume: F(31.9),
  spread: F(33.75),
  order: F(36.9),
  dip: F(40.8), // "%5'lik düşüş"
  recover: F(42.45),
  stop: F(44.45),
  boom: F(45.5), // "patlar"
  l1: F(46.5),
  l2: F(48.35),
  share: F(51.3),
  send: F(53.6), // "ona gönder"
};

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number}> = ({children, top = 170, size = 76}) => (
  <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontSize: size, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>{children}</div>
);

// ---------- A: Giriş ----------
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const d = usePop(T.date, 10);
  const n = usePop(T.nasdaq, 12);
  const hours = Math.round(interpolate(frame, [T.hours, T.hours + 18], [6.5, 23], {...clamp, easing: Easing.out(Easing.cubic)}));
  const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', transform: `scale(${d})`}}>
        <Tag color={C.gold} delay={T.date} big>6 ARALIK</Tag>
      </div>
      <div style={{position: 'absolute', top: 380, left: 0, right: 0, textAlign: 'center', opacity: n, transform: `scale(${0.7 + n * 0.3})`}}>
        <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -6, lineHeight: 1}}>NASDAQ</div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.muted, marginTop: 10}}>neredeyse hiç kapanmıyor</div>
      </div>
      <div style={{position: 'absolute', top: 760, left: 60, right: 60, display: 'flex', gap: 16}}>
        {days.map((dname, i) => {
          const p = usePop(T.week + i * 4, 12);
          return (
            <div key={dname} style={{flex: 1, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 60}px)`}}>
              <div style={{height: 230, borderRadius: 22, background: `linear-gradient(180deg, ${C.accent}, ${C.accent}88)`, boxShadow: `0 0 30px ${C.accent}55`}} />
              <div style={{fontSize: 38, fontWeight: 900, marginTop: 12}}>{dname}</div>
            </div>
          );
        })}
      </div>
      {frame >= T.hours && (
        <div style={{position: 'absolute', top: 1100, left: 0, right: 0, textAlign: 'center'}}>
          <span style={{fontSize: 150, fontWeight: 900, color: C.accent, letterSpacing: -5, textShadow: '0 6px 0 #000'}}>{hours}</span>
          <span style={{fontSize: 70, fontWeight: 900}}> saat / gün</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- B: Takvim (TR saati) ----------
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const segmentsFor = (i: number): [number, number][] => {
  if (i === 0) return [[5, 24]];
  if (i === 5) return [[0, 4]];
  return [[0, 4], [5, 24]];
};
const Schedule: React.FC = () => {
  const frame = useCurrentFrame() + SB;
  const W = 760;
  const x = (h: number) => (h / 24) * W;
  const blink = 0.5 + 0.5 * Math.sin(frame / 3);
  const gapOn = frame >= T.gap;
  return (
    <AbsoluteFill>
      <Title size={64}>
        Türkiye saatiyle <span style={{color: C.accent}}>ne zaman açık?</span>
      </Title>
      <div style={{position: 'absolute', top: 330, left: 230, width: W, display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 800, color: C.muted}}>
        {['00', '04', '08', '12', '16', '20', '24'].map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      {DAYS.map((d, i) => {
        const p = usePop(F(7.3) - SB + i * 4, 13);
        const fill = interpolate(frame, [F(7.5) + i * 6, F(7.5) + i * 6 + 14], [0, 1], clamp);
        return (
          <div key={d} style={{position: 'absolute', top: 390 + i * 140, left: 60, display: 'flex', alignItems: 'center', opacity: p}}>
            <div style={{width: 170, fontSize: 46, fontWeight: 900}}>{d}</div>
            <div style={{position: 'relative', width: W, height: 70, borderRadius: 14, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
              {segmentsFor(i).map(([a, b], k) => (
                <div key={k} style={{position: 'absolute', left: x(a), width: (x(b) - x(a)) * fill, top: 0, bottom: 0, background: C.accent}} />
              ))}
              {/* mola şeridi */}
              {i > 0 && (
                <div style={{position: 'absolute', left: x(4), width: x(1), top: 0, bottom: 0, background: gapOn ? `rgba(245,196,81,${0.5 + 0.5 * blink})` : 'transparent'}} />
              )}
            </div>
          </div>
        );
      })}
      {frame >= T.open && (
        <div style={{position: 'absolute', top: 390 + 78, left: 230 + x(5) - 10, zIndex: 3}}>
          <Tag color={C.accent} delay={T.open - SB}>Pzt 05:00 açılış</Tag>
        </div>
      )}
      {frame >= T.close && (
        <div style={{position: 'absolute', top: 390 + 5 * 140 + 84, left: 230}}>
          <Tag color={C.down} delay={T.close - SB} dark={false}>Cmt 04:00 kapanış</Tag>
        </div>
      )}
      {gapOn && (
        <div style={{position: 'absolute', top: 390 + 5 * 140 + 84, right: 60}}>
          <Tag color={C.gold} delay={T.gap - SB}>04-05 mola ⏸</Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- C: Gece 3 ----------
const Night: React.FC = () => {
  const frame = useCurrentFrame() + SC;
  const q = usePop(T.apple - SC, 11);
  const no = interpolate(frame, [T.no, T.no + 6], [2.2, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const noO = interpolate(frame, [T.no, T.no + 3], [0, 1], clamp);
  const shake = useShake(T.no - SC, 10, 18);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(77,163,255,0.18), rgba(0,0,0,0.6) 60%)'}} />
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontSize: 60}}>🌙</div>
        <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -4, color: C.blue, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>03:00</div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={440} mood="tired" blinkOffset={40} />
      </div>
      {/* telefon */}
      <div style={{position: 'absolute', top: 870, left: 640, width: 260, height: 420, borderRadius: 40, background: '#0b0f16', border: '6px solid #2a3140', boxShadow: '0 0 80px rgba(77,163,255,0.5)', transform: `scale(${q}) rotate(8deg)`, padding: 24}}>
        <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>AAPL</div>
        <div style={{fontSize: 46, fontWeight: 900}}>AL?</div>
        <svg width={200} height={150} style={{marginTop: 20}}>
          <polyline points="0,100 30,90 60,110 90,60 120,95 150,40 200,80" fill="none" stroke={C.accent} strokeWidth={6} />
        </svg>
      </div>
      {frame >= T.no && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(255,90,95,${0.2 * noO})`}}>
          <div style={{transform: `scale(${no}) rotate(-8deg)`, opacity: noO, fontSize: 130, fontWeight: 900, color: C.down, border: `12px solid ${C.down}`, borderRadius: 32, padding: '10px 44px', background: 'rgba(7,9,13,0.85)', marginBottom: 200}}>
            BENCE DEĞİL
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- D: Asıl seans (24 saatlik kadran) ----------
const R = 300;
const polar = (h: number, r: number) => {
  const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
  return [r * Math.cos(a), r * Math.sin(a)];
};
const arcPath = (h1: number, h2: number, r: number) => {
  const [x1, y1] = polar(h1, r);
  const [x2, y2] = polar(h2, r);
  const large = h2 - h1 > 12 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
};
const Session: React.FC = () => {
  const frame = useCurrentFrame() + SD;
  const c = usePop(T.clock - SD, 13);
  const arcP = interpolate(frame, [T.arc, T.arc + 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const glow = 0.6 + 0.4 * Math.sin(frame / 5);
  const o = usePop(T.options - SD, 12);
  const f = usePop(T.funds - SD, 12);
  const end = 17.5 + (24 - 17.5) * arcP;
  return (
    <AbsoluteFill>
      <Title size={68}>
        Asıl para <span style={{color: C.gold}}>ne zaman</span> dönüyor?
      </Title>
      <svg width={1080} height={760} style={{position: 'absolute', top: 330, left: 0}}>
        <g transform={`translate(540 380) scale(${c})`}>
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={60} />
          {/* gece dilimi soluk */}
          <path d={arcPath(0.02, 17.5, R)} fill="none" stroke="rgba(77,163,255,0.18)" strokeWidth={60} />
          {/* ABD seansı */}
          {arcP > 0 && <path d={arcPath(17.5, end, R)} fill="none" stroke={C.accent} strokeWidth={60} style={{filter: `drop-shadow(0 0 ${20 * glow}px ${C.accent})`}} />}
          {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
            const [x, y] = polar(h, R + 70);
            return (
              <text key={h} x={x} y={y + 12} fill={C.muted} fontSize={34} fontWeight={800} textAnchor="middle">
                {String(h).padStart(2, '0')}
              </text>
            );
          })}
          <text x={0} y={-20} fill="#fff" fontSize={64} fontWeight={900} textAnchor="middle" opacity={arcP}>
            17:30 – 00:00
          </text>
          <text x={0} y={40} fill={C.accent} fontSize={36} fontWeight={800} textAnchor="middle" opacity={arcP}>
            ABD normal seansı
          </text>
          <text x={0} y={100} fill={C.muted} fontSize={28} fontWeight={700} textAnchor="middle" opacity={arcP}>
            (TR saati)
          </text>
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1140, left: 60, right: 60, display: 'flex', justifyContent: 'space-around'}}>
        <div style={{transform: `scale(${o})`}}>
          <Tag color={C.accent} delay={T.options - SD}>✅ Hisse opsiyonları</Tag>
        </div>
        <div style={{transform: `scale(${f})`}}>
          <Tag color={C.accent} delay={T.funds - SD}>✅ Büyük fonlar</Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- E: Gece likiditesi ----------
// temsili saatlik hacim profili (TR saati): gündüz seansında yüksek
const VOL = Array.from({length: 24}, (_, h) => {
  if (h >= 17 && h <= 23) return h === 17 ? 0.95 : h === 23 ? 0.85 : 0.55 + 0.1 * Math.cos((h - 20) / 1.2);
  if (h >= 11 && h < 17) return 0.12 + (h - 11) * 0.025; // ABD seans öncesi
  if (h === 4) return 0;
  return 0.04 + 0.02 * ((h * 7) % 3);
});
const Liquidity: React.FC = () => {
  const frame = useCurrentFrame() + SE;
  const v = interpolate(frame, [T.volume, T.volume + 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const sp = usePop(T.spread - SE, 13);
  const widen = interpolate(frame, [T.spread + 20, T.spread + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const kick = interpolate(frame, [T.order, T.order + 6, T.order + 30], [0, 1, 0.85], clamp);
  const bid = 190 - 0.01 - 0.59 * widen;
  const ask = 190 + 0.01 + 0.59 * widen;
  return (
    <AbsoluteFill>
      <Title size={68}>
        Gece: <span style={{color: C.down}}>ince likidite</span>
      </Title>
      {/* hacim çubukları */}
      <div style={{position: 'absolute', top: 330, left: 60, right: 60, height: 300, display: 'flex', alignItems: 'flex-end', gap: 6}}>
        {VOL.map((val, h) => (
          <div key={h} style={{flex: 1, height: Math.max(4, 280 * val * v), borderRadius: '6px 6px 2px 2px', background: h >= 17 ? C.accent : 'rgba(77,163,255,0.55)'}} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 640, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800, color: C.muted}}>
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span style={{color: C.accent}}>17:30</span>
        <span>24</span>
      </div>
      <div style={{position: 'absolute', top: 680, left: 60, fontSize: 24, color: C.muted}}>İşlem hacmi, TR saati (temsili)</div>

      {/* alış / satış */}
      <div style={{position: 'absolute', top: 760, left: 60, right: 60, opacity: sp, transform: `translateY(${(1 - sp) * 40}px)`}}>
        <div style={{display: 'flex', gap: 20}}>
          <div style={{flex: 1, padding: '22px 10px', borderRadius: 24, background: 'rgba(61,220,132,0.15)', border: `3px solid ${C.accent}`, textAlign: 'center'}}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>ALIŞ</div>
            <div style={{fontSize: 70, fontWeight: 900, color: C.accent}}>{bid.toFixed(2).replace('.', ',')}</div>
          </div>
          <div style={{flex: 1, padding: '22px 10px', borderRadius: 24, background: 'rgba(255,90,95,0.15)', border: `3px solid ${C.down}`, textAlign: 'center'}}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>SATIŞ</div>
            <div style={{fontSize: 70, fontWeight: 900, color: C.down}}>{ask.toFixed(2).replace('.', ',')}</div>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 20, fontSize: 46, fontWeight: 900}}>
          fark: <span style={{color: widen > 0.5 ? C.down : C.accent}}>{(ask - bid).toFixed(2).replace('.', ',')} $</span>
          <span style={{fontSize: 30, color: C.muted, fontWeight: 700}}>{widen > 0.5 ? '  (gece)' : '  (gündüz)'}</span>
        </div>
      </div>

      <div style={{position: 'absolute', top: 1320, right: 70, fontSize: 22, color: C.muted}}>Örnek rakamlar</div>
      {/* küçük emir fiyatı oynatıyor */}
      {frame >= T.order && (
        <div style={{position: 'absolute', top: 1170, left: 60, right: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <Tag color={C.blue} delay={T.order - SE} dark={false}>küçük emir</Tag>
          <div style={{fontSize: 60, color: C.gold}}>➜</div>
          <div style={{fontSize: 64, fontWeight: 900, color: C.down, transform: `translateY(${kick * -20}px) scale(${1 + kick * 0.15})`}}>-%2,4 📉</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- F: Yanıltıcı gece fiyatı ----------
const GW = 940;
const GH = 560;
// temsili fiyat yolu: gece sert düşüş, açılışta toparlanma
const PATH = Array.from({length: 121}, (_, i) => {
  const t = i / 120;
  let v = 100 + Math.sin(i / 3) * 0.4;
  if (t > 0.3 && t < 0.55) v -= 5 * Math.sin(((t - 0.3) / 0.25) * Math.PI);
  if (t >= 0.8) v += 0.6 + Math.sin(i / 2) * 0.5;
  return v;
});
const gx = (i: number) => (i / 120) * GW;
const gy = (v: number) => ((103 - v) / 9) * GH;
const Misleading: React.FC = () => {
  const frame = useCurrentFrame() + SF;
  const draw = interpolate(frame, [SF + 5, T.dip], [0, 0.45], clamp) + interpolate(frame, [T.recover, T.recover + 25], [0, 0.55], clamp);
  const n = Math.max(1, Math.round(draw * 120));
  const pts = PATH.slice(0, n + 1).map((v, i) => `${gx(i).toFixed(1)},${gy(v).toFixed(1)}`).join(' ');
  const dipP = usePop(T.dip - SF, 10);
  const recP = usePop(T.recover + 20 - SF, 11);
  const stopP = usePop(T.stop - SF, 12);
  const boomP = usePop(T.boom - SF, 9);
  const shake = useShake(T.boom - SF, 12, 18);
  const stopY = gy(97);
  const minI = 51;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={64}>
        Gece gördüğün fiyat <span style={{color: C.gold}}>gerçek mi?</span>
      </Title>
      <svg width={GW} height={GH + 80} style={{position: 'absolute', top: 380, left: 70, overflow: 'visible'}}>
        {/* gece / gündüz arka planı */}
        <rect x={0} y={0} width={gx(96)} height={GH} fill="rgba(77,163,255,0.06)" />
        <rect x={gx(96)} y={0} width={GW - gx(96)} height={GH} fill="rgba(61,220,132,0.08)" />
        <text x={20} y={GH + 50} fill={C.muted} fontSize={30} fontWeight={800}>🌙 gece seansı</text>
        <text x={gx(96) + 10} y={GH + 50} fill={C.accent} fontSize={30} fontWeight={800}>17:30 açılış</text>
        <line x1={gx(96)} x2={gx(96)} y1={0} y2={GH} stroke={C.accent} strokeWidth={3} strokeDasharray="8 8" />
        {/* stop seviyesi */}
        <g opacity={stopP}>
          <line x1={0} x2={GW} y1={stopY} y2={stopY} stroke={C.down} strokeWidth={4} strokeDasharray="14 10" />
          <text x={GW} y={stopY - 14} fill={C.down} fontSize={30} fontWeight={900} textAnchor="end">stop emri</text>
        </g>
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        {frame >= T.dip && (
          <g transform={`translate(${gx(minI)} ${gy(PATH[minI]) + 30}) scale(${dipP})`}>
            <rect x={-90} y={0} width={180} height={64} rx={16} fill={C.down} />
            <text x={0} y={46} fill="#fff" fontSize={42} fontWeight={900} textAnchor="middle">-%5</text>
          </g>
        )}
        {frame >= T.boom && (
          <g transform={`translate(${gx(minI)} ${stopY}) scale(${boomP})`}>
            <text x={0} y={16} fontSize={70} textAnchor="middle">💥</text>
          </g>
        )}
      </svg>
      {frame >= T.recover + 20 && (
        <div style={{position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', transform: `scale(${recP})`}}>
          <Tag color={C.accent} delay={T.recover + 20 - SF}>açılışta toparlandı ↩</Tag>
        </div>
      )}
      {frame >= T.boom && (
        <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center'}}>
          <Tag color={C.down} delay={T.boom - SF} dark={false} big>STOP PATLADI</Tag>
        </div>
      )}
      <div style={{position: 'absolute', top: 1320, right: 70, fontSize: 22, color: C.muted}}>Temsili grafik</div>
    </AbsoluteFill>
  );
};

// ---------- G: Ders ----------
const Lesson: React.FC = () => {
  const a = usePop(T.l1 - SG, 12);
  const b = usePop(T.l2 - SG, 11);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 380}}>
      <div style={{textAlign: 'center', opacity: a, transform: `scale(${0.8 + a * 0.2})`}}>
        <div style={{fontSize: 120, fontWeight: 900, letterSpacing: -4, color: C.accent}}>23 saat açık</div>
        <div style={{fontSize: 90}}>✅</div>
      </div>
      <div style={{fontSize: 90, fontWeight: 900, color: C.muted, margin: '10px 0', opacity: b}}>≠</div>
      <div style={{textAlign: 'center', opacity: b, transform: `scale(${0.8 + b * 0.2})`}}>
        <div style={{fontSize: 100, fontWeight: 900, letterSpacing: -3, lineHeight: 1}}>
          23 saat <span style={{color: C.down}}>doğru fiyat</span>
        </div>
        <div style={{fontSize: 90}}>❌</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- H: Gönder ----------
const Share: React.FC = () => {
  const frame = useCurrentFrame() + SH;
  const p = usePop(T.share - SH, 12);
  const send = interpolate(frame, [T.send, T.send + 8], [1, 0.85], clamp) * interpolate(frame, [T.send + 8, T.send + 14], [1, 1.18], clamp);
  const fly = interpolate(frame, [T.send + 10, T.send + 34], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const bob = Math.sin(frame / 6) * 10;
  return (
    <AbsoluteFill>
      <Title size={70}>
        ABD hissesi alan <span style={{color: C.gold}}>bir arkadaşın</span> var mı?
      </Title>
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${p})`}}>
        <div style={{width: 520, height: 700, borderRadius: 60, background: '#0b0f16', border: '8px solid #2a3140', padding: 40, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          <div style={{fontSize: 34, fontWeight: 800, color: C.muted}}>Gönder</div>
          {['Ahmet 📈', 'Zeynep 💼', 'Can 🇺🇸'].map((nm, i) => (
            <div key={nm} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 34}}>
              <div style={{width: 80, height: 80, borderRadius: 99, background: [C.blue, C.accent, C.gold][i]}} />
              <div style={{fontSize: 40, fontWeight: 800}}>{nm}</div>
            </div>
          ))}
          <div style={{marginTop: 60, display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `scale(${send})`, background: C.blue, color: '#fff', fontSize: 50, fontWeight: 900, padding: '20px 70px', borderRadius: 30, boxShadow: `0 0 40px ${C.blue}88`}}>
              Gönder ✈️
            </div>
          </div>
        </div>
      </div>
      {fly > 0 && fly < 1 && (
        <div style={{position: 'absolute', left: 540 + fly * 500, top: 1050 - fly * 900, fontSize: 90, transform: `rotate(-30deg) scale(${1 - fly * 0.4})`}}>✈️</div>
      )}
      {/* sağ alttaki paylaş butonunu işaret eden ok */}
      <div style={{position: 'absolute', right: 150, top: 1230 + bob, fontSize: 90}}>👉</div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.date, 'pop', 0.5);
  add(T.nasdaq, 'whoosh', 0.5);
  for (let i = 0; i < 5; i++) add(T.week + i * 4, 'click', 0.35);
  add(T.hours, 'typing', 0.25, 18);
  add(T.hours + 18, 'pop', 0.45);
  // takvim
  add(SB, 'swoosh', 0.45);
  add(F(7.5), 'typing', 0.18, 40);
  add(T.open, 'pop', 0.45);
  add(T.close, 'pop', 0.45);
  add(T.gap, 'click2', 0.45);
  // gece
  add(SC, 'whoosh', 0.45);
  add(T.apple, 'click', 0.45);
  add(T.no - RISER_FRAMES, 'riser', 0.3, RISER_FRAMES + 2);
  add(T.no, 'pop', 0.7);
  // seans
  add(SD, 'swoosh', 0.45);
  add(T.clock, 'pop', 0.35);
  add(T.arc, 'swoosh', 0.4);
  add(T.options, 'notify', 0.3, 40);
  add(T.funds, 'notify', 0.3, 40);
  // likidite
  add(SE, 'whoosh', 0.45);
  add(T.volume, 'typing', 0.2, 20);
  add(T.spread, 'pop', 0.35);
  add(T.spread + 20, 'click', 0.4);
  add(T.order, 'click2', 0.45);
  add(T.order + 4, 'whoosh', 0.35);
  // yanıltıcı fiyat
  add(SF, 'swoosh', 0.45);
  add(T.dip, 'pop', 0.5);
  add(T.recover + 20, 'swoosh', 0.4);
  add(T.stop, 'click', 0.45);
  add(T.boom - RISER_FRAMES, 'riser', 0.3, RISER_FRAMES + 2);
  add(T.boom, 'pop', 0.7);
  // ders
  add(SG, 'whoosh', 0.45);
  add(T.l1, 'pop', 0.45);
  add(T.l2, 'pop', 0.55);
  // gönder
  add(SH, 'swoosh', 0.45);
  add(T.send, 'click', 0.5);
  add(T.send + 10, 'whoosh', 0.45);
  add(T.send + 14, 'notify', 0.4, 50);
  return L;
})();

export const Nasdaq23: React.FC = () => (
  <Background>
    <Audio src={staticFile('nasdaq-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={SA} durationInFrames={SB - SA}>
      <Zoom dur={SB - SA}><Intro /></Zoom>
    </Sequence>
    <Sequence from={SB} durationInFrames={SC - SB}>
      <Zoom dur={SC - SB} from={1.02} to={1}><Schedule /></Zoom>
    </Sequence>
    <Sequence from={SC} durationInFrames={SD - SC}>
      <Zoom dur={SD - SC}><Night /></Zoom>
    </Sequence>
    <Sequence from={SD} durationInFrames={SE - SD}>
      <Zoom dur={SE - SD} from={1.02} to={1}><Session /></Zoom>
    </Sequence>
    <Sequence from={SE} durationInFrames={SF - SE}>
      <Zoom dur={SF - SE}><Liquidity /></Zoom>
    </Sequence>
    <Sequence from={SF} durationInFrames={SG - SF}>
      <Zoom dur={SG - SF} from={1.02} to={1}><Misleading /></Zoom>
    </Sequence>
    <Sequence from={SG} durationInFrames={SH - SG}>
      <Zoom dur={SH - SG}><Lesson /></Zoom>
    </Sequence>
    <Sequence from={SH} durationInFrames={NASDAQ_FRAMES - SH}>
      <Zoom dur={NASDAQ_FRAMES - SH}><Share /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={NASDAQ_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
