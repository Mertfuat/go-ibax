import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, C} from '../theme';
import {Character} from '../Character';
import {CaptionLine, F, Handle, ProgressBar, RISER_FRAMES, SfxTrack, Tag, WordCaptions, Zoom, clamp, sfxBuilder, usePop, useShake} from '../reels';

/*
  Video: 2026 Türkiye fon krizi, likidite ve "son fiyat" yanılgısı.
  Kaynaklar: Vikipedi "2026 Türkiye fon krizi", Medyascope, Onedio, YatırımX, Dural Hukuk.
  Tablo görseli: 16 Eylül 2026 TEFAS verileri (kullanıcının gönderdiği görsel).
  Ödenen tutar için uydurma rakam gösterilmez. Emir defteri ve fiyat merdiveni TEMSİLİDİR.
  Ses: public/fon-ses.mp3, zamanlar sessizlik + hece hızıyla ölçüldü.
*/

const S1 = 0; // kanca
const S2 = F(7.6); // Pusula / Tera / tasfiye
const S3 = F(18.0); // ekrandaki fiyat
const S4 = F(26.6); // alıcı yok, fiyat çöker
const S5 = F(34.35); // eridi + ödeme esası
const S6 = F(42.4); // altın kural
const S7 = F(48.3); // fon seçerken
const S8 = F(54.6); // gönder
export const FON_FRAMES = F(58.0);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(1.2), text: 'Fonunda paran vardı.'},
  {from: F(1.65), to: F(3.5), text: 'Ekranda 1 milyon lira görüyordun.'},
  {from: F(3.84), to: F(5.35), text: 'Ama ödeme geldiğinde,'},
  {from: F(5.54), to: F(6.62), text: 'çok daha azı geldi.'},
  {from: F(7.0), to: F(7.4), text: 'Neden?'},
  {from: F(7.79), to: F(11.17), text: "Eylül'de Pusula ve Tera'nın fonlarında ödemeler durdu."},
  {from: F(11.49), to: F(14.54), text: "SPK 130'dan fazla fonu tasfiyeye aldı."},
  {from: F(15.01), to: F(17.8), text: 'Yaklaşık 450 bin kişinin parası içerideydi.'},
  {from: F(18.22), to: F(22.88), text: 'Ekranda gördüğün fon fiyatı, içindeki hisselerin son işlem fiyatından hesaplanıyor.'},
  {from: F(23.32), to: F(26.41), text: 'Ama son işlem fiyatı, senin satabileceğin fiyat değil.'},
  {from: F(26.78), to: F(28.88), text: 'Karşında alıcı yoksa satamazsın.'},
  {from: F(29.33), to: F(31.26), text: 'Alıcı bulmak için fiyatı düşürürsün.'},
  {from: F(31.65), to: F(33.32), text: 'Herkes aynı anda satınca,'},
  {from: F(33.47), to: F(34.16), text: 'fiyat çöker.'},
  {from: F(34.5), to: F(36.77), text: 'Kâğıt üzerindeki değer, satarken eridi.'},
  {from: F(37.17), to: F(39.96), text: 'Nakit yetmeyince de ödemeler son fiyattan değil,'},
  {from: F(40.21), to: F(42.16), text: 'yatırdığın tutar üzerinden hesaplandı.'},
  {from: F(42.66), to: F(44.28), text: 'Piyasanın en temel kuralı bu:'},
  {from: F(44.76), to: F(45.65), text: 'Bir şeyin değeri,'},
  {from: F(45.78), to: F(48.1), text: 'birinin onu almaya razı olduğu fiyattır.'},
  {from: F(48.51), to: F(50.78), text: 'Fon seçerken sadece getirisine değil,'},
  {from: F(51.05), to: F(54.31), text: 'içinde ne olduğuna ve ne kadar kolay satılabildiğine bak.'},
  {from: F(54.79), to: F(56.41), text: 'Fonu olan bir arkadaşın varsa,'},
  {from: F(56.54), to: F(58.0), text: 'bunu ona gönder.'},
];
const SPOKEN: Record<string, string> = {'1': 'bir', "130'dan": 'yüz otuzdan', '450': 'dört yüz elli', SPK: 'sepeka'};

const T = {
  phone: 2,
  balance: F(1.8),
  paid: F(3.9),
  crash: F(5.55), // "çok daha azı"
  why: F(7.0),
  pusula: F(8.33),
  tera: F(8.98),
  stop: F(10.17),
  table: F(11.5),
  rowHL: F(12.6),
  people: F(15.47),
  basket: F(18.3),
  sum: F(20.6),
  last: F(23.35),
  canSell: F(24.59),
  noBuyer: F(26.8),
  ladder: F(29.4),
  flood: F(31.65),
  collapse: F(33.47),
  melt: F(34.6),
  notLast: F(38.81),
  notLastX: F(39.6),
  invested: F(40.25),
  rule: F(42.7),
  ruleQ: F(44.8),
  ret: F(49.74),
  inside: F(51.1),
  liquid: F(52.33),
  share: F(54.85),
  send: F(56.6),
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
  const ph = usePop(T.phone, 12);
  const crashed = frame >= T.crash;
  const fall = interpolate(frame, [T.crash, T.crash + 14], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const shake = useShake(T.crash, 16, 26);
  const flash = interpolate(frame, [T.crash, T.crash + 3, T.crash + 14], [0, 0.5, 0.08], clamp);
  const why = usePop(T.why, 8);
  const shown = 1000000 * (1 - 0.999 * fall);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${ph})`}}>
        <div style={{width: 600, padding: '40px 40px 50px', borderRadius: 60, background: '#0b0f16', border: '8px solid #2a3140', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>Fon hesabım</div>
          <div style={{fontSize: 26, fontWeight: 700, color: C.muted, marginTop: 30}}>{frame >= T.paid ? 'Gelen ödeme' : 'Güncel değer'}</div>
          <div style={{fontSize: 78, fontWeight: 900, letterSpacing: -3, whiteSpace: 'nowrap', color: crashed ? C.down : '#fff', fontVariantNumeric: 'tabular-nums', filter: crashed ? `blur(${fall * 2}px)` : 'none', opacity: frame >= T.balance ? 1 : 0}}>
            {crashed && fall >= 1 ? '??? ₺' : `${Math.round(shown).toLocaleString('tr-TR')} ₺`}
          </div>
          <svg width={520} height={160} style={{marginTop: 20}}>
            <polyline points="0,120 60,110 120,100 180,90 240,70 300,60 360,40 420,30 480,20" fill="none" stroke={C.accent} strokeWidth={6} opacity={crashed ? 0.25 : 1} />
            {crashed && <polyline points={`480,20 ${480 + 40 * fall},${20 + 140 * fall}`} fill="none" stroke={C.down} strokeWidth={8} />}
          </svg>
          {frame >= T.paid && (
            <div style={{marginTop: 10}}>
              <Tag color={crashed ? C.down : C.blue} delay={T.paid} dark={false}>{crashed ? '⬇ Beklenenden çok az' : '💸 Ödeme geldi'}</Tag>
            </div>
          )}
        </div>
      </div>
      <div style={{position: 'absolute', top: 1000, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={300} mood={crashed ? 'shock' : 'happy'} blinkOffset={40} />
      </div>
      {frame >= T.why && (
        <div style={{position: 'absolute', top: 840, left: 0, right: 0, textAlign: 'center', fontSize: 130, fontWeight: 900, color: C.gold, transform: `scale(${why}) rotate(-4deg)`, textShadow: '0 6px 0 #000'}}>NEDEN?</div>
      )}
      <AbsoluteFill style={{background: `rgba(255,90,95,${flash})`}} />
    </AbsoluteFill>
  );
};

// ---------- 2: Pusula / Tera / tasfiye ----------
const Context: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  const p1 = usePop(T.pusula - S2, 12);
  const p2 = usePop(T.tera - S2, 12);
  const st = interpolate(frame, [T.stop, T.stop + 6], [2.2, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const stO = interpolate(frame, [T.stop, T.stop + 3], [0, 1], clamp);
  const tableIn = usePop(T.table - S2, 13);
  const logosOut = interpolate(frame, [T.table - 4, T.table + 8], [1, 0], clamp);
  const hl = interpolate(frame, [T.rowHL, T.rowHL + 12], [0, 1], clamp);
  const ppl = usePop(T.people - S2, 12);
  const shake = useShake(T.stop - S2, 10, 16);
  const TW = 980;
  const s = TW / 1448;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      {/* logolar */}
      <div style={{opacity: logosOut}}>
        <div style={{position: 'absolute', top: 260, left: 140, width: 800, height: 300, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p1}) rotate(-3deg)`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
          <Img src={staticFile('pusula-logo.png')} style={{height: 290}} />
        </div>
        <div style={{position: 'absolute', top: 620, left: 140, width: 800, height: 300, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p2}) rotate(2deg)`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
          <Img src={staticFile('tera-logo.jpg')} style={{width: 700}} />
        </div>
        {frame >= T.stop && (
          <div style={{position: 'absolute', top: 500, left: 0, right: 0, textAlign: 'center'}}>
            <div style={{display: 'inline-block', transform: `scale(${st}) rotate(-8deg)`, opacity: stO, fontSize: 96, fontWeight: 900, color: C.down, border: `10px solid ${C.down}`, borderRadius: 28, padding: '6px 36px', background: 'rgba(7,9,13,0.9)'}}>
              ⛔ ÖDEMELER DURDU
            </div>
          </div>
        )}
      </div>
      {/* tablo */}
      {frame >= T.table - 4 && (
        <>
          <Title top={150} size={64} delay={T.table - S2}>
            SPK <span style={{color: C.gold}}>130+ fonu</span> tasfiyeye aldı
          </Title>
          <div style={{position: 'absolute', top: 290, left: 50, width: TW, height: 1086 * s, borderRadius: 18, overflow: 'hidden', transform: `translateY(${(1 - tableIn) * 600}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <Img src={staticFile('fon-tablo.png')} style={{width: TW, display: 'block'}} />
            <div style={{position: 'absolute', left: 30 * s, top: 862 * s, width: (1388 - 30) * s * hl, height: 82 * s, border: `5px solid ${C.gold}`, borderRadius: 10, boxShadow: `0 0 30px ${C.gold}`}} />
          </div>
          {frame >= T.people && (
            <div style={{position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', transform: `scale(${ppl})`}}>
              <div style={{fontSize: 58, letterSpacing: 6}}>{'👤'.repeat(9)}</div>
              <Tag color={C.gold} delay={T.people - S2} big>~450 bin yatırımcı</Tag>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: Ekrandaki fiyat ----------
const ScreenPrice: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const sum = usePop(T.sum - S3, 12);
  const split = usePop(T.last - S3, 12);
  const can = usePop(T.canSell - S3, 10);
  const tiles = ['A', 'B', 'C', 'D', 'E', 'F'];
  return (
    <AbsoluteFill>
      <Title size={62} delay={2}>
        Fon fiyatı <span style={{color: C.gold}}>nasıl hesaplanıyor?</span>
      </Title>
      <div style={{position: 'absolute', top: 300, left: 100, right: 100, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, opacity: frame >= T.last ? 0.35 : 1}}>
        {tiles.map((t, i) => {
          const p = usePop(T.basket - S3 + i * 4, 13);
          return (
            <div key={t} style={{padding: '26px 10px', borderRadius: 24, background: C.bg2, border: '3px solid rgba(255,255,255,0.12)', textAlign: 'center', transform: `scale(${p})`}}>
              <div style={{fontSize: 30, fontWeight: 800, color: C.muted}}>Hisse {t}</div>
              <div style={{fontSize: 24, fontWeight: 700, color: C.muted, marginTop: 8}}>son işlem</div>
              <div style={{fontSize: 46, fontWeight: 900, color: C.accent}}>100 ₺</div>
            </div>
          );
        })}
      </div>
      {frame >= T.sum && frame < T.last && (
        <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', transform: `scale(${sum})`}}>
          <div style={{fontSize: 70}}>⬇</div>
          <Tag color={C.blue} delay={T.sum - S3} dark={false} big>Fon fiyatı = son işlem fiyatları</Tag>
        </div>
      )}
      {frame >= T.last && (
        <div style={{position: 'absolute', top: 720, left: 60, right: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <div style={{flex: 1, padding: '34px 20px', borderRadius: 30, background: 'rgba(61,220,132,0.12)', border: `4px solid ${C.accent}`, textAlign: 'center', transform: `scale(${split})`}}>
            <div style={{fontSize: 36, fontWeight: 800}}>Son işlem fiyatı</div>
            <div style={{fontSize: 100, fontWeight: 900, color: C.accent}}>100 ₺</div>
          </div>
          <div style={{fontSize: 110, fontWeight: 900, color: C.gold, transform: `scale(${can})`}}>≠</div>
          <div style={{flex: 1, padding: '34px 20px', borderRadius: 30, background: 'rgba(255,90,95,0.12)', border: `4px solid ${C.down}`, textAlign: 'center', transform: `scale(${can})`}}>
            <div style={{fontSize: 36, fontWeight: 800}}>Satabileceğin fiyat</div>
            <div style={{fontSize: 100, fontWeight: 900, color: C.down}}>?</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4: Alıcı yok, fiyat çöker ----------
const LADDER = [100, 94, 87, 79, 70, 58, 41];
const NoBuyer: React.FC = () => {
  const frame = useCurrentFrame() + S4;
  const nb = usePop(T.noBuyer - S4, 11);
  const step = Math.min(LADDER.length - 1, Math.max(0, Math.floor((frame - T.ladder) / 9)));
  const laddering = frame >= T.ladder;
  const crashP = interpolate(frame, [T.collapse, T.collapse + 10], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const shake = useShake(T.collapse - S4, 14, 24);
  const price = frame >= T.collapse ? LADDER[LADDER.length - 1] * (1 - 0.55 * crashP) : laddering ? LADDER[step] : 100;
  const sellers = frame >= T.flood ? Math.min(9, 3 + Math.floor((frame - T.flood) / 4)) : 3;
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <Title size={66} delay={2}>
        Karşında <span style={{color: C.down}}>alıcı yoksa?</span>
      </Title>
      {/* emir defteri */}
      <div style={{position: 'absolute', top: 300, left: 70, right: 70, display: 'flex', gap: 24}}>
        <div style={{flex: 1, borderRadius: 26, background: 'rgba(61,220,132,0.08)', border: `3px solid ${C.accent}55`, padding: 24, minHeight: 600}}>
          <div style={{fontSize: 40, fontWeight: 900, color: C.accent, textAlign: 'center'}}>ALIŞ</div>
          {frame >= T.noBuyer && (
            <div style={{marginTop: 160, textAlign: 'center', transform: `scale(${nb})`}}>
              <div style={{fontSize: 120}}>🚫</div>
              <div style={{fontSize: 44, fontWeight: 900, color: C.muted}}>alıcı yok</div>
            </div>
          )}
        </div>
        <div style={{flex: 1, borderRadius: 26, background: 'rgba(255,90,95,0.08)', border: `3px solid ${C.down}55`, padding: 24, minHeight: 600}}>
          <div style={{fontSize: 40, fontWeight: 900, color: C.down, textAlign: 'center'}}>SATIŞ</div>
          {Array.from({length: sellers}, (_, i) => (
            <div key={i} style={{marginTop: 14, height: 40, borderRadius: 10, background: C.down, opacity: 0.85, width: `${60 + ((i * 17) % 40)}%`, marginLeft: 'auto'}} />
          ))}
        </div>
      </div>
      {/* fiyat */}
      <div style={{position: 'absolute', top: 950, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontSize: 34, fontWeight: 800, color: C.muted}}>fiyat</div>
        <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -5, color: price < 100 ? C.down : '#fff', fontVariantNumeric: 'tabular-nums'}}>{Math.round(price)} ₺</div>
      </div>
      {frame >= T.collapse && (
        <div style={{position: 'absolute', top: 1200, left: 0, right: 0, textAlign: 'center'}}>
          <Tag color={C.down} delay={T.collapse - S4} dark={false} big>📉 FİYAT ÇÖKER</Tag>
        </div>
      )}
      <div style={{position: 'absolute', top: 1335, right: 70, fontSize: 20, color: C.muted}}>Temsili</div>
    </AbsoluteFill>
  );
};

// ---------- 5: Eridi + ödeme esası ----------
const Melt: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const melt = interpolate(frame, [T.melt, T.melt + 50], [1, 0.3], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cardsIn = usePop(T.notLast - S5, 12);
  const x = usePop(T.notLastX - S5, 9);
  const ok = usePop(T.invested - S5, 9);
  const towerOut = interpolate(frame, [T.notLast - 10, T.notLast], [1, 0.25], clamp);
  const H = 620;
  return (
    <AbsoluteFill>
      <Title size={64} delay={2}>
        Kâğıt üzerindeki değer <span style={{color: C.down}}>eridi</span>
      </Title>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: H, opacity: towerOut}}>
        <div style={{position: 'relative', width: 300, height: H}}>
          <div style={{position: 'absolute', bottom: 0, width: 300, height: H, border: `4px dashed ${C.muted}`, borderRadius: 24}} />
          <div style={{position: 'absolute', bottom: 0, width: 300, height: H * melt, background: `repeating-linear-gradient(0deg, ${C.accent} 0 40px, ${C.accent}bb 40px 46px)`, borderRadius: 24, filter: `drop-shadow(0 0 30px ${C.accent}66)`}} />
          {/* damlalar */}
          {melt < 1 &&
            [0, 1, 2].map((k) => {
              const t = ((frame + k * 11) % 30) / 30;
              return <div key={k} style={{position: 'absolute', left: 60 + k * 80, top: H - H * melt + t * 120, width: 18, height: 26, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: C.accent, opacity: 1 - t}} />;
            })}
          <div style={{position: 'absolute', top: -70, width: 300, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.muted}}>kâğıt üzerinde</div>
        </div>
      </div>
      {frame >= T.notLast && (
        <div style={{position: 'absolute', top: 500, left: 60, right: 60, display: 'flex', gap: 30, transform: `scale(${cardsIn})`}}>
          <div style={{flex: 1, padding: '40px 20px', borderRadius: 30, background: C.bg2, border: `4px solid ${frame >= T.notLastX ? C.down : 'rgba(255,255,255,0.15)'}`, textAlign: 'center'}}>
            <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>Ödeme esası</div>
            <div style={{fontSize: 58, fontWeight: 900, marginTop: 10}}>Son fiyat</div>
            {frame >= T.notLastX && <div style={{fontSize: 110, color: C.down, transform: `scale(${x})`}}>✕</div>}
          </div>
          <div style={{flex: 1, padding: '40px 20px', borderRadius: 30, background: C.bg2, border: `4px solid ${frame >= T.invested ? C.accent : 'rgba(255,255,255,0.15)'}`, textAlign: 'center', opacity: frame >= T.invested ? 1 : 0.4}}>
            <div style={{fontSize: 40, fontWeight: 800, color: C.muted}}>Ödeme esası</div>
            <div style={{fontSize: 58, fontWeight: 900, marginTop: 10}}>Yatırdığın tutar</div>
            {frame >= T.invested && <div style={{fontSize: 110, color: C.accent, transform: `scale(${ok})`}}>✓</div>}
          </div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1320, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>
        Tasfiyede nakit son fiyattan herkese yetmezse dağıtım, MKK'nın hesapladığı net yatırım tutarı esas alınarak yapılır.
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: Altın kural ----------
const Rule: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const k = usePop(T.rule - S6, 12);
  const words = ['Bir', 'şeyin', 'değeri,', 'birinin', 'onu', 'almaya', 'razı', 'olduğu', 'fiyattır.'];
  const segs = [
    {from: F(44.76), to: F(45.65), n: 3},
    {from: F(45.78), to: F(48.1), n: 6},
  ];
  let idx = 0;
  const times: number[] = [];
  for (const sg of segs) {
    const ws = words.slice(idx, idx + sg.n);
    const wts = ws.map((w) => w.length + 2);
    const tot = wts.reduce((a, b) => a + b, 0);
    let acc = 0;
    ws.forEach((_, i) => {
      times.push(sg.from + (acc / tot) * (sg.to - sg.from));
      acc += wts[i];
    });
    idx += sg.n;
  }
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 420}}>
      <div style={{fontSize: 44, fontWeight: 800, color: C.gold, letterSpacing: 3, transform: `scale(${k})`}}>PİYASANIN EN TEMEL KURALI</div>
      <div style={{marginTop: 50, padding: '0 80px', textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.15, letterSpacing: -2}}>
        {words.map((w, i) => {
          const o = interpolate(frame, [times[i], times[i] + 6], [0, 1], clamp);
          const hl = w.startsWith('değer') || w.startsWith('razı');
          return (
            <span key={i} style={{opacity: o, color: hl ? C.gold : '#fff', display: 'inline-block', marginRight: 20}}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7: Fon seçerken ----------
const Checklist: React.FC = () => {
  const frame = useCurrentFrame() + S7;
  const items = [
    {at: T.ret, icon: '📈', t: 'Getirisi', sub: 'tek başına yetmez', c: C.muted},
    {at: T.inside, icon: '🔍', t: 'İçinde ne var?', sub: 'hangi hisseler, ne kadar', c: C.gold},
    {at: T.liquid, icon: '💧', t: 'Ne kadar kolay satılır?', sub: 'alıcı var mı', c: C.accent},
  ];
  return (
    <AbsoluteFill>
      <Title size={66} delay={2}>
        Fon seçerken <span style={{color: C.gold}}>bak</span>
      </Title>
      <div style={{position: 'absolute', top: 340, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 34}}>
        {items.map((it, i) => {
          const p = usePop(it.at - S7, 12);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, padding: '30px 36px', borderRadius: 30, background: C.bg2, border: `3px solid ${it.c}66`, opacity: p, transform: `translateX(${(1 - p) * -100}px)`}}>
              <div style={{fontSize: 90}}>{it.icon}</div>
              <div>
                <div style={{fontSize: 56, fontWeight: 900, color: it.c, textDecoration: i === 0 && frame > T.ret + 20 ? 'line-through' : 'none'}}>{it.t}</div>
                <div style={{fontSize: 34, fontWeight: 700, color: C.muted}}>{it.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 8: Gönder ----------
const Share: React.FC = () => {
  const frame = useCurrentFrame() + S8;
  const p = usePop(T.share - S8, 12);
  const send = interpolate(frame, [T.send, T.send + 6], [1, 0.85], clamp) * interpolate(frame, [T.send + 6, T.send + 12], [1, 1.18], clamp);
  const fly = interpolate(frame, [T.send + 8, T.send + 30], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Title size={66} delay={2}>
        Fonu olan <span style={{color: C.gold}}>bir arkadaşın</span> var mı?
      </Title>
      <div style={{position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${p})`}}>
        <div style={{width: 540, padding: 44, borderRadius: 60, background: '#0b0f16', border: '8px solid #2a3140'}}>
          <div style={{fontSize: 34, fontWeight: 800, color: C.muted}}>Gönder</div>
          {['Ahmet 📊', 'Zeynep 💼', 'Can 📈'].map((nm, i) => (
            <div key={nm} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 28}}>
              <div style={{width: 76, height: 76, borderRadius: 99, background: [C.blue, C.accent, C.gold][i]}} />
              <div style={{fontSize: 40, fontWeight: 800}}>{nm}</div>
            </div>
          ))}
          <div style={{marginTop: 44, display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `scale(${send})`, background: C.blue, color: '#fff', fontSize: 48, fontWeight: 900, padding: '18px 64px', borderRadius: 30}}>Gönder ✈️</div>
          </div>
        </div>
      </div>
      {fly > 0 && fly < 1 && <div style={{position: 'absolute', left: 540 + fly * 500, top: 1050 - fly * 900, fontSize: 90, transform: 'rotate(-30deg)'}}>✈️</div>}
      <div style={{position: 'absolute', top: 1335, left: 60, right: 60, textAlign: 'center', fontSize: 20, color: C.muted}}>Yatırım tavsiyesi değildir. Kişisel durumunuz için aracı kurumunuza ve SPK duyurularına bakın.</div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(T.phone, 'swoosh', 0.5);
  add(T.balance, 'tring3', 0.4, 30);
  add(T.paid, 'notify', 0.35, 30);
  add(T.crash - RISER_FRAMES, 'riser', 0.3, RISER_FRAMES + 2);
  add(T.crash - 10, 'shock', 0.85, 70);
  add(T.why, 'pop', 0.6);
  add(S2, 'whoosh', 0.45);
  add(T.pusula, 'pop', 0.45);
  add(T.tera, 'pop', 0.45);
  add(T.stop, 'click2', 0.6);
  add(T.stop, 'pop', 0.55);
  add(T.table, 'swoosh', 0.45);
  add(T.rowHL, 'click', 0.45);
  add(T.people, 'pop', 0.45);
  add(S3, 'whoosh', 0.45);
  for (let i = 0; i < 6; i++) add(T.basket + i * 4, 'click', 0.3);
  add(T.sum, 'pop', 0.45);
  add(T.last, 'swoosh', 0.4);
  add(T.canSell, 'pop', 0.55);
  add(S4, 'whoosh', 0.45);
  add(T.noBuyer, 'click2', 0.5);
  for (let i = 1; i < LADDER.length; i++) add(T.ladder + i * 9, 'click', 0.4);
  add(T.flood, 'typing', 0.2, T.collapse - T.flood);
  add(T.collapse - 10, 'shock', 0.75, 70);
  add(S5, 'whoosh', 0.45);
  add(T.notLast, 'pop', 0.4);
  add(T.notLastX, 'click2', 0.55);
  add(T.invested, 'tring4', 0.45, 30);
  add(S6, 'whoosh', 0.45);
  add(T.rule, 'pop', 0.4);
  add(T.ruleQ, 'typing', 0.15, F(48.1) - T.ruleQ);
  add(S7, 'swoosh', 0.45);
  add(T.ret, 'click', 0.45);
  add(T.inside, 'pop', 0.45);
  add(T.liquid, 'pop', 0.5);
  add(S8, 'whoosh', 0.45);
  add(T.send, 'click', 0.5);
  add(T.send + 8, 'whoosh', 0.45);
  add(T.send + 12, 'notify', 0.4, 30);
  return L;
})();

export const FonKrizi: React.FC = () => (
  <Background>
    <Audio src={staticFile('fon-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={S1} durationInFrames={S2 - S1}>
      <Zoom dur={S2 - S1} from={1} to={1.03}><Hook /></Zoom>
    </Sequence>
    <Sequence from={S2} durationInFrames={S3 - S2}>
      <Zoom dur={S3 - S2} from={1} to={1.02}><Context /></Zoom>
    </Sequence>
    <Sequence from={S3} durationInFrames={S4 - S3}>
      <Zoom dur={S4 - S3}><ScreenPrice /></Zoom>
    </Sequence>
    <Sequence from={S4} durationInFrames={S5 - S4}>
      <Zoom dur={S5 - S4} from={1.02} to={1}><NoBuyer /></Zoom>
    </Sequence>
    <Sequence from={S5} durationInFrames={S6 - S5}>
      <Zoom dur={S6 - S5}><Melt /></Zoom>
    </Sequence>
    <Sequence from={S6} durationInFrames={S7 - S6}>
      <Zoom dur={S7 - S6}><Rule /></Zoom>
    </Sequence>
    <Sequence from={S7} durationInFrames={S8 - S7}>
      <Zoom dur={S8 - S7} from={1.02} to={1}><Checklist /></Zoom>
    </Sequence>
    <Sequence from={S8} durationInFrames={FON_FRAMES - S8}>
      <Zoom dur={FON_FRAMES - S8}><Share /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={FON_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
