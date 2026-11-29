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
  Video: Kaybetmenin matematiği
  Ses: public/kayip-ses.mp3 (ElevenLabs). Zamanlar sessizlik + hece hızı analiziyle ölçüldü.
  5,84-6,90 sn arası seste "hmm" düşünme sesi var (alt yazısız).
*/

const START = 100000;
const AFTER_DROP = START * 0.5;
const AFTER_RISE = AFTER_DROP * 1.5;

const fmt = (v: number) => Math.round(v).toLocaleString('tr-TR');

// ---------- Sahneler ----------
const SA = 0; // kanca + HAYIR
const SC = F(7.85); // hesap
const SD = F(17.8); // neden
const SE = F(22.3); // tablo
const SF = F(31.0); // ders + soru
export const KAYIP_FRAMES = F(39.6);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(2.3), text: "Mehmet'in hissesi %50 düştü."},
  {from: F(2.66), to: F(4.5), text: 'Sonra %50 yükseldi.'},
  {from: F(4.89), to: F(5.62), text: 'Başa döndü mü?'},
  {from: F(7.03), to: F(7.5), text: 'Hayır.'},
  {from: F(7.88), to: F(9.83), text: '100 bin dolar,'},
  {from: F(10.02), to: F(12.1), text: '%50 düşüşle 50 bine indi.'},
  {from: F(12.6), to: F(14.82), text: "50 binin %50'si, 25 bin."},
  {from: F(15.35), to: F(17.56), text: "Mehmet'in elinde 75 bin dolar var."},
  {from: F(18.06), to: F(20.38), text: 'Çünkü düşüş büyük paradan hesaplanıyor,'},
  {from: F(20.66), to: F(21.9), text: 'yükseliş küçük paradan.'},
  {from: F(22.52), to: F(25.54), text: '%20 kaybı kapatmak için %25 lazım.'},
  {from: F(25.94), to: F(27.63), text: '%50 için %100.'},
  {from: F(27.95), to: F(30.68), text: '%80 kaybettiysen, %400.'},
  {from: F(31.23), to: F(34.61), text: 'Bu yüzden iyi yatırımcı önce ne kadar kazanacağını değil,'},
  {from: F(34.89), to: F(36.68), text: 'ne kadar kaybedebileceğini düşünür.'},
  {from: F(37.26), to: F(39.6), text: 'Sen en çok yüzde kaç kaybettin?'},
];

const SPOKEN: Record<string, string> = {
  '%50': 'yüzde elli',
  "%50'si": 'yüzde ellisi',
  '%20': 'yüzde yirmi',
  '%25': 'yüzde yirmi beş',
  '%100': 'yüzde yüz',
  '%80': 'yüzde seksen',
  '%400': 'yüzde dört yüz',
  '100': 'yüz',
  '50': 'elli',
  '25': 'yirmi beş',
  '75': 'yetmiş beş',
};

// Kelime zamanlarından türetilen senkron noktaları
const T = {
  drop: F(1.45), // "düştü"
  rise: F(3.45), // "yükseldi"
  question: F(4.89),
  hmm: F(5.84),
  hayir: F(7.03),
  bar1: F(7.92),
  arrow1: F(10.05),
  shrink: F(11.05), // "50 bine"
  arrow2: F(12.65),
  half: F(12.95),
  plus: F(13.9), // "25 bin"
  result: F(16.1), // "75 bin"
  bigBase: F(18.2),
  smallBase: F(20.7),
  r1Loss: F(22.6),
  r1Gain: F(24.25),
  r2Loss: F(25.95),
  r2Gain: F(26.95),
  r3Loss: F(27.95),
  r3Gain: F(29.65),
  lesson1: F(31.3),
  lesson2: F(34.9),
  cta: F(37.26),
};

// ---------- Sahne A: Kanca ----------
const TOWER_SCALE = 7.6 / 1000; // px / $
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const grow = interpolate(frame, [3, 14], [0, START], {...clamp, easing: Easing.out(Easing.cubic)});
  const drop = interpolate(frame, [T.drop, T.drop + 10], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const rise = interpolate(frame, [T.rise, T.rise + 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
  const value = frame < T.drop ? grow : START - (START - AFTER_DROP) * drop + (AFTER_RISE - AFTER_DROP) * rise;
  const h = value * TOWER_SCALE;
  const startH = START * TOWER_SCALE;
  const showGap = frame >= T.question;
  const blink = 0.45 + 0.35 * Math.sin(frame / 3);
  const q = usePop(T.question, 10);
  const bubble = usePop(T.hmm, 10);
  const stamp = interpolate(frame, [T.hayir, T.hayir + 6], [2.4, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const stampO = interpolate(frame, [T.hayir, T.hayir + 3], [0, 1], clamp);
  const shake = useShake(T.hayir, 12, 22) + useShake(T.drop + 8, 8, 10);
  const mood = frame >= T.hayir ? 'shock' : frame >= T.drop && frame < T.rise ? 'shock' : 'happy';
  const title =
    frame < F(2.66) ? (
      <>Hisse <span style={{color: C.down}}>%50 düştü</span> 📉</>
    ) : frame < T.question ? (
      <>Sonra <span style={{color: C.accent}}>%50 yükseldi</span> 📈</>
    ) : (
      <span style={{display: 'inline-block', transform: `scale(${q})`}}>
        Başa <span style={{color: C.gold}}>döndü mü?</span>
      </span>
    );
  const baseY = 1300;

  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <div style={{position: 'absolute', top: 170, left: 50, right: 50, textAlign: 'center', fontSize: 88, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>
        {title}
      </div>

      {/* Mehmet */}
      <div style={{position: 'absolute', left: 30, top: 760}}>
        <Character who="mehmet" size={440} mood={mood} blinkOffset={40} />
        <div style={{fontSize: 56, fontWeight: 900, color: C.blue, textAlign: 'center', textShadow: '0 4px 0 #000'}}>Mehmet</div>
      </div>
      {frame >= T.hmm && frame < T.hayir && (
        <div style={{position: 'absolute', left: 300, top: 600, fontSize: 110, transform: `scale(${bubble})`}}>
          <div style={{background: '#fff', borderRadius: 60, padding: '10px 30px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>🤔</div>
        </div>
      )}

      {/* Para kulesi */}
      <div style={{position: 'absolute', left: 640, width: 300, top: showGap ? baseY - h + 24 : baseY - h - 90, textAlign: 'center', fontSize: showGap ? 50 : 58, zIndex: 2, fontWeight: 900, letterSpacing: -2, textShadow: '0 4px 0 #000'}}>
        {fmt(value)} $
      </div>
      <div
        style={{
          position: 'absolute',
          left: 650,
          width: 280,
          top: baseY - h,
          height: h,
          borderRadius: '24px 24px 8px 8px',
          background: `repeating-linear-gradient(0deg, ${C.accent} 0 36px, ${C.accent}cc 36px 42px)`,
          boxShadow: `0 0 60px ${C.accent}55`,
        }}
      />
      {/* değişim etiketi */}
      {frame >= T.drop && frame < T.rise && (
        <div style={{position: 'absolute', left: 690, top: baseY - h - 190}}>
          <Tag color={C.down} delay={T.drop} dark={false}>-%50</Tag>
        </div>
      )}
      {frame >= T.rise && frame < T.question && (
        <div style={{position: 'absolute', left: 690, top: baseY - h - 190}}>
          <Tag color={C.accent} delay={T.rise}>+%50</Tag>
        </div>
      )}
      {/* başlangıç çizgisi + eksik kısım */}
      {showGap && (
        <>
          <div style={{position: 'absolute', left: 600, right: 40, top: baseY - startH, borderTop: `5px dashed ${C.muted}`}} />
          <div style={{position: 'absolute', left: 600, top: baseY - startH - 46, fontSize: 30, fontWeight: 800, color: C.muted}}>başlangıç</div>
          <div
            style={{
              position: 'absolute',
              left: 650,
              width: 280,
              top: baseY - startH,
              height: startH - h,
              border: `5px dashed ${C.down}`,
              borderBottom: 'none',
              borderRadius: '24px 24px 0 0',
              background: `rgba(255,90,95,${blink * 0.35})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 80,
              fontWeight: 900,
              color: C.down,
            }}
          >
            ?
          </div>
        </>
      )}

      {/* HAYIR damgası */}
      {frame >= T.hayir && (
        <AbsoluteFill style={{background: `rgba(255,90,95,${0.25 * stampO})`, justifyContent: 'center', alignItems: 'center'}}>
          <div
            style={{
              transform: `scale(${stamp}) rotate(-10deg)`,
              opacity: stampO,
              fontSize: 230,
              fontWeight: 900,
              color: C.down,
              border: `16px solid ${C.down}`,
              borderRadius: 40,
              padding: '10px 60px',
              background: 'rgba(7,9,13,0.85)',
              letterSpacing: -6,
              marginBottom: 300,
            }}
          >
            HAYIR.
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- Sahne C: Adım adım hesap ----------
const BAR_SCALE = 6.6 / 1000;
const MathScene: React.FC = () => {
  const frame = useCurrentFrame() + SC; // mutlak kare
  const baseY = 1250;
  const startH = START * BAR_SCALE;
  const b1 = usePop(T.bar1 - SC, 13);
  const a1 = usePop(T.arrow1 - SC, 12);
  const shrink = interpolate(frame, [T.shrink, T.shrink + 10], [START, AFTER_DROP], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const showB2 = frame >= T.arrow1;
  const a2 = usePop(T.arrow2 - SC, 12);
  const half = usePop(T.half - SC, 13);
  const plusH = interpolate(frame, [T.plus, T.plus + 10], [0, (AFTER_RISE - AFTER_DROP) * BAR_SCALE], {...clamp, easing: Easing.out(Easing.back(1.5))});
  const res = usePop(T.result - SC, 10);
  const blink = 0.45 + 0.35 * Math.sin(frame / 3);
  const eq1 = frame >= T.shrink;
  const eq2 = frame >= T.plus;
  const cols = [90, 430, 770];
  const W = 220;
  const label = (x: number, y: number, txt: string, color: string = '#fff', size = 46) => (
    <div style={{position: 'absolute', left: x - 40, width: W + 80, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, color, letterSpacing: -1, textShadow: '0 4px 0 #000'}}>
      {txt}
    </div>
  );
  return (
    <AbsoluteFill>
      {/* denklem */}
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontSize: 64, fontWeight: 900, letterSpacing: -1, lineHeight: 1.25}}>
        {!eq1 && <span style={{color: C.muted}}>Hesaplayalım</span>}
        {eq1 && !eq2 && (
          <span>
            100.000 × <span style={{color: C.down}}>0,5</span> = 50.000
          </span>
        )}
        {eq2 && (
          <span>
            50.000 × <span style={{color: C.accent}}>1,5</span> = <span style={{color: C.gold}}>75.000</span>
          </span>
        )}
      </div>

      {/* başlangıç çizgisi */}
      <div style={{position: 'absolute', left: 50, right: 50, top: baseY - startH, borderTop: `4px dashed ${C.muted}`, opacity: b1}} />

      {/* çubuk 1 */}
      <div style={{position: 'absolute', left: cols[0], width: W, top: baseY - startH * b1, height: startH * b1, background: C.accent, borderRadius: '20px 20px 6px 6px'}} />
      {label(cols[0], baseY - startH - 70, '100.000 $')}

      {/* ok 1 */}
      <div style={{position: 'absolute', left: 312, top: 760, width: 116, textAlign: 'center', opacity: a1, transform: `scale(${a1})`}}>
        <div style={{fontSize: 38, fontWeight: 900, color: C.down}}>-%50</div>
        <div style={{fontSize: 70, color: C.down, lineHeight: 0.8}}>➜</div>
      </div>

      {/* çubuk 2 */}
      {showB2 && (
        <>
          <div style={{position: 'absolute', left: cols[1], width: W, top: baseY - startH, height: startH - shrink * BAR_SCALE, border: `4px dashed ${C.down}`, borderBottom: 'none', borderRadius: '20px 20px 0 0', opacity: frame >= T.shrink ? 1 : 0}} />
          <div style={{position: 'absolute', left: cols[1], width: W, top: baseY - shrink * BAR_SCALE, height: shrink * BAR_SCALE, background: C.blue, borderRadius: '20px 20px 6px 6px'}} />
          {label(cols[1], baseY - shrink * BAR_SCALE - 70, `${fmt(shrink)} $`)}
        </>
      )}

      {/* ok 2 */}
      <div style={{position: 'absolute', left: 652, top: 760, width: 116, textAlign: 'center', opacity: a2, transform: `scale(${a2})`}}>
        <div style={{fontSize: 38, fontWeight: 900, color: C.accent}}>+%50</div>
        <div style={{fontSize: 70, color: C.accent, lineHeight: 0.8}}>➜</div>
      </div>

      {/* çubuk 3 */}
      {frame >= T.half && (
        <>
          <div style={{position: 'absolute', left: cols[2], width: W, top: baseY - AFTER_DROP * BAR_SCALE * half, height: AFTER_DROP * BAR_SCALE * half, background: C.blue, borderRadius: '6px'}} />
          <div style={{position: 'absolute', left: cols[2], width: W, top: baseY - AFTER_DROP * BAR_SCALE - plusH, height: plusH, background: C.accent, borderRadius: '20px 20px 0 0', boxShadow: plusH > 0 ? `0 0 40px ${C.accent}88` : 'none'}} />
          {frame >= T.plus && frame < T.result && label(cols[2], baseY - AFTER_DROP * BAR_SCALE - plusH - 70, '+25.000 $', C.accent)}
        </>
      )}
      {frame >= T.result && (
        <>
          <div
            style={{
              position: 'absolute',
              left: cols[2],
              width: W,
              top: baseY - startH,
              height: (START - AFTER_RISE) * BAR_SCALE,
              border: `5px dashed ${C.down}`,
              borderBottom: 'none',
              borderRadius: '20px 20px 0 0',
              background: `rgba(255,90,95,${blink * 0.4})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              fontWeight: 900,
              color: '#fff',
            }}
          >
            -25.000 $
          </div>
          <div style={{position: 'absolute', left: cols[2] - 60, width: W + 120, top: baseY - startH - 150, textAlign: 'center', transform: `scale(${res})`}}>
            <div style={{fontSize: 74, fontWeight: 900, color: C.gold, letterSpacing: -2, textShadow: '0 5px 0 #000'}}>75.000 $</div>
          </div>
        </>
      )}
      <div style={{position: 'absolute', top: baseY + 20, left: 0, right: 0, display: 'flex', fontSize: 30, fontWeight: 800, color: C.muted}}>
        {['başlangıç', 'düşüş sonrası', 'yükseliş sonrası'].map((t, i) => (
          <div key={t} style={{position: 'absolute', left: cols[i] - 40, width: W + 80, textAlign: 'center'}}>
            {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne D: Aynı %50, farklı taban ----------
const SQ = 430; // 100.000 $ karesinin kenarı
const Base: React.FC<{total: number; part: number; color: string; delay: number; title: string; eq: string}> = ({total, part, color, delay, title, eq}) => {
  const p = usePop(delay, 13);
  const fill = usePop(delay + 12, 14);
  const side = SQ * Math.sqrt(total / START);
  return (
    <div style={{width: 480, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * 60}px)`}}>
      <div style={{fontSize: 52, fontWeight: 900, color}}>{title}</div>
      <div style={{height: SQ + 20, display: 'flex', alignItems: 'flex-end', marginTop: 20}}>
        <div style={{position: 'relative', width: side, height: side, background: 'rgba(77,163,255,0.25)', border: `4px solid ${C.blue}`, borderRadius: 12, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(part / total) * 100 * fill}%`, background: color}} />
        </div>
      </div>
      <div style={{fontSize: 40, fontWeight: 800, marginTop: 24, color: C.muted}}>%50 × {fmt(total)}</div>
      <div style={{fontSize: 76, fontWeight: 900, color, letterSpacing: -2}}>{eq}</div>
    </div>
  );
};

const WhyScene: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontSize: 80, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>
      Aynı <span style={{color: C.gold}}>%50</span>,<br />farklı taban
    </div>
    <div style={{position: 'absolute', top: 480, left: 40, right: 40, display: 'flex', justifyContent: 'space-between'}}>
      <Base total={START} part={START * 0.5} color={C.down} delay={T.bigBase - SD} title="Düşüş" eq="-50.000 $" />
      <Base total={AFTER_DROP} part={AFTER_DROP * 0.5} color={C.accent} delay={T.smallBase - SD} title="Yükseliş" eq="+25.000 $" />
    </div>
  </AbsoluteFill>
);

// ---------- Sahne E: Tablo ----------
const PX = 1.25; // % başına piksel
const RowE: React.FC<{loss: number; gain: number; lossAt: number; gainAt: number}> = ({loss, gain, lossAt, gainAt}) => {
  const frame = useCurrentFrame() + SE;
  const p = usePop(lossAt - SE, 13);
  const lw = interpolate(frame, [lossAt, lossAt + 10], [0, loss * PX], {...clamp, easing: Easing.out(Easing.cubic)});
  const gw = interpolate(frame, [gainAt, gainAt + (gain > 200 ? 16 : 10)], [0, gain * PX], {...clamp, easing: Easing.out(Easing.cubic)});
  const g = usePop(gainAt - SE + (gain > 200 ? 14 : 8), 10);
  const big = gain > 200;
  return (
    <div style={{display: 'flex', alignItems: 'center', height: 250, opacity: p, transform: `translateX(${(1 - p) * -80}px)`}}>
      <div style={{width: 230, fontSize: 68, fontWeight: 900, color: C.down, letterSpacing: -2, whiteSpace: 'nowrap'}}>-%{loss}</div>
      <div style={{flex: 1}}>
        <div style={{height: 44, width: lw, background: C.down, borderRadius: 10}} />
        <div style={{display: 'flex', alignItems: 'center', marginTop: 16}}>
          <div style={{height: big ? 70 : 56, width: gw, background: C.accent, borderRadius: 12, boxShadow: big ? `0 0 50px ${C.accent}` : 'none'}} />
          <div style={{marginLeft: 16, fontSize: big ? 72 : 56, fontWeight: 900, color: C.accent, transform: `scale(${g})`, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>
            +%{gain}
          </div>
        </div>
      </div>
    </div>
  );
};

const TableScene: React.FC = () => {
  const shake = useShake(T.r3Gain + 12 - SE, 12, 18);
  return (
    <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
      <div style={{position: 'absolute', top: 170, left: 60, right: 60, fontSize: 70, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>
        Kaybı kapatmak için <span style={{color: C.accent}}>gereken</span>
      </div>
      <div style={{position: 'absolute', top: 360, left: 60, right: 40, display: 'flex', gap: 30, fontSize: 30, fontWeight: 800, color: C.muted}}>
        <span><span style={{color: C.down}}>■</span> kayıp</span>
        <span><span style={{color: C.accent}}>■</span> geri dönmek için gereken yükseliş</span>
      </div>
      <div style={{position: 'absolute', top: 440, left: 60, right: 40}}>
        <RowE loss={20} gain={25} lossAt={T.r1Loss} gainAt={T.r1Gain} />
        <RowE loss={50} gain={100} lossAt={T.r2Loss} gainAt={T.r2Gain} />
        <RowE loss={80} gain={400} lossAt={T.r3Loss} gainAt={T.r3Gain} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sahne F: Ders + soru ----------
const LessonScene: React.FC = () => {
  const a = usePop(T.lesson1 - SF, 13);
  const b = usePop(T.lesson2 - SF, 12);
  const cta = usePop(T.cta - SF, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontSize: 46, fontWeight: 800, color: C.muted, opacity: a, transform: `translateY(${(1 - a) * 30}px)`, lineHeight: 1.15}}>
          Önce ne kadar <span style={{textDecoration: 'line-through'}}>kazanacağını</span> değil,
        </div>
        <div style={{fontSize: 84, fontWeight: 900, marginTop: 24, letterSpacing: -2, lineHeight: 1.05, opacity: b, transform: `scale(${0.8 + b * 0.2})`}}>
          ne kadar <span style={{color: C.down}}>kaybedebileceğini</span> düşün.
        </div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Character who="mehmet" size={420} mood="cool" blinkOffset={40} />
      </div>
      <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center', transform: `scale(${cta})`}}>
        <Tag color={C.gold} delay={T.cta - SF} big>Yoruma yaz 👇</Tag>
      </div>
      <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', fontSize: 22, color: C.muted, opacity: a}}>Yatırım tavsiyesi değildir.</div>
    </AbsoluteFill>
  );
};

// ---------- Efektler ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(0, 'swoosh', 0.5);
  add(4, 'pop', 0.4); // kule
  add(T.drop, 'whoosh', 0.55); // düşüş
  add(T.rise, 'swoosh', 0.5); // yükseliş
  add(T.question, 'pop', 0.5);
  add(T.question + 3, 'click', 0.4); // başlangıç çizgisi
  add(T.hayir - RISER_FRAMES, 'riser', 0.35, RISER_FRAMES + 2); // "hmm" boyunca gerilim
  add(T.hmm + 2, 'click2', 0.35); // düşünce balonu
  add(T.hayir, 'pop', 0.7);
  add(T.hayir, 'whoosh', 0.4);
  // hesap
  add(SC, 'swoosh', 0.4);
  add(T.bar1, 'pop', 0.35);
  add(T.arrow1, 'click', 0.5);
  add(T.shrink, 'whoosh', 0.4);
  add(T.shrink, 'typing', 0.22, 12); // denklem
  add(T.arrow2, 'click', 0.5);
  add(T.half, 'pop', 0.3);
  add(T.plus, 'pop', 0.45);
  add(T.plus, 'typing', 0.22, 12);
  add(T.result, 'notify', 0.4, 50);
  // neden
  add(SD, 'whoosh', 0.4);
  add(T.bigBase, 'pop', 0.4);
  add(T.smallBase, 'pop', 0.4);
  // tablo
  add(SE, 'whoosh', 0.4);
  add(T.r1Loss, 'click', 0.5);
  add(T.r1Gain, 'swoosh', 0.4);
  add(T.r2Loss, 'click', 0.5);
  add(T.r2Gain, 'swoosh', 0.45);
  add(T.r3Loss, 'click', 0.5);
  add(T.r3Gain + 12 - RISER_FRAMES, 'riser', 0.4, RISER_FRAMES + 2);
  add(T.r3Gain + 12, 'pop', 0.65); // +%400
  add(T.r3Gain + 12, 'notify', 0.35, 50);
  // ders
  add(SF, 'whoosh', 0.45);
  add(T.lesson1, 'pop', 0.35);
  add(T.lesson2, 'pop', 0.45);
  add(T.cta, 'pop', 0.55);
  return L;
})();

export const KayipMatematigi: React.FC = () => (
  <Background>
    <Audio src={staticFile('kayip-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Sequence from={SA} durationInFrames={SC - SA}>
      <Zoom dur={SC - SA} from={1} to={1.03}><Hook /></Zoom>
    </Sequence>
    <Sequence from={SC} durationInFrames={SD - SC}>
      <Zoom dur={SD - SC} from={1.03} to={1}><MathScene /></Zoom>
    </Sequence>
    <Sequence from={SD} durationInFrames={SE - SD}>
      <Zoom dur={SE - SD}><WhyScene /></Zoom>
    </Sequence>
    <Sequence from={SE} durationInFrames={SF - SE}>
      <Zoom dur={SF - SE} from={1.02} to={1}><TableScene /></Zoom>
    </Sequence>
    <Sequence from={SF} durationInFrames={KAYIP_FRAMES - SF}>
      <Zoom dur={KAYIP_FRAMES - SF}><LessonScene /></Zoom>
    </Sequence>
    <Handle />
    <ProgressBar total={KAYIP_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </Background>
);
