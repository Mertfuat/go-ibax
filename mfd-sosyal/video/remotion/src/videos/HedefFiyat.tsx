import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing} from 'remotion';
import {Background, Brand, C, Caption, Kicker, Title, fmtPct, fmtTL, useIn} from '../theme';

/*
  Video: "Hedef fiyat kuruşuna kadar kesin mi?"
  Örnek (hayali) şirket üzerinden DCF ve WACC duyarlılığı.
  Bütün rakamlar aşağıdaki modelden hesaplanıyor, elle yazılmış rakam yok.
*/

// ---------- Model ----------
const FCF0 = 100;
const growth = (y: number) => (y <= 5 ? 0.1 : 0.06); // ilk 5 yıl %10, sonra %6
const fcfs = (() => {
  const arr: number[] = [];
  let f = FCF0;
  for (let y = 1; y <= 10; y++) {
    f *= 1 + growth(y);
    arr.push(f);
  }
  return arr;
})();

const value = (w: number, g: number) => {
  const pv = fcfs.map((f, i) => f / Math.pow(1 + w, i + 1));
  const tv = (fcfs[9] * (1 + g)) / (w - g);
  const pvTv = tv / Math.pow(1 + w, 10);
  const sumPv = pv.reduce((a, b) => a + b, 0);
  return {pv, pvTv, total: sumPv + pvTv};
};

const BASE_W = 0.1;
const BASE_G = 0.03;
const base = value(BASE_W, BASE_G);
const TARGET = 487.5;
const K = TARGET / base.total; // hisse başına ölçek
const price = (w: number, g: number) => value(w, g).total * K;
const tvShare = base.pvTv / base.total;

// ---------- Zamanlama (30 fps) ----------
const S1 = 0; // hook
const S2 = 165; // DCF barları
const S3 = 540; // WACC kaydırıcı
const S4 = 960; // duyarlılık tablosu
const S5 = 1350; // kapanış
export const HEDEF_FIYAT_FRAMES = 1590;

// Seslendirme metni = alt yazı. Kendi sesinle bu metni okuyabilirsin.
const CAPTIONS = [
  {from: 10, to: 80, text: 'Raporda hedef fiyat: 487,50 TL.'},
  {from: 80, to: 160, text: 'Kuruşuna kadar. Peki bu ne kadar kesin?'},
  {from: S2 + 10, to: S2 + 130, text: 'Analist önümüzdeki 10 yılın nakit akışını tahmin edip bugüne indirgiyor.'},
  {from: S2 + 130, to: S2 + 250, text: 'Sonra 10. yıldan sonrası için tek bir "terminal değer" ekliyor.'},
  {from: S2 + 250, to: S2 + 370, text: `Bu örnekte değerin ${fmtPct(tvShare * 100, 0)}'ı o tek kalemden geliyor.`},
  {from: S3 + 10, to: S3 + 140, text: 'Şimdi tek bir varsayımla oynayalım: iskonto oranı, yani WACC.'},
  {from: S3 + 140, to: S3 + 280, text: 'Sadece 1 puan artırınca hedef fiyat bir anda bu kadar düşüyor.'},
  {from: S3 + 280, to: S3 + 415, text: '1 puan düşürünce de bu kadar yükseliyor.'},
  {from: S4 + 10, to: S4 + 200, text: 'Büyüme varsayımını da ekleyince aynı model çok geniş bir aralık veriyor.'},
  {from: S4 + 200, to: S4 + 385, text: 'Yani hedef fiyat bir nokta değil, bir aralığın ortası.'},
  {from: S5 + 20, to: S5 + 230, text: 'Rapordaki asıl değerli kısım rakam değil, varsayımlar. Onlara katılıyor musun?'},
];

// ---------- Sahne 1: Hook ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const n = interpolate(frame, [10, 60], [0, TARGET], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const q = useIn(85);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', paddingBottom: 200}}>
      <Kicker>Hedef fiyat</Kicker>
      <div style={{fontSize: 190, fontWeight: 900, letterSpacing: -6, color: C.gold, marginTop: 20}}>
        {fmtTL(n)}
      </div>
      <div
        style={{
          marginTop: 40,
          fontSize: 70,
          fontWeight: 800,
          opacity: q,
          transform: `scale(${0.8 + q * 0.2})`,
        }}
      >
        Gerçekten bu kadar <span style={{color: C.down}}>kesin</span> mi?
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 2: DCF barları ----------
const Bars: React.FC = () => {
  const frame = useCurrentFrame();
  const maxH = 900;
  const scale = maxH / base.pvTv;
  const tvP = useIn(135, 14);
  const share = interpolate(frame, [255, 320], [0, tvShare * 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{padding: '230px 70px 0'}}>
      <Kicker>DCF nasıl çalışır</Kicker>
      <Title delay={5} size={68}>
        Bugüne indirgenmiş nakit akışları
      </Title>
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 560,
          height: maxH,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 14,
        }}
      >
        {base.pv.map((v, i) => {
          const p = useIn(20 + i * 9, 16);
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div
                style={{
                  width: '100%',
                  height: Math.max(v * scale * 4 * p, 2),
                  background: `linear-gradient(180deg, ${C.blue}, rgba(77,163,255,0.35))`,
                  borderRadius: '10px 10px 4px 4px',
                }}
              />
              <div style={{fontSize: 26, color: C.muted, marginTop: 12, fontWeight: 600}}>{i + 1}</div>
            </div>
          );
        })}
        <div style={{flex: 3.2, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: C.gold, opacity: tvP, marginBottom: 12}}>
            Terminal değer
          </div>
          <div
            style={{
              width: '100%',
              height: base.pvTv * scale * tvP,
              background: `linear-gradient(180deg, ${C.gold}, rgba(245,196,81,0.3))`,
              borderRadius: '14px 14px 4px 4px',
              boxShadow: `0 0 80px rgba(245,196,81,${0.35 * tvP})`,
            }}
          />
          <div style={{fontSize: 26, color: C.muted, marginTop: 12, fontWeight: 600}}>10+</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 470, left: 70, fontSize: 28, color: C.muted, fontWeight: 600}}>
        Yıllar (mavi çubuklar 4 kat büyütüldü)
      </div>
      {frame > 250 && (
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 600,
            textAlign: 'left',
          }}
        >
          <div style={{fontSize: 150, fontWeight: 900, color: C.gold, letterSpacing: -4}}>
            {fmtPct(share, 0)}
          </div>
          <div style={{fontSize: 36, fontWeight: 700, color: C.text, maxWidth: 520}}>
            değer 10. yıldan sonrasından
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Sahne 3: WACC kaydırıcı ----------
const Slider: React.FC = () => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [0, 150, 200, 280, 330, 415], [0.1, 0.1, 0.11, 0.11, 0.09, 0.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const p = price(w, BASE_G);
  const diff = (p / TARGET - 1) * 100;
  const pos = interpolate(w, [0.085, 0.115], [0, 1]);
  const color = diff < -0.5 ? C.down : diff > 0.5 ? C.accent : C.gold;
  return (
    <AbsoluteFill style={{padding: '230px 70px 0'}}>
      <Kicker>Tek varsayım</Kicker>
      <Title delay={5} size={68}>
        İskonto oranı (WACC) değişirse
      </Title>

      <div style={{marginTop: 150, textAlign: 'center'}}>
        <div style={{fontSize: 38, color: C.muted, fontWeight: 700}}>Hedef fiyat</div>
        <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -5, color}}>{fmtTL(p)}</div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 10,
            fontSize: 52,
            fontWeight: 800,
            padding: '10px 34px',
            borderRadius: 999,
            background: color + '22',
            color,
          }}
        >
          {diff >= 0 ? '+' : ''}
          {fmtPct(diff, 1)}
        </div>
      </div>

      <div style={{marginTop: 160}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 34, color: C.muted, fontWeight: 700}}>
          <span>%8,5</span>
          <span style={{color: C.text, fontSize: 56, fontWeight: 900}}>WACC {fmtPct(w * 100, 1)}</span>
          <span>%11,5</span>
        </div>
        <div style={{position: 'relative', height: 18, background: C.bg2, borderRadius: 99, marginTop: 30, border: `1px solid ${C.grid}`}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: `${pos * 100}%`,
              height: '100%',
              borderRadius: 99,
              background: `linear-gradient(90deg, ${C.accent}, ${C.gold}, ${C.down})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `calc(${pos * 100}% - 30px)`,
              top: -21,
              width: 60,
              height: 60,
              borderRadius: 99,
              background: C.text,
              boxShadow: '0 0 30px rgba(255,255,255,0.4)',
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 4: Duyarlılık tablosu ----------
const WS = [0.09, 0.095, 0.1, 0.105, 0.11];
const GS = [0.02, 0.025, 0.03, 0.035, 0.04];
const allPrices = WS.flatMap((w) => GS.map((g) => price(w, g)));
const minP = Math.min(...allPrices);
const maxP = Math.max(...allPrices);

const Grid: React.FC = () => {
  const frame = useCurrentFrame();
  const rangeIn = useIn(200);
  const cellColor = (v: number) => {
    const t = (v - minP) / (maxP - minP);
    // kırmızı -> sarı -> yeşil
    const hue = 0 + t * 140;
    return `hsl(${hue}, 70%, 45%)`;
  };
  return (
    <AbsoluteFill style={{padding: '230px 60px 0'}}>
      <Kicker>Aynı model, farklı varsayımlar</Kicker>
      <Title delay={5} size={64}>
        Hedef fiyat (TL)
      </Title>
      <div style={{marginTop: 50, display: 'grid', gridTemplateColumns: '150px repeat(5, 1fr)', gap: 10}}>
        <div style={{fontSize: 24, color: C.muted, fontWeight: 700, alignSelf: 'end', lineHeight: 1.2}}>
          WACC ↓<br />Büyüme →
        </div>
        {GS.map((g) => (
          <div key={g} style={{textAlign: 'center', fontSize: 32, fontWeight: 800, color: C.muted}}>
            {fmtPct(g * 100, 1)}
          </div>
        ))}
        {WS.map((w, r) => (
          <React.Fragment key={w}>
            <div style={{fontSize: 32, fontWeight: 800, color: C.muted, alignSelf: 'center'}}>{fmtPct(w * 100, 1)}</div>
            {GS.map((g, c) => {
              const v = price(w, g);
              const d = 15 + (r + c) * 5;
              const o = interpolate(frame, [d, d + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              const isBase = w === BASE_W && g === BASE_G;
              return (
                <div
                  key={g}
                  style={{
                    height: 120,
                    borderRadius: 16,
                    background: cellColor(v),
                    opacity: o,
                    transform: `scale(${0.7 + o * 0.3})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 34,
                    fontWeight: 800,
                    color: '#fff',
                    outline: isBase ? `6px solid ${C.text}` : 'none',
                    outlineOffset: isBase ? 4 : 0,
                  }}
                >
                  {Math.round(v)}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div
        style={{
          marginTop: 80,
          textAlign: 'center',
          opacity: rangeIn,
          transform: `translateY(${(1 - rangeIn) * 30}px)`,
        }}
      >
        <div style={{fontSize: 40, fontWeight: 700, color: C.muted}}>Aralık</div>
        <div style={{fontSize: 96, fontWeight: 900, letterSpacing: -3}}>
          <span style={{color: C.down}}>{Math.round(minP)}</span>
          <span style={{color: C.muted}}> – </span>
          <span style={{color: C.accent}}>{Math.round(maxP)}</span>
          <span style={{fontSize: 56}}> TL</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne 5: Kapanış ----------
const Outro: React.FC = () => {
  const a = useIn(10);
  const b = useIn(55);
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: '0 80px 300px'}}>
      <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1.08, letterSpacing: -2, opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>
        Hedef fiyat bir <span style={{color: C.down, textDecoration: 'line-through'}}>nokta</span>
        <br />
        değil, bir <span style={{color: C.accent}}>aralık</span>.
      </div>
      <div style={{marginTop: 60, fontSize: 52, fontWeight: 700, color: C.muted, opacity: b}}>
        Rakama değil, varsayımlara bak.
      </div>
      <div style={{position: 'absolute', bottom: 140, left: 80, right: 80, fontSize: 26, color: C.muted, opacity: b}}>
        Örnek şirket, rakamlar temsilidir. Yatırım tavsiyesi değildir.
      </div>
    </AbsoluteFill>
  );
};

// ---------- Ana kompozisyon ----------
const Fade: React.FC<{children: React.ReactNode; dur: number}> = ({children, dur}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 10, dur - 10, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const HedefFiyat: React.FC = () => (
  <Background>
    <Brand />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Fade dur={S2 - S1}><Hook /></Fade>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Fade dur={S3 - S2}><Bars /></Fade>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Fade dur={S4 - S3}><Slider /></Fade>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Fade dur={S5 - S4}><Grid /></Fade>
    </Sequence>
    <Sequence from={S5} durationInFrames={HEDEF_FIYAT_FRAMES - S5}>
      <Fade dur={HEDEF_FIYAT_FRAMES - S5}><Outro /></Fade>
    </Sequence>
    <Caption lines={CAPTIONS} />
  </Background>
);
