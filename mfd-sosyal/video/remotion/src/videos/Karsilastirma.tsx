import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: 2020'de 100 bin TL'yi nereye koysaydın?
  2 Ocak 2020 -> 1 Aralık 2026, TL bazında, vergi/komisyon hariç.
  Dolar 5,95 -> 50,84 | Gram altın ~290 -> ~5.955 | BIST100 ~1.141 -> ~11.000 | BTC ~7.000$ -> ~60.500$
  Enflasyon: Ocak 2020 - Eylül 2026 kümülatif TÜFE ~%880 (+ Ekim-Kasım) -> ~1 milyon TL eşik.
  Ses: public/karsilastirma-ses.mp3. Zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const ITEMS = [
  {key: 'tl', icon: '🛏️', label: 'Yastık altı', value: 100000, at: F(9.5), tring: 'tring1'},
  {key: 'usd', icon: '💵', label: 'Dolar', value: 854000, at: F(11.66), tring: 'tring2'},
  {key: 'bist', icon: '📈', label: 'Borsa', value: 964000, at: F(14.43), tring: 'tring3'},
  {key: 'gold', icon: '🪙', label: 'Altın', value: 2050000, at: F(16.96), tring: 'tring4'},
  {key: 'btc', icon: '₿', label: 'Bitcoin', value: 7380000, at: F(19.09), tring: 'tring5'},
];
const LABEL_AT: Record<string, number> = {tl: F(7.85), usd: F(10.7), bist: F(13.35), gold: F(15.98), btc: F(18.08)};
const THRESHOLD = 1000000;

const S1 = 0; // kanca
const S2 = F(5.05); // 100 bin TL
const S3 = F(7.7); // grafik
const S4 = F(31.6); // bitcoin düşüşü
const S5 = F(34.95); // soru
export const KARSI_FRAMES = F(40.1);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(4.76), text: '6 yıl önce 100 bin lirayı dolara çevirdiyseniz, bugün kaybetmiş durumdasınız.'},
  {from: F(5.18), to: F(7.44), text: '2020 başında 100 bin liranız olsun.'},
  {from: F(7.8), to: F(9.3), text: 'Yastık altında tutsaydınız,'},
  {from: F(9.47), to: F(10.3), text: 'yine 100 bin lira.'},
  {from: F(10.68), to: F(13.03), text: 'Dolar alsaydınız, 854 bin.'},
  {from: F(13.31), to: F(15.62), text: 'Borsaya koysaydınız, 960 bin.'},
  {from: F(15.95), to: F(17.73), text: 'Altın alsaydınız, 2 milyon.'},
  {from: F(18.04), to: F(20.6), text: 'Bitcoin alsaydınız, 7,4 milyon.'},
  {from: F(20.92), to: F(22.09), text: 'Ama asıl çizgi şu:'},
  {from: F(22.45), to: F(26.02), text: 'Aynı alım gücü için bugün yaklaşık 1 milyon liranız olmalıydı.'},
  {from: F(26.35), to: F(29.72), text: 'Yani dolar da borsa da enflasyonun gerisinde kaldı.'},
  {from: F(30.01), to: F(31.41), text: 'Altın ve bitcoin geçti.'},
  {from: F(31.72), to: F(34.76), text: "Ama bitcoin yolda %75'ten fazla düştü."},
  {from: F(35.07), to: F(36.62), text: 'O düşüşe kaç kişi dayanırdı?'},
  {from: F(36.88), to: F(40.1), text: "Siz 2020'de paranızı nereye koymuştunuz?"},
];
const SPOKEN: Record<string, string> = {
  '6': 'altı',
  '100': 'yüz',
  '2020': 'iki bin yirmi',
  "2020'de": 'iki bin yirmide',
  '854': 'sekiz yüz elli dört',
  '960': 'dokuz yüz altmış',
  '2': 'iki',
  '7,4': 'yedi milyon dört yüz',
  '1': 'bir',
  "%75'ten": 'yüzde yetmiş beşten',
};

const T = {
  dollar: F(0.3),
  loss: F(3.39), // "kaybetmiş"
  money: F(5.25),
  title: F(7.85),
  line: F(21.6), // "çizgi"
  lineLabel: F(24.4), // "bir milyon"
  usdFail: F(26.7),
  bistFail: F(27.3),
  goldOk: F(30.05),
  btcOk: F(30.55),
  btcPanel: F(31.8),
  btcDrop: F(33.0), // "yüzde yetmiş beşten"
  endure: F(35.1),
  ask: F(36.9),
};

const fmtTL = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(v >= 2e6 && v < 3e6 ? 2 : 1).replace('.', ',')} milyon ₺` : `${Math.round(v / 1000).toLocaleString('tr-TR')} bin ₺`);

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number; delay?: number}> = ({children, top = 150, size = 70, delay = 0}) => {
  const p = usePop(delay, 14);
  return (
    <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontSize: size, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
      {children}
    </div>
  );
};

// ---------- 1: Kanca ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const d = usePop(T.dollar, 12);
  const st = interpolate(frame, [T.loss, T.loss + 6], [2.6, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const stO = interpolate(frame, [T.loss, T.loss + 3], [0, 1], clamp);
  const shake = useShake(T.loss, 14, 26);
  const flash = interpolate(frame, [T.loss, T.loss + 3, T.loss + 14], [0, 0.55, 0.1], clamp);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={72} delay={2}>
        <span style={{color: C.gold}}>2020</span>'de dolar aldıysan
      </Title>
      <div style={{position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, transform: `scale(${d})`}}>
        <div style={{fontSize: 120, fontWeight: 900}}>100.000 ₺</div>
      </div>
      <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center', fontSize: 90, opacity: d}}>⬇️</div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', transform: `scale(${d})`}}>
        <span style={{fontSize: 260}}>💵</span>
        <div style={{fontSize: 80, fontWeight: 900, color: C.accent}}>16.807 $</div>
      </div>
      {frame >= T.loss && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(255,90,95,${flash})`}}>
          <div style={{transform: `scale(${st}) rotate(-9deg)`, opacity: stO, fontSize: 124, fontWeight: 900, color: C.down, border: `12px solid ${C.down}`, borderRadius: 36, padding: '6px 50px', background: 'rgba(7,9,13,0.88)', marginBottom: 200}}>
            KAYBETTİN?
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2: 100 bin TL ----------
const Start: React.FC = () => {
  const p = usePop(T.money - S2, 12);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 300}}>
      <div style={{transform: `scale(${p})`, textAlign: 'center'}}>
        <Tag color={C.gold} delay={T.money - S2}>📅 2 Ocak 2020</Tag>
        <div style={{marginTop: 40, padding: '50px 70px', borderRadius: 40, background: C.bg2, border: `4px solid ${C.accent}`, boxShadow: `0 0 80px ${C.accent}44`}}>
          <div style={{fontSize: 46, fontWeight: 800, color: C.muted}}>cebinde</div>
          <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -6}}>100.000 ₺</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: Sıralama grafiği ----------
const X0 = 330; // çubuk başlangıcı
const BW = 600; // 2,2 milyon = BW
const AXIS = 2200000;
const xOf = (v: number) => X0 + (Math.min(v, AXIS) / AXIS) * BW;
const ROW_TOP = 470;
const ROW_H = 160;

const Ranking: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const lineP = interpolate(frame, [T.line, T.line + 16], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const lineLabel = usePop(T.lineLabel - S3, 11);
  const phase2 = frame >= T.line;
  return (
    <AbsoluteFill>
      <Title size={60} delay={2}>
        {phase2 ? (
          <>
            Asıl çizgi: <span style={{color: C.gold}}>enflasyon</span>
          </>
        ) : (
          <>
            100.000 ₺ <span style={{color: C.muted}}>→</span> <span style={{color: C.accent}}>bugün</span>
          </>
        )}
      </Title>
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.muted}}>2 Ocak 2020 → 1 Aralık 2026</div>

      {ITEMS.map((it, i) => {
        const lab = usePop(LABEL_AT[it.key] - S3, 13);
        const g = interpolate(frame, [it.at, it.at + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const v = it.value * g;
        const top = ROW_TOP + i * ROW_H;
        const broken = it.value > AXIS;
        const fail = (it.key === 'usd' && frame >= T.usdFail) || (it.key === 'bist' && frame >= T.bistFail) || (it.key === 'tl' && frame >= T.usdFail);
        const ok = (it.key === 'gold' && frame >= T.goldOk) || (it.key === 'btc' && frame >= T.btcOk);
        const color = fail ? C.down : ok ? C.accent : it.key === 'tl' ? C.muted : C.blue;
        const markAt = it.key === 'usd' ? T.usdFail : it.key === 'bist' ? T.bistFail : it.key === 'gold' ? T.goldOk : it.key === 'btc' ? T.btcOk : T.usdFail;
        const mark = usePop(markAt - S3, 9);
        const end = xOf(v);
        return (
          <div key={it.key} style={{opacity: lab}}>
            <div style={{position: 'absolute', top: top + 14, left: 50, width: 270, display: 'flex', alignItems: 'center', gap: 14, transform: `translateX(${(1 - lab) * -80}px)`}}>
              <div style={{fontSize: it.key === 'btc' ? 60 : 56, width: 70, textAlign: 'center', color: '#f7931a', fontWeight: 900}}>{it.icon}</div>
              <div style={{fontSize: 40, fontWeight: 900}}>{it.label}</div>
            </div>
            {/* çubuk */}
            <div
              style={{
                position: 'absolute',
                top: top + 10,
                left: X0,
                width: Math.max(4, end - X0),
                height: 76,
                borderRadius: '8px 18px 18px 8px',
                background: color,
                boxShadow: g > 0 ? `0 0 30px ${color}66` : 'none',
                transition: 'none',
              }}
            />
            {/* kırık çubuk işareti (bitcoin ölçeği aşıyor) */}
            {broken && v > AXIS && (
              <svg width={60} height={100} style={{position: 'absolute', top: top, left: X0 + BW - 80}}>
                <polyline points="10,0 30,30 10,55 30,100" stroke={C.bg} strokeWidth={14} fill="none" />
              </svg>
            )}
            {/* değer */}
            {g > 0 && (
              <div style={{position: 'absolute', top: top + 96, left: X0, fontSize: 38, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 #000'}}>
                {fmtTL(v)} {broken && v > AXIS ? '➜' : ''}
              </div>
            )}
            {(fail || ok) && it.key !== 'tl' && (
              <div style={{position: 'absolute', top: top + 2, left: 950, fontSize: 70, fontWeight: 900, color: fail ? C.down : C.accent, transform: `scale(${mark})`}}>{fail ? '✕' : '✓'}</div>
            )}
          </div>
        );
      })}

      {/* enflasyon eşiği */}
      {phase2 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: xOf(THRESHOLD) - 3,
              top: ROW_TOP - 40,
              width: 6,
              height: (ROW_H * 5 + 20) * lineP,
              background: `repeating-linear-gradient(180deg, ${C.gold} 0 22px, transparent 22px 34px)`,
              boxShadow: `0 0 20px ${C.gold}`,
            }}
          />
          <div style={{position: 'absolute', top: ROW_TOP - 110, left: xOf(THRESHOLD) - 170, width: 340, textAlign: 'center', transform: `scale(${lineLabel})`}}>
            <Tag color={C.gold} delay={T.lineLabel - S3}>Enflasyon ≈ 1 milyon ₺</Tag>
          </div>
        </>
      )}
      <div style={{position: 'absolute', top: 1335, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>
        TL bazında, vergi ve komisyon hariç, yaklaşık değerler. Enflasyon: TÜFE ~%880.
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: Bitcoin düşüşü ----------
// yaklaşık yol: 2020 başı 7k, Kas 2021 69k, Kas 2022 15,5k, Eki 2025 126k, Ara 2026 60,5k
const BTC_PTS: [number, number][] = [
  [2020.0, 7],
  [2020.9, 19],
  [2021.3, 63],
  [2021.55, 30],
  [2021.85, 69],
  [2022.45, 20],
  [2022.87, 15.5],
  [2023.6, 29],
  [2024.2, 70],
  [2024.9, 98],
  [2025.75, 126],
  [2026.4, 82],
  [2026.92, 60.5],
];
const BtcDrop: React.FC = () => {
  const frame = useCurrentFrame() + S4;
  const draw = interpolate(frame, [T.btcPanel, T.btcPanel + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const dropP = usePop(T.btcDrop - S4, 9);
  const shake = useShake(T.btcDrop - S4, 12, 18);
  const W = 920;
  const H = 640;
  const x = (yr: number) => ((yr - 2020) / 7) * W;
  const y = (k: number) => H - (k / 135) * H;
  const n = Math.max(2, Math.round(draw * BTC_PTS.length));
  const pts = BTC_PTS.slice(0, n).map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={66} delay={3}>
        Ama <span style={{color: '#f7931a'}}>bitcoin</span> yolda...
      </Title>
      <svg width={W} height={H + 60} style={{position: 'absolute', top: 360, left: 80, overflow: 'visible'}}>
        {[2020, 2022, 2024, 2026].map((yr) => (
          <text key={yr} x={x(yr)} y={H + 46} fill={C.muted} fontSize={28} fontWeight={800} textAnchor="middle">{yr}</text>
        ))}
        <line x1={0} x2={W} y1={H} y2={H} stroke={C.grid} strokeWidth={3} />
        <polyline points={pts} fill="none" stroke="#f7931a" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 12px #f7931a)'}} />
        {frame >= T.btcDrop && (
          <g opacity={dropP}>
            <line x1={x(2021.85)} y1={y(69)} x2={x(2022.87)} y2={y(15.5)} stroke={C.down} strokeWidth={6} strokeDasharray="14 10" />
            <circle cx={x(2021.85)} cy={y(69)} r={12} fill={C.down} />
            <circle cx={x(2022.87)} cy={y(15.5)} r={12} fill={C.down} />
            <g transform={`translate(${x(2020.25)} ${y(118)}) scale(${dropP})`}>
              <rect x={0} y={0} width={250} height={100} rx={22} fill={C.down} />
              <text x={125} y={70} fill="#fff" fontSize={60} fontWeight={900} textAnchor="middle">-%77</text>
            </g>
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted}}>69 bin $ → 15,5 bin $ (Kasım 2021 – Kasım 2022)</div>
      <div style={{position: 'absolute', top: 1335, right: 80, fontSize: 20, color: C.muted}}>Yaklaşık değerler, dolar bazında</div>
    </AbsoluteFill>
  );
};

// ---------- 5: Soru ----------
const Ask: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const m = usePop(T.endure - S5, 12);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m})`}}>
        <Character who="mehmet" size={380} mood={frame < T.ask ? 'shock' : 'happy'} blinkOffset={40} />
      </div>
      <div style={{position: 'absolute', top: 160, left: 700, fontSize: 90, background: '#fff', borderRadius: 60, padding: '4px 22px', transform: `scale(${m})`}}>😰</div>
      <Title top={660} size={66} delay={T.ask - S5}>
        Siz paranızı <span style={{color: C.gold}}>nereye</span> koymuştunuz?
      </Title>
      <div style={{position: 'absolute', top: 900, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20}}>
        {ITEMS.map((it, i) => {
          const p = usePop(T.ask - S5 + 10 + i * 4, 11);
          return (
            <div key={it.key} style={{transform: `scale(${p})`, padding: '18px 30px', borderRadius: 26, background: C.bg2, border: '3px solid rgba(255,255,255,0.15)', fontSize: 40, fontWeight: 900}}>
              {it.icon} {it.label}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1210, left: 0, right: 0, textAlign: 'center'}}>
        <Tag color={C.gold} delay={T.ask - S5 + 34} big>Yoruma yaz 👇</Tag>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.dollar, 'swoosh', 0.5);
  add(T.loss - RISER_FRAMES, 'riser', 0.35, RISER_FRAMES + 2);
  add(T.loss - 10, 'shock', 0.8, 70);
  add(S2, 'whoosh', 0.45);
  add(T.money, 'pop', 0.45);
  add(S3, 'swoosh', 0.45);
  for (const it of ITEMS) {
    add(LABEL_AT[it.key], 'click', 0.35);
    add(it.at, it.tring, 0.6, 30);
  }
  add(T.line, 'swoosh', 0.45);
  add(T.lineLabel, 'pop', 0.5);
  add(T.usdFail, 'click2', 0.55);
  add(T.bistFail, 'click2', 0.55);
  add(T.goldOk, 'tring4', 0.45, 30);
  add(T.btcOk, 'tring5', 0.45, 30);
  add(S4, 'whoosh', 0.45);
  add(T.btcPanel, 'typing', 0.18, 40);
  add(T.btcDrop - 10, 'shock', 0.6, 70);
  add(S5, 'whoosh', 0.45);
  add(T.endure, 'pop', 0.4);
  for (let i = 0; i < ITEMS.length; i++) add(T.ask + 10 + i * 4, 'click', 0.3);
  add(T.ask + 34, 'notify', 0.4, 40);
  return L;
})();

export const Karsilastirma: React.FC = () => (
  <Background>
    <Audio src={staticFile('karsilastirma-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1} from={1} to={1.03}><Hook /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2}><Start /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3} from={1} to={1.02}><Ranking /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4}><BtcDrop /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={KARSI_FRAMES - S5}>
      <Zoom dur={KARSI_FRAMES - S5}><Ask /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={KARSI_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
