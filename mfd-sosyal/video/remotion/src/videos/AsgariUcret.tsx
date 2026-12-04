import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: Asgari ücret 2020 -> 2026, TL / dolar / altın bazında
  Net asgari ücret: 2020 2.324,70 TL, 2026 28.075,50 TL
  USD/TRY: 2 Ocak 2020 5,95 | 4 Aralık 2026 ~51,00
  Gram altın: 2 Ocak 2020 ~290 TL | 4 Aralık 2026 ~5.975 TL
  Ons altın: ~1.520 $ -> ~3.640 $ (x2,4)
  TÜFE Ocak 2020 - Kasım 2026: ~x10,1 | asgari ücret x12,1 -> reel ~%20 artış
  Ses: public/asgari-ses.mp3, zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const W20 = 2324.7;
const W26 = 28075.5;
const USD20 = W20 / 5.95; // ~391
const USD26 = W26 / 51.0; // ~550
const G20 = W20 / 290.5; // ~8,0
const G26 = W26 / 5975; // ~4,7

const S1 = 0; // kanca
const S2 = F(7.2); // karşılaştırma grafiği
const S3 = F(26.75); // hem zengin hem fakir
const S4 = F(31.5); // altın 2,5 kat
const S5 = F(38.35); // enflasyon
const S6 = F(42.8); // soru
export const ASGARI_FRAMES = F(49.7);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(3.55), text: "Asgari ücret 2020'den bu yana 12 katına çıktı."},
  {from: F(3.94), to: F(5.55), text: 'Ama altınla ölçersen,'},
  {from: F(5.74), to: F(6.91), text: 'neredeyse yarıya indi.'},
  {from: F(7.33), to: F(11.12), text: "2020'de net asgari ücret 2.325 liraydı."},
  {from: F(11.46), to: F(11.84), text: 'Bugün'},
  {from: F(12.0), to: F(13.6), text: '28.075 lira.'},
  {from: F(14.02), to: F(14.81), text: 'Dolarla bakalım.'},
  {from: F(15.11), to: F(17.69), text: "2020'de 391 dolar ediyordu."},
  {from: F(17.94), to: F(18.34), text: 'Bugün'},
  {from: F(18.5), to: F(19.44), text: '550 dolar.'},
  {from: F(19.7), to: F(20.83), text: '%40 artış.'},
  {from: F(21.18), to: F(22.05), text: 'Altınla bakalım.'},
  {from: F(22.38), to: F(24.58), text: "2020'de 8 gram altın alıyordu."},
  {from: F(24.82), to: F(25.2), text: 'Bugün'},
  {from: F(25.36), to: F(26.47), text: '5 gram bile almıyor.'},
  {from: F(26.84), to: F(29.95), text: 'Aynı maaş, neyle ölçtüğüne göre hem zenginleşmiş'},
  {from: F(30.11), to: F(31.38), text: 'hem fakirleşmiş görünüyor.'},
  {from: F(31.69), to: F(34.89), text: 'Çünkü altın bu sürede dünyada da 2,5 katına çıktı.'},
  {from: F(35.23), to: F(36.85), text: "Kaybın bir kısmı TL'den değil,"},
  {from: F(37.07), to: F(38.19), text: 'altının kendisinden.'},
  {from: F(38.53), to: F(42.62), text: 'Resmi enflasyona göre ise asgari ücret yaklaşık %20 önde.'},
  {from: F(42.94), to: F(45.08), text: 'Peki sen bunu cebinde hissediyor musun?'},
  {from: F(45.37), to: F(48.05), text: '2027 zammı sence yüzde kaç olmalı?'},
  {from: F(48.36), to: F(49.7), text: 'Yorumlara yaz.'},
];
const SPOKEN: Record<string, string> = {
  "2020'den": 'iki bin yirmiden',
  "2020'de": 'iki bin yirmide',
  '12': 'on iki',
  '2.325': 'iki bin üç yüz yirmi beş',
  '28.075': 'yirmi sekiz bin yetmiş beş',
  '391': 'üç yüz doksan bir',
  '550': 'beş yüz elli',
  '%40': 'yüzde kırk',
  '8': 'sekiz',
  '5': 'beş',
  '2,5': 'iki buçuk',
  "TL'den": 'teleden',
  '%20': 'yüzde yirmi',
  '2027': 'iki bin yirmi yedi',
};

const T = {
  x12: F(2.4), // "on iki katına"
  gold: F(4.1),
  half: F(6.15), // "yarıya"
  tl20: F(9.24),
  tl26: F(12.0),
  usdLabel: F(14.02),
  usd20: F(15.9),
  usd26: F(18.5),
  usdPct: F(19.7),
  gLabel: F(21.18),
  g20: F(23.14),
  g26: F(25.36),
  rich: F(28.86),
  poor: F(30.11),
  oz: F(31.8),
  oz25: F(33.54),
  notTL: F(35.25),
  goldItself: F(37.07),
  cpi: F(38.6),
  cpi20: F(41.5),
  feel: F(42.95),
  poll: F(45.4),
  write: F(48.36),
};

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number; delay?: number}> = ({children, top = 150, size = 68, delay = 0}) => {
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
  const x = usePop(T.x12, 9);
  const count = Math.round(interpolate(frame, [8, T.x12 + 10], [1, 12], {...clamp, easing: Easing.out(Easing.cubic)}));
  const g = usePop(T.gold, 12);
  const shrink = interpolate(frame, [T.half, T.half + 14], [1, 0.58], {...clamp, easing: Easing.in(Easing.quad)});
  const shake = useShake(T.half, 14, 24);
  const flash = interpolate(frame, [T.half, T.half + 3, T.half + 14], [0, 0.45, 0.06], clamp);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={70} delay={2}>
        Asgari ücret <span style={{color: C.gold}}>2020 → 2026</span>
      </Title>
      <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.7 + x * 0.3})`}}>
        <div style={{fontSize: 260, fontWeight: 900, letterSpacing: -10, color: C.accent, textShadow: `0 0 60px ${C.accent}55`}}>{count}×</div>
        <div style={{fontSize: 50, fontWeight: 800, color: C.muted, marginTop: -20}}>TL olarak</div>
      </div>
      {frame >= T.gold && (
        <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', transform: `scale(${g})`}}>
          <div style={{fontSize: 46, fontWeight: 800, color: C.muted}}>altınla ölçersen</div>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: 280, marginTop: 20}}>
            <div
              style={{
                width: 360 * shrink,
                height: 220 * shrink,
                borderRadius: 18,
                background: `linear-gradient(135deg, #fff3b0, ${C.gold} 45%, #b8862b)`,
                boxShadow: frame >= T.half ? `0 0 60px ${C.down}` : `0 0 60px ${C.gold}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 80 * shrink,
                fontWeight: 900,
                color: '#6b4a12',
              }}
            >
              Au
            </div>
          </div>
          {frame >= T.half && (
            <div style={{marginTop: 30}}>
              <Tag color={C.down} delay={T.half} dark={false} big>
                ⬇ Neredeyse yarıya indi
              </Tag>
            </div>
          )}
        </div>
      )}
      <AbsoluteFill style={{background: `rgba(255,90,95,${flash})`}} />
    </AbsoluteFill>
  );
};

// ---------- 2: Karşılaştırma grafiği ----------
type Row = {
  key: string;
  icon: string;
  label: string;
  v20: number;
  v26: number;
  fmt: (v: number) => string;
  labelAt: number;
  at20: number;
  at26: number;
  badgeAt: number;
  badge: string;
  good: boolean;
  final?: [string, string];
};
const ROWS: Row[] = [
  {key: 'tl', icon: '₺', label: 'TL', v20: W20, v26: W26, fmt: (v) => `${v.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ₺`, labelAt: F(7.35), at20: T.tl20, at26: T.tl26, badgeAt: T.tl26 + 16, badge: '12×', good: true},
  {key: 'usd', icon: '💵', label: 'Dolar', v20: USD20, v26: USD26, fmt: (v) => `${Math.round(v)} $`, labelAt: T.usdLabel, at20: T.usd20, at26: T.usd26, badgeAt: T.usdPct, badge: '+%41', good: true, final: ['391 $', '550 $']},
  {key: 'gold', icon: '🪙', label: 'Gram altın', v20: G20, v26: G26, fmt: (v) => `${v.toFixed(1).replace('.', ',')} gr`, labelAt: T.gLabel, at20: T.g20, at26: T.g26, badgeAt: T.g26 + 10, badge: '-%41', good: false},
];
const BAR_W = 600;

const Compare: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  return (
    <AbsoluteFill>
      <Title size={60} delay={2}>
        Net asgari ücret <span style={{color: C.muted}}>2020</span> vs <span style={{color: C.gold}}>2026</span>
      </Title>
      <div style={{position: 'absolute', top: 290, left: 50, right: 50, display: 'flex', flexDirection: 'column', gap: 34}}>
        {ROWS.map((r) => {
          const lab = usePop(r.labelAt - S2, 13);
          const g20 = interpolate(frame, [r.at20, r.at20 + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const g26 = interpolate(frame, [r.at26, r.at26 + 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const max = Math.max(r.v20, r.v26);
          const badge = usePop(r.badgeAt - S2, 9);
          const c26 = r.good ? C.accent : C.down;
          return (
            <div key={r.key} style={{opacity: lab, transform: `translateX(${(1 - lab) * -80}px)`, padding: '26px 30px', borderRadius: 30, background: C.bg2, border: '2px solid rgba(255,255,255,0.08)', position: 'relative'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
                <div style={{fontSize: 50, fontWeight: 900, color: r.key === 'tl' ? C.gold : '#fff', width: 60, textAlign: 'center'}}>{r.icon}</div>
                <div style={{fontSize: 46, fontWeight: 900}}>{r.label}</div>
              </div>
              {[
                {y: '2020', v: r.v20, g: g20, c: 'rgba(255,255,255,0.35)'},
                {y: '2026', v: r.v26, g: g26, c: c26},
              ].map((b) => (
                <div key={b.y} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 10}}>
                  <div style={{width: 90, fontSize: 30, fontWeight: 800, color: C.muted}}>{b.y}</div>
                  <div style={{width: Math.max(6, (b.v / max) * BAR_W * b.g), height: 54, borderRadius: '6px 16px 16px 6px', background: b.c, boxShadow: b.g > 0 && b.y === '2026' ? `0 0 26px ${b.c}77` : 'none'}} />
                  {b.g > 0 && <div style={{fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap'}}>{b.g >= 1 && r.final ? r.final[b.y === '2020' ? 0 : 1] : r.fmt(b.v * (b.y === '2026' && !r.good ? 1 : b.g))}</div>}
                </div>
              ))}
              {frame >= r.badgeAt && (
                <div style={{position: 'absolute', top: 24, right: 30, transform: `scale(${badge}) rotate(-6deg)`}}>
                  <Tag color={r.good ? C.accent : C.down} delay={r.badgeAt - S2} dark={r.good}>
                    {r.badge}
                  </Tag>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1330, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>
        Net asgari ücret. Kur ve altın: 2 Ocak 2020 ve 4 Aralık 2026, yaklaşık değerler.
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: Hem zengin hem fakir ----------
const Both: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const a = usePop(T.rich - S3, 11);
  const b = usePop(T.poor - S3, 11);
  return (
    <AbsoluteFill>
      <Title size={66} delay={2}>
        Aynı maaş, <span style={{color: C.gold}}>iki farklı hikâye</span>
      </Title>
      <div style={{position: 'absolute', top: 330, left: 50, right: 50, display: 'flex', gap: 30}}>
        <div style={{flex: 1, padding: '40px 20px', borderRadius: 34, background: 'rgba(61,220,132,0.12)', border: `4px solid ${C.accent}`, textAlign: 'center', transform: `scale(${a})`}}>
          <div style={{fontSize: 120, color: C.accent, fontWeight: 900, lineHeight: 1}}>↑</div>
          <div style={{fontSize: 50, fontWeight: 900, color: C.accent}}>Zenginleşmiş</div>
          <div style={{fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 8}}>💵 dolar bazında</div>
        </div>
        <div style={{flex: 1, padding: '40px 20px', borderRadius: 34, background: 'rgba(255,90,95,0.12)', border: `4px solid ${C.down}`, textAlign: 'center', transform: `scale(${b})`}}>
          <div style={{fontSize: 120, color: C.down, fontWeight: 900, lineHeight: 1}}>↓</div>
          <div style={{fontSize: 50, fontWeight: 900, color: C.down}}>Fakirleşmiş</div>
          <div style={{fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 8}}>🪙 altın bazında</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={380} mood={frame >= T.poor ? 'shock' : 'happy'} blinkOffset={40} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: Altın 2,5 kat ----------
const GoldWorld: React.FC = () => {
  const frame = useCurrentFrame() + S4;
  const g = interpolate(frame, [T.oz, T.oz25 + 10], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const oz = 1520 + (3640 - 1520) * g;
  const m = usePop(T.oz25 - S4, 9);
  const c1 = usePop(T.notTL - S4, 12);
  const c2 = usePop(T.goldItself - S4, 10);
  return (
    <AbsoluteFill>
      <Title size={64} delay={2}>
        Altın <span style={{color: C.gold}}>dünyada da</span> uçtu
      </Title>
      <div style={{position: 'absolute', top: 320, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>Ons altın (dolar)</div>
        <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -5, color: C.gold, fontVariantNumeric: 'tabular-nums'}}>{Math.round(oz).toLocaleString('tr-TR')} $</div>
        <div style={{fontSize: 34, fontWeight: 700, color: C.muted}}>2020: ~1.520 $ → bugün: ~3.640 $</div>
        {frame >= T.oz25 && (
          <div style={{marginTop: 26, transform: `scale(${m})`}}>
            <Tag color={C.gold} delay={T.oz25 - S4} big>2,4×</Tag>
          </div>
        )}
      </div>
      <div style={{position: 'absolute', top: 950, left: 60, right: 60, display: 'flex', gap: 24}}>
        <div style={{flex: 1, padding: '28px 16px', borderRadius: 28, background: C.bg2, border: '3px solid rgba(255,255,255,0.15)', textAlign: 'center', opacity: c1, transform: `scale(${0.8 + c1 * 0.2})`}}>
          <div style={{fontSize: 34, fontWeight: 800, color: C.muted}}>Kaybın kaynağı</div>
          <div style={{fontSize: 52, fontWeight: 900, marginTop: 6}}>Sadece TL değil</div>
        </div>
        <div style={{flex: 1, padding: '28px 16px', borderRadius: 28, background: 'rgba(245,196,81,0.12)', border: `3px solid ${C.gold}`, textAlign: 'center', opacity: c2, transform: `scale(${0.8 + c2 * 0.2})`, boxShadow: `0 0 40px ${C.gold}44`}}>
          <div style={{fontSize: 34, fontWeight: 800, color: C.muted}}>Aynı zamanda</div>
          <div style={{fontSize: 52, fontWeight: 900, color: C.gold, marginTop: 6}}>Altının kendisi</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: Enflasyon ----------
const Inflation: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const g1 = interpolate(frame, [T.cpi, T.cpi + 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const g2 = interpolate(frame, [T.cpi + 14, T.cpi + 32], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const b = usePop(T.cpi20 - S5, 9);
  const H = 640;
  return (
    <AbsoluteFill>
      <Title size={64} delay={2}>
        Resmi <span style={{color: C.blue}}>enflasyona</span> göre
      </Title>
      <div style={{position: 'absolute', top: 330, left: 180, right: 180, height: H, display: 'flex', alignItems: 'flex-end', gap: 110}}>
        {[
          {l: 'TÜFE', v: 10.1, c: C.blue, g: g1},
          {l: 'Asgari ücret', v: 12.1, c: C.accent, g: g2},
        ].map((x) => (
          <div key={x.l} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end'}}>
            <div style={{fontSize: 68, fontWeight: 900, color: x.c, opacity: x.g}}>{x.v.toFixed(1).replace('.', ',')}×</div>
            <div style={{width: '100%', height: (x.v / 12.5) * (H - 120) * x.g, borderRadius: '22px 22px 8px 8px', background: x.c, boxShadow: `0 0 40px ${x.c}55`}} />
            <div style={{fontSize: 38, fontWeight: 900, marginTop: 14}}>{x.l}</div>
          </div>
        ))}
      </div>
      {frame >= T.cpi20 && (
        <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', transform: `scale(${b})`}}>
          <Tag color={C.accent} delay={T.cpi20 - S5} big>Reel olarak ~%20 önde</Tag>
        </div>
      )}
      <div style={{position: 'absolute', top: 1330, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>TÜFE: Ocak 2020 – Kasım 2026 kümülatif, TÜİK verileri ile yaklaşık hesap.</div>
    </AbsoluteFill>
  );
};

// ---------- 6: Soru ----------
const Ask: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const m = usePop(T.feel - S6, 12);
  const w = usePop(T.write - S6, 10);
  const opts = ['%25', '%30', '%35', '%40+'];
  const optPops = opts.map((_, i) => usePop(T.poll - S6 + 10 + i * 5, 11));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m})`}}>
        <Character who="mehmet" size={340} mood="tired" blinkOffset={40} />
      </div>
      <div style={{position: 'absolute', top: 170, left: 690, fontSize: 80, background: '#fff', borderRadius: 50, padding: '4px 20px', transform: `scale(${m})`}}>👛</div>
      <Title top={600} size={62} delay={T.feel - S6}>
        Cebinde <span style={{color: C.gold}}>hissediyor musun?</span>
      </Title>
      {frame >= T.poll && (
        <>
          <Title top={790} size={50} delay={T.poll - S6}>
            2027 zammı <span style={{color: C.accent}}>yüzde kaç</span> olmalı?
          </Title>
          <div style={{position: 'absolute', top: 920, left: 70, right: 70, display: 'flex', justifyContent: 'center', gap: 18}}>
            {opts.map((o, i) => {
              const p = optPops[i];
              return (
                <div key={o} style={{transform: `scale(${p})`, padding: '22px 30px', borderRadius: 26, background: C.bg2, border: `3px solid ${C.accent}66`, fontSize: 52, fontWeight: 900}}>
                  {o}
                </div>
              );
            })}
          </div>
        </>
      )}
      {frame >= T.write && (
        <div style={{position: 'absolute', top: 1160, left: 0, right: 0, textAlign: 'center', transform: `scale(${w})`}}>
          <Tag color={C.gold} delay={T.write - S6} big>Yoruma yaz 👇</Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(0, 'swoosh', 0.45);
  add(8, 'typing', 0.2, T.x12 + 10 - 8);
  add(T.x12 + 4, 'tring5', 0.55, 30);
  add(T.gold, 'pop', 0.45);
  add(T.half - RISER_FRAMES, 'riser', 0.3, RISER_FRAMES + 2);
  add(T.half - 10, 'shock', 0.8, 70);
  add(S2, 'whoosh', 0.45);
  for (const r of ROWS) {
    add(r.labelAt, 'click', 0.4);
    add(r.at20, 'tring1', 0.4, 30);
    add(r.at26, r.good ? 'tring4' : 'click2', r.good ? 0.55 : 0.6, 30);
    add(r.badgeAt, 'pop', 0.5);
  }
  add(T.g26 + 4, 'shock', 0.5, 70);
  add(S3, 'whoosh', 0.45);
  add(T.rich, 'tring4', 0.45, 30);
  add(T.poor, 'click2', 0.55);
  add(S4, 'swoosh', 0.45);
  add(T.oz, 'typing', 0.18, T.oz25 + 10 - T.oz);
  add(T.oz25, 'tring5', 0.5, 30);
  add(T.notTL, 'pop', 0.4);
  add(T.goldItself, 'pop', 0.5);
  add(S5, 'whoosh', 0.45);
  add(T.cpi, 'click', 0.4);
  add(T.cpi + 14, 'click', 0.4);
  add(T.cpi20, 'notify', 0.4, 40);
  add(S6, 'whoosh', 0.45);
  add(T.feel, 'pop', 0.4);
  for (let i = 0; i < 4; i++) add(T.poll + 10 + i * 5, 'click', 0.35);
  add(T.write, 'notify', 0.4, 30);
  return L;
})();

export const AsgariUcret: React.FC = () => (
  <Background>
    <Audio src={staticFile('asgari-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1} from={1} to={1.03}><Hook /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2} from={1} to={1.02}><Compare /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3}><Both /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4} from={1.02} to={1}><GoldWorld /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={S6 - S5}>
      <Zoom dur={S6 - S5}><Inflation /></Zoom>
    </Sequence>
    <Sequence from={S6} durationInFrames={ASGARI_FRAMES - S6}>
      <Zoom dur={ASGARI_FRAMES - S6}><Ask /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={ASGARI_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
