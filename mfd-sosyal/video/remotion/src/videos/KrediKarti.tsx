import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CreditCard} from '../CreditCard';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: Kredi kartı asgari ödemenin gerçek maliyeti
  Oranlar: TCMB, 1 Aralık 2026. 30-180 bin TL dönem borcu: aylık azami akdi faiz %3,58.
  KKDF %15 + BSMV %15 faiz üzerine: aylık %4,654 -> yıllık bileşik %72,6.
  Nakit avans %4,08 -> %5,304 aylık -> yıllık %85,9. Enflasyon (Ekim 2026 yıllık) %29,77.
  40.000 TL, %20 asgari, yeni harcama yok: 30 ay, ~9.100 TL faiz.
  Ses: public/kart-ses.mp3, zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const MONTHLY = 0.0358 * 1.3;
const ANNUAL = (Math.pow(1 + MONTHLY, 12) - 1) * 100; // ~72,6
const PAYOFF = (() => {
  const out: number[] = [];
  let B = 40000;
  let interest = 0;
  out.push(B);
  for (let m = 0; m < 60 && B > 1; m++) {
    const pay = B * 0.2 > 50 ? B * 0.2 : B;
    const rest = B - pay;
    interest += rest * MONTHLY;
    B = rest * (1 + MONTHLY);
    out.push(B);
  }
  return {series: out, months: out.length - 1, interest};
})();

const S1 = 0; // kanca: %72 şok
const S2 = F(6.6); // kâğıt üzerinde %3,58 + vergiler
const S3 = F(11.9); // aylık %4,65 -> yıllık %72
const S4 = F(17.8); // enflasyonun iki katı
const S5 = F(20.15); // nakit avans %86
const S6 = F(22.95); // 40 bin TL, 2,5 yıl
const S7 = F(30.1); // gönder
export const KART_FRAMES = F(33.9);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(3.0), text: 'Kredi kartı borcunu asgari ödeyerek çeviriyorsan,'},
  {from: F(3.16), to: F(6.4), text: 'aslında yılda %72 faizle borçlanıyorsun.'},
  {from: F(6.8), to: F(9.8), text: 'Kâğıt üzerinde aylık faiz %3,5 görünüyor.'},
  {from: F(10.09), to: F(11.77), text: 'Ama üstüne vergiler ekleniyor'},
  {from: F(12.02), to: F(14.58), text: "ve aylık maliyet %4,5'u geçiyor."},
  {from: F(15.01), to: F(17.62), text: 'Bileşik hesaplayınca yılda %72.'},
  {from: F(17.98), to: F(19.87), text: 'Enflasyonun 2 katından fazla.'},
  {from: F(20.35), to: F(22.76), text: 'Nakit avans çektiysen %86.'},
  {from: F(23.14), to: F(27.39), text: '40 bin lira borcu sadece asgari ödeyerek kapatman 2,5 yıl sürer.'},
  {from: F(27.73), to: F(29.82), text: 'O sürede karttan hiç harcama yapmazsan.'},
  {from: F(30.28), to: F(32.17), text: 'Asgari ödeyen bir arkadaşın varsa,'},
  {from: F(32.42), to: F(33.9), text: 'bunu ona gönder.'},
];
const SPOKEN: Record<string, string> = {
  '%72': 'yüzde yetmiş iki',
  '%3,5': 'yüzde üç buçuk',
  "%4,5'u": 'yüzde dört buçuğu',
  '%86': 'yüzde seksen altı',
  '2': 'iki',
  '40': 'kırk',
  '2,5': 'iki buçuk',
};

const T = {
  cardIn: 2,
  title: F(0.4),
  seventyTwo: F(4.05), // "yüzde yetmiş iki" -> ŞOK
  paper: F(6.9),
  rate: F(8.39), // "yüzde üç buçuk"
  tax: F(10.09),
  kkdf: F(10.5),
  bsmv: F(11.1),
  monthly: F(13.08), // "yüzde dört buçuğu"
  compound: F(15.05),
  annual: F(16.6), // "yüzde yetmiş iki"
  inflation: F(18.0),
  twice: F(18.7),
  cash: F(20.4),
  cash86: F(21.7),
  payStart: F(23.3),
  years: F(26.1), // "iki buçuk yıl"
  interest: F(26.6),
  noSpend: F(28.5),
  share: F(30.3),
  send: F(32.45),
};

const Title: React.FC<{children: React.ReactNode; top?: number; size?: number; delay?: number}> = ({children, top = 150, size = 70, delay = 0}) => {
  const p = usePop(delay, 14);
  return (
    <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontSize: size, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
      {children}
    </div>
  );
};

// ---------- 1: Kanca + şok ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = usePop(T.cardIn, 12);
  const rot = interpolate(inP, [0, 1], [-70, -8]);
  const shocked = frame >= T.seventyTwo;
  const slam = interpolate(frame, [T.seventyTwo, T.seventyTwo + 5], [3.2, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
  const slamO = interpolate(frame, [T.seventyTwo, T.seventyTwo + 2], [0, 1], clamp);
  const flash = interpolate(frame, [T.seventyTwo, T.seventyTwo + 3, T.seventyTwo + 16], [0, 0.75, 0.12], clamp);
  const shake = useShake(T.seventyTwo, 18, 34);
  const shakeY = frame >= T.seventyTwo && frame < T.seventyTwo + 18 ? Math.cos((frame - T.seventyTwo) * 3.1) * 16 * (1 - (frame - T.seventyTwo) / 18) : 0;
  const danger = shocked ? 0.6 + 0.4 * Math.sin(frame / 3) : 0;
  const lines = Array.from({length: 18}, (_, i) => i);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shakeY}px)`}}>
      {/* şok anında radyal hız çizgileri */}
      {shocked && (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: interpolate(frame, [T.seventyTwo, T.seventyTwo + 25], [0.9, 0.25], clamp)}}>
          {lines.map((i) => {
            const a = (i / 18) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(a) * 380} y1={760 + Math.sin(a) * 380} x2={540 + Math.cos(a) * 1300} y2={760 + Math.sin(a) * 1300} stroke={C.down} strokeWidth={10} opacity={0.5} />;
          })}
        </svg>
      )}
      <Title top={150} size={66} delay={T.title}>
        <span style={{color: C.muted}}>Asgari ödeme</span> yapıyorsan
      </Title>
      <div style={{position: 'absolute', top: 400, left: 160, transform: `perspective(1400px) rotateY(${rot}deg) rotateZ(-6deg) scale(${0.6 + inP * 0.4})`, opacity: inP}}>
        <CreditCard width={760} tint={shocked ? 'red' : 'blue'} danger={danger} />
      </div>
      {shocked && (
        <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', transform: `scale(${slam}) rotate(-6deg)`, opacity: slamO}}>
          <div style={{display: 'inline-block', fontSize: 260, fontWeight: 900, letterSpacing: -10, color: '#fff', WebkitTextStroke: `10px ${C.down}`, paintOrder: 'stroke fill', textShadow: `0 0 80px ${C.down}, 0 14px 0 #000`}}>%72</div>
          <div style={{fontSize: 56, fontWeight: 900, color: C.down, marginTop: -20, textShadow: '0 4px 0 #000'}}>YILLIK FAİZ</div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1040, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={300} mood={shocked ? 'shock' : 'happy'} blinkOffset={40} />
      </div>
      <AbsoluteFill style={{background: `rgba(255,90,95,${flash})`, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ---------- 2: Kâğıt üzerinde + vergiler ----------
const Taxes: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  const r = usePop(T.rate - S2, 11);
  const k1 = usePop(T.kkdf - S2, 12);
  const k2 = usePop(T.bsmv - S2, 12);
  const strike = interpolate(frame, [T.tax, T.tax + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Title size={66} delay={T.paper - S2}>
        Kâğıt üzerinde <span style={{color: C.accent}}>aylık faiz</span>
      </Title>
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', transform: `scale(${r})`}}>
        <div style={{position: 'relative', display: 'inline-block'}}>
          <div style={{fontSize: 220, fontWeight: 900, letterSpacing: -8, color: C.accent}}>%3,58</div>
          <div style={{position: 'absolute', left: -10, top: '52%', height: 16, width: `${strike * 105}%`, background: C.down, borderRadius: 8, transform: 'rotate(-5deg)'}} />
        </div>
        <div style={{fontSize: 34, fontWeight: 700, color: C.muted, marginTop: -10}}>TCMB azami akdi faiz, 30-180 bin TL borç</div>
      </div>
      <div style={{position: 'absolute', top: 760, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 26}}>
        {[
          {p: k1, t: '+ KKDF', v: 'faizin %15\'i'},
          {p: k2, t: '+ BSMV', v: 'faizin %15\'i'},
        ].map((x) => (
          <div key={x.t} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 40px', borderRadius: 28, background: 'rgba(255,90,95,0.14)', border: `3px solid ${C.down}`, opacity: x.p, transform: `translateX(${(1 - x.p) * 200}px)`}}>
            <div style={{fontSize: 64, fontWeight: 900, color: C.down}}>{x.t}</div>
            <div style={{fontSize: 46, fontWeight: 800}}>{x.v}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: Aylık %4,65 -> yıllık %72 ----------
const Compound: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const m = usePop(T.monthly - S3, 11);
  const ann = usePop(T.annual - S3, 9);
  const shake = useShake(T.annual - S3, 10, 14);
  const bars = Array.from({length: 13}, (_, i) => Math.pow(1 + MONTHLY, i));
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={64}>
        Vergilerle <span style={{color: C.gold}}>gerçek aylık maliyet</span>
      </Title>
      <div style={{position: 'absolute', top: 320, left: 0, right: 0, textAlign: 'center', transform: `scale(${m})`}}>
        <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -6, color: C.gold}}>%4,65</div>
      </div>
      <div style={{position: 'absolute', top: 600, left: 80, right: 80, height: 500, display: 'flex', alignItems: 'flex-end', gap: 10}}>
        {bars.map((v, i) => {
          const g = interpolate(frame, [T.compound + i * 3, T.compound + i * 3 + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const hh = ((v - 0.55) / (bars[12] - 0.55)) * 460 * g;
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end'}}>
              <div style={{width: '100%', height: hh, borderRadius: '10px 10px 3px 3px', background: i === 12 ? C.down : `rgba(245,196,81,${0.35 + i * 0.05})`}} />
              <div style={{fontSize: 22, fontWeight: 800, color: C.muted, marginTop: 8}}>{i === 0 ? 'bugün' : i % 3 === 0 ? `${i}.ay` : ''}</div>
            </div>
          );
        })}
      </div>
      {frame >= T.annual && (
        <div style={{position: 'absolute', top: 1170, left: 0, right: 0, textAlign: 'center', transform: `scale(${ann})`}}>
          <Tag color={C.down} delay={T.annual - S3} dark={false} big>
            Yıllık %{ANNUAL.toFixed(1).replace('.', ',')}
          </Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4: Enflasyonun iki katı ----------
const VsInflation: React.FC = () => {
  const frame = useCurrentFrame() + S4;
  const g1 = interpolate(frame, [T.inflation, T.inflation + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const g2 = interpolate(frame, [T.twice, T.twice + 16], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const H = 760;
  const max = 80;
  return (
    <AbsoluteFill>
      <Title size={66}>
        Enflasyonun <span style={{color: C.down}}>2 katından fazla</span>
      </Title>
      <div style={{position: 'absolute', top: 380, left: 160, right: 160, height: H, display: 'flex', alignItems: 'flex-end', gap: 120}}>
        {[
          {l: 'Enflasyon', v: 29.8, c: C.blue, g: g1},
          {l: 'Kart borcu', v: ANNUAL, c: C.down, g: g2},
        ].map((x) => (
          <div key={x.l} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end'}}>
            <div style={{fontSize: 72, fontWeight: 900, color: x.c, opacity: x.g}}>%{x.v.toFixed(1).replace('.', ',')}</div>
            <div style={{width: '100%', height: (x.v / max) * (H - 160) * x.g, borderRadius: '24px 24px 8px 8px', background: x.c, boxShadow: `0 0 50px ${x.c}66`}} />
            <div style={{fontSize: 40, fontWeight: 900, marginTop: 16}}>{x.l}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', top: 1330, right: 80, fontSize: 22, color: C.muted}}>Yıllık TÜFE (Ekim 2026) / kart: bileşik yıllık maliyet</div>
    </AbsoluteFill>
  );
};

// ---------- 5: Nakit avans ----------
const Cash: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const p = usePop(T.cash - S5, 12);
  const n = usePop(T.cash86 - S5, 9);
  const shake = useShake(T.cash86 - S5, 12, 20);
  const bills = Array.from({length: 7}, (_, i) => i);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={70}>
        Nakit avans <span style={{color: C.down}}>çektiysen</span>
      </Title>
      <div style={{position: 'absolute', top: 330, left: 160, transform: `scale(${0.8 + p * 0.2})`, opacity: p}}>
        <CreditCard width={760} tint="blue" />
      </div>
      {bills.map((i) => {
        const t = interpolate(frame, [T.cash + 6 + i * 4, T.cash + 40 + i * 4], [0, 1], clamp);
        if (t <= 0 || t >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 200 + i * 100, top: 680 + t * 500, fontSize: 90, transform: `rotate(${(i % 2 ? 1 : -1) * t * 40}deg)`, opacity: 1 - t}}>
            💸
          </div>
        );
      })}
      {frame >= T.cash86 && (
        <div style={{position: 'absolute', top: 900, left: 0, right: 0, textAlign: 'center', transform: `scale(${n}) rotate(-5deg)`}}>
          <div style={{display: 'inline-block', fontSize: 210, fontWeight: 900, letterSpacing: -8, color: '#fff', WebkitTextStroke: `9px ${C.down}`, paintOrder: 'stroke fill', textShadow: `0 0 60px ${C.down}`}}>%86</div>
          <div style={{fontSize: 50, fontWeight: 900, color: C.down}}>YILLIK</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6: 40 bin TL, 2,5 yıl ----------
const Payoff: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const t = interpolate(frame, [T.payStart, T.years], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const m = Math.round(t * PAYOFF.months);
  const bal = PAYOFF.series[m];
  const y = usePop(T.years - S6, 10);
  const it = usePop(T.interest - S6, 11);
  const ns = usePop(T.noSpend - S6, 11);
  const W = 900;
  const H = 360;
  const pts = PAYOFF.series.slice(0, m + 1).map((v, i) => `${(i / PAYOFF.months) * W},${H - (v / 40000) * H}`).join(' ');
  return (
    <AbsoluteFill>
      <Title size={62}>
        <span style={{color: C.gold}}>40 bin TL</span>, sadece asgari ödeme
      </Title>
      <div style={{position: 'absolute', top: 300, left: 220}}>
        <CreditCard width={640} tint="blue" balance={`${Math.round(bal).toLocaleString('tr-TR')} ₺`} />
      </div>
      <svg width={W} height={H + 50} style={{position: 'absolute', top: 760, left: 90, overflow: 'visible'}}>
        <line x1={0} x2={W} y1={H} y2={H} stroke={C.grid} strokeWidth={3} />
        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth={8} strokeLinejoin="round" />
        <text x={0} y={H + 44} fill={C.muted} fontSize={28} fontWeight={800}>1. ay</text>
        <text x={W} y={H + 44} fill={C.muted} fontSize={28} fontWeight={800} textAnchor="end">
          {m}. ay
        </text>
      </svg>
      <div style={{position: 'absolute', top: 1180, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap'}}>
        {frame >= T.years && (
          <div style={{transform: `scale(${y})`}}>
            <Tag color={C.gold} delay={T.years - S6}>⏳ {PAYOFF.months} ay = 2,5 yıl</Tag>
          </div>
        )}
        {frame >= T.interest && (
          <div style={{transform: `scale(${it})`}}>
            <Tag color={C.down} delay={T.interest - S6} dark={false}>
              ~{(Math.round(PAYOFF.interest / 100) * 100).toLocaleString('tr-TR')} TL faiz
            </Tag>
          </div>
        )}
      </div>
      {frame >= T.noSpend && (
        <div style={{position: 'absolute', top: 1290, left: 0, right: 0, textAlign: 'center', transform: `scale(${ns})`}}>
          <Tag color={C.blue} delay={T.noSpend - S6} dark={false}>🚫🛒 Bu sürede hiç harcama yok</Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 7: Gönder ----------
const Share: React.FC = () => {
  const frame = useCurrentFrame() + S7;
  const p = usePop(T.share - S7, 12);
  const send = interpolate(frame, [T.send, T.send + 6], [1, 0.85], clamp) * interpolate(frame, [T.send + 6, T.send + 12], [1, 1.18], clamp);
  const fly = interpolate(frame, [T.send + 8, T.send + 30], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Title size={66}>
        Asgari ödeyen <span style={{color: C.gold}}>bir arkadaşın</span> var mı?
      </Title>
      <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${p})`}}>
        <div style={{width: 560, padding: 44, borderRadius: 60, background: '#0b0f16', border: '8px solid #2a3140', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          <CreditCard width={464} tint="red" />
          <div style={{fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 30}}>Gönder</div>
          {['Ahmet 💳', 'Zeynep 💳'].map((nm, i) => (
            <div key={nm} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 24}}>
              <div style={{width: 70, height: 70, borderRadius: 99, background: [C.blue, C.accent][i]}} />
              <div style={{fontSize: 38, fontWeight: 800}}>{nm}</div>
            </div>
          ))}
          <div style={{marginTop: 34, display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `scale(${send})`, background: C.blue, color: '#fff', fontSize: 48, fontWeight: 900, padding: '18px 64px', borderRadius: 30}}>Gönder ✈️</div>
          </div>
        </div>
      </div>
      {fly > 0 && fly < 1 && (
        <div style={{position: 'absolute', left: 540 + fly * 500, top: 1150 - fly * 900, fontSize: 90, transform: `rotate(-30deg)`}}>✈️</div>
      )}
      <div style={{position: 'absolute', top: 1335, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>
        TCMB azami oranları (1 Aralık 2026), %20 asgari ödeme, yeni harcama yok varsayımı. Yatırım tavsiyesi değildir.
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.cardIn, 'swoosh', 0.55);
  add(T.title, 'pop', 0.35);
  add(T.seventyTwo - RISER_FRAMES, 'riser', 0.45, RISER_FRAMES + 2);
  add(T.seventyTwo - 10, 'shock', 0.9, 80); // "DUN" tam %72 anına denk
  add(T.seventyTwo, 'pop', 0.6);
  add(S2, 'whoosh', 0.45);
  add(T.rate, 'pop', 0.45);
  add(T.tax, 'click', 0.5);
  add(T.kkdf, 'swoosh', 0.4);
  add(T.bsmv, 'swoosh', 0.4);
  add(S3, 'whoosh', 0.45);
  add(T.monthly, 'pop', 0.45);
  add(T.compound, 'typing', 0.2, T.annual - T.compound);
  add(T.annual - 10, 'shock', 0.55, 70);
  add(S4, 'swoosh', 0.45);
  add(T.inflation, 'click', 0.45);
  add(T.twice, 'pop', 0.55);
  add(S5, 'whoosh', 0.45);
  add(T.cash + 6, 'swoosh', 0.35);
  add(T.cash86 - 10, 'shock', 0.6, 70);
  add(S6, 'swoosh', 0.45);
  add(T.payStart, 'typing', 0.18, T.years - T.payStart);
  add(T.years, 'pop', 0.5);
  add(T.interest, 'notify', 0.35, 50);
  add(T.noSpend, 'click2', 0.45);
  add(S7, 'whoosh', 0.45);
  add(T.send, 'click', 0.5);
  add(T.send + 8, 'whoosh', 0.45);
  add(T.send + 12, 'notify', 0.4, 40);
  return L;
})();

export const KrediKarti: React.FC = () => (
  <Background>
    <Audio src={staticFile('kart-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1} from={1} to={1.03}><Hook /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2}><Taxes /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3} from={1.02} to={1}><Compound /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4}><VsInflation /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={S6 - S5}>
      <Zoom dur={S6 - S5} from={1.02} to={1}><Cash /></Zoom>
    </Sequence>
    <Sequence from={S6} durationInFrames={S7 - S6}>
      <Zoom dur={S7 - S6}><Payoff /></Zoom>
    </Sequence>
    <Sequence from={S7} durationInFrames={KART_FRAMES - S7}>
      <Zoom dur={KART_FRAMES - S7}><Share /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={KART_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
