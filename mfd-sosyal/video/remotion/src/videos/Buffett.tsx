import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {CaptionLine, F, ProgressBar, SfxTrack, WordCaptions, clamp, sfxBuilder, usePop} from '../reels';

/*
  Video: Warren Buffett (1930 - 1 Aralık 2026) anma videosu. Sakin ton: sarsıntı yok, şok yok.
  Rakamlar: 1964'te 10.000 $ -> ~697 milyon $ (Yahoo Finance), 1958'de 31.500 $'a alınan Omaha evi,
  servetinin %99'undan fazlasını bağışlama sözü, 66+ milyar $ bağış.
  Ses: public/buffett-ses.mp3. Fotoğraf: public/buffett.jpg (HAS_PHOTO true olunca kullanılır).
*/
export const HAS_PHOTO = true;
export const PHOTO_CREDIT = '';

const GOLD = '#d9b26a';

const S1 = 0; // portre
const S2 = F(3.3); // zaman çizelgesi
const S3 = F(11.75); // 10 bin -> 700 milyon
const S4 = F(16.8); // efsane yapan
const S5 = F(20.0); // ev + bağış
const S6 = F(27.95); // mektuplar + cümleler
const S7 = F(37.15); // söz + ağaç
const S8 = F(45.8); // veda
export const BUFFETT_FRAMES = F(49.6);

const CAPTIONS: CaptionLine[] = [
  {from: F(0.0), to: F(3.06), text: 'Warren Buffett, 96 yaşında hayatını kaybetti.'},
  {from: F(3.58), to: F(5.57), text: '11 yaşında ilk hissesini aldı.'},
  {from: F(5.98), to: F(10.21), text: '34 yaşında, batmakta olan bir tekstil şirketini satın almaya başladı:'},
  {from: F(10.54), to: F(11.5), text: 'Berkshire Hathaway.'},
  {from: F(11.93), to: F(14.2), text: "O gün Berkshire'a yatırılan 10 bin dolar,"},
  {from: F(14.42), to: F(16.6), text: 'bugün yaklaşık 700 milyon dolar.'},
  {from: F(17.0), to: F(19.79), text: 'Ama onu efsane yapan sadece rakamlar değildi.'},
  {from: F(20.19), to: F(21.53), text: 'Milyarder olduğu halde,'},
  {from: F(21.66), to: F(24.3), text: "1958'de aldığı aynı evde yaşadı."},
  {from: F(24.65), to: F(27.73), text: 'Servetinin neredeyse tamamını bağışlamaya söz verdi.'},
  {from: F(28.1), to: F(32.4), text: 'Her yıl yazdığı mektuplarla milyonlarca insana sabırlı yatırımı öğretti.'},
  {from: F(32.76), to: F(34.93), text: 'Bugün yatırımla ilgilenen birçok kişi,'},
  {from: F(35.09), to: F(36.93), text: 'işe onun bir cümlesiyle başladı.'},
  {from: F(37.33), to: F(38.98), text: 'En sevdiğim sözüyle veda edelim:'},
  // söz (39,4-45,55) ekranda büyük yazıyla, alt yazısız
  {from: F(46.0), to: F(46.86), text: 'Huzur içinde uyu,'},
  {from: F(47.07), to: F(49.0), text: "Omaha'nın Kahini."},
];
const SPOKEN: Record<string, string> = {
  '96': 'doksan altı',
  '11': 'on bir',
  '34': 'otuz dört',
  '10': 'on',
  '700': 'yedi yüz',
  "1958'de": 'bin dokuz yüz elli sekizde',
  Buffett: 'bafet',
};

// sözün kelimeleri, sesteki üç parçaya göre
const QUOTE = [
  {from: F(39.4), to: F(41.44), words: ['Bugün', 'birileri', 'gölgede', 'oturuyorsa,']},
  {from: F(41.77), to: F(42.51), words: ['bunun', 'sebebi']},
  {from: F(42.67), to: F(45.55), words: ['uzun', 'zaman', 'önce', 'birinin', 'bir', 'ağaç', 'dikmiş', 'olmasıdır.']},
];

const T = {
  y1942: F(3.6),
  y1964: F(6.0),
  berkshire: F(10.54),
  ten: F(12.0),
  roll: F(14.5),
  legend: F(17.0),
  house: F(20.2),
  y1958: F(21.7),
  give: F(24.7),
  letters: F(28.1),
  quotes: F(32.8),
  fav: F(37.35),
  shade: F(40.2), // "gölgede"
  tree: F(44.2), // "ağaç"
  rip: F(46.0),
  oracle: F(47.1),
};

// ---------- yardımcılar ----------
const Fade: React.FC<{children: React.ReactNode; dur: number; fin?: number; fout?: number}> = ({children, dur, fin = 12, fout = 12}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, fin, dur - fout, dur], [0, 1, 1, 0], clamp);
  const s = interpolate(frame, [0, dur], [1.0, 1.035], clamp);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

const Soft: React.FC<{children: React.ReactNode; at: number; style?: React.CSSProperties}> = ({children, at, style}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 14], [0, 1], clamp);
  return <div style={{opacity: o, transform: `translateY(${(1 - o) * 24}px)`, ...style}}>{children}</div>;
};

const CalmBackground: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#0a0a0b', fontFamily: FONT, color: '#f3efe7'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, rgba(217,178,106,0.10), transparent 60%)'}} />
    {children}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.7) 100%)', pointerEvents: 'none'}} />
  </AbsoluteFill>
);

const Portrait: React.FC<{size: number; zoom?: number}> = ({size, zoom = 1}) => (
  <div style={{width: size, height: size * 1.2, borderRadius: 28, overflow: 'hidden', border: `3px solid ${GOLD}66`, boxShadow: '0 40px 100px rgba(0,0,0,0.7)', background: '#1a1a1c'}}>
    {HAS_PHOTO ? (
      <Img src={staticFile('buffett.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.3) contrast(1.05)', objectPosition: '50% 20%', transform: `scale(${zoom})`}} />
    ) : (
      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.32, fontWeight: 900, color: `${GOLD}aa`, letterSpacing: -4}}>WB</div>
    )}
  </div>
);

// ---------- 1: Portre ----------
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, S2], [1.0, 1.08], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
      <Portrait size={640} zoom={z} />
      <Soft at={10} style={{marginTop: 50, textAlign: 'center'}}>
        <div style={{fontSize: 92, fontWeight: 900, letterSpacing: 4}}>WARREN BUFFETT</div>
        <div style={{fontSize: 56, fontWeight: 600, color: GOLD, marginTop: 10, letterSpacing: 6}}>1930 – 2026</div>
      </Soft>
    </AbsoluteFill>
  );
};

// ---------- 2: Zaman çizelgesi ----------
const Timeline: React.FC = () => {
  const frame = useCurrentFrame() + S2;
  const pts = [
    {yr: '1930', t: 'Omaha\'da doğdu', at: S2 + 4},
    {yr: '1942', t: '11 yaşında ilk hissesi', at: T.y1942},
    {yr: '1964', t: 'Batmakta olan bir tekstil şirketi', at: T.y1964},
  ];
  const line = interpolate(frame, [S2 + 4, T.y1964 + 20], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const b = interpolate(frame, [T.berkshire, T.berkshire + 16], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 140, top: 230, width: 4, height: 760 * line, background: `linear-gradient(${GOLD}, ${GOLD}33)`}} />
      {pts.map((p, i) => {
        const o = interpolate(frame, [p.at, p.at + 14], [0, 1], clamp);
        return (
          <div key={p.yr} style={{position: 'absolute', left: 110, top: 230 + i * 300, display: 'flex', alignItems: 'center', gap: 40, opacity: o, transform: `translateX(${(1 - o) * 40}px)`}}>
            <div style={{width: 64, height: 64, borderRadius: 99, background: '#0a0a0b', border: `5px solid ${GOLD}`}} />
            <div>
              <div style={{fontSize: 90, fontWeight: 900, color: GOLD, lineHeight: 1}}>{p.yr}</div>
              <div style={{fontSize: 46, fontWeight: 600, marginTop: 8}}>{p.t}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', opacity: b, transform: `scale(${0.92 + b * 0.08})`}}>
        <div style={{fontSize: 96, fontWeight: 900, letterSpacing: 2}}>BERKSHIRE</div>
        <div style={{fontSize: 96, fontWeight: 900, letterSpacing: 2, color: GOLD}}>HATHAWAY</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: 10 bin -> 700 milyon ----------
const Growth: React.FC = () => {
  const frame = useCurrentFrame() + S3;
  const roll = interpolate(frame, [T.roll, T.roll + 45], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  // logaritmik sayaç: 10.000 -> 697.000.000
  const v = Math.pow(10, 4 + roll * Math.log10(69700));
  const fmt = v >= 1e6 ? `${Math.round(v / 1e6).toLocaleString('tr-TR')} milyon $` : `${Math.round(v).toLocaleString('tr-TR')} $`;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 320}}>
      <Soft at={T.ten - S3} style={{textAlign: 'center'}}>
        <div style={{fontSize: 46, fontWeight: 600, color: '#bdb6a8'}}>1964'te Berkshire'a</div>
        <div style={{fontSize: 130, fontWeight: 900, marginTop: 10}}>10.000 $</div>
      </Soft>
      <Soft at={T.roll - S3} style={{textAlign: 'center', marginTop: 60}}>
        <div style={{fontSize: 46, fontWeight: 600, color: '#bdb6a8'}}>bugün yaklaşık</div>
        <div style={{fontSize: 140, fontWeight: 900, color: GOLD, letterSpacing: -3, fontVariantNumeric: 'tabular-nums'}}>{fmt}</div>
      </Soft>
    </AbsoluteFill>
  );
};

// ---------- 4: Efsane yapan ----------
const Legend: React.FC = () => (
  <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 320}}>
    <Soft at={6} style={{textAlign: 'center', padding: '0 80px'}}>
      <div style={{fontSize: 84, fontWeight: 900, lineHeight: 1.15}}>
        Onu efsane yapan
        <br />
        <span style={{color: GOLD}}>sadece rakamlar</span>
        <br />
        değildi.
      </div>
    </Soft>
  </AbsoluteFill>
);

// ---------- 5: Ev + bağış ----------
const Life: React.FC = () => {
  const frame = useCurrentFrame() + S5;
  const draw = interpolate(frame, [T.house, T.house + 30], [0, 1], clamp);
  const giveO = interpolate(frame, [T.give, T.give + 16], [0, 1], clamp);
  const houseO = interpolate(frame, [T.give - 6, T.give + 10], [1, 0.35], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 180, left: 0, right: 0, textAlign: 'center', opacity: houseO}}>
        <svg width={420} height={340} viewBox="0 0 420 340">
          <path d="M40 170 L210 40 L380 170 M80 140 L80 310 L340 310 L340 140 M175 310 L175 220 L245 220 L245 310" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - draw)} />
        </svg>
        <Soft at={T.y1958 - S5}>
          <div style={{fontSize: 76, fontWeight: 900, color: GOLD}}>1958</div>
          <div style={{fontSize: 44, fontWeight: 600, marginTop: 6}}>Omaha'daki aynı ev · 31.500 $</div>
        </Soft>
      </div>
      <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', opacity: giveO, transform: `translateY(${(1 - giveO) * 30}px)`}}>
        <div style={{fontSize: 100}}>🤍</div>
        <div style={{fontSize: 58, fontWeight: 900}}>
          Servetinin <span style={{color: GOLD}}>%99'undan fazlası</span>
        </div>
        <div style={{fontSize: 46, fontWeight: 600, color: '#bdb6a8', marginTop: 10}}>bağış sözü · 66 milyar $'dan fazla bağış</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: Mektuplar + cümleler ----------
const SAYINGS = ['"Fiyat ödediğindir, değer aldığındır."', '"Kural 1: Asla para kaybetme."', '"Risk, ne yaptığını bilmemekten gelir."', '"Zaman, iyi şirketin dostudur."'];
const Letters: React.FC = () => {
  const frame = useCurrentFrame() + S6;
  const letterO = interpolate(frame, [T.quotes - 8, T.quotes + 8], [1, 0.06], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, height: 520, opacity: letterO}}>
        {Array.from({length: 7}, (_, i) => {
          const o = interpolate(frame, [T.letters + i * 6, T.letters + i * 6 + 14], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 300 + (i - 3) * 34,
                top: 60 + i * 18,
                width: 480,
                height: 360,
                background: '#f3efe7',
                borderRadius: 10,
                boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
                transform: `rotate(${(i - 3) * 4}deg) translateY(${(1 - o) * 80}px)`,
                opacity: o,
                padding: 36,
              }}
            >
              <div style={{fontSize: 22, fontWeight: 800, color: '#333'}}>Berkshire Hathaway hissedarlarına</div>
              {Array.from({length: 7}, (_, k) => (
                <div key={k} style={{height: 10, marginTop: 22, width: `${90 - ((k * 13) % 30)}%`, background: '#c9c2b4', borderRadius: 5}} />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', opacity: letterO}}>
        <Soft at={T.letters + 30 - S6}>
          <div style={{fontSize: 56, fontWeight: 800}}>
            Her yıl bir mektup, <span style={{color: GOLD}}>milyonlarca okur</span>
          </div>
        </Soft>
      </div>
      <div style={{position: 'absolute', top: 360, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 44}}>
        {SAYINGS.map((s, i) => (
          <Soft key={s} at={T.quotes + i * 12 - S6}>
            <div style={{fontSize: 52, fontWeight: 700, fontStyle: 'italic', color: i % 2 ? GOLD : '#f3efe7', textAlign: i % 2 ? 'right' : 'left'}}>{s}</div>
          </Soft>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7: Söz + ağaç ----------
const Quote: React.FC = () => {
  const frame = useCurrentFrame() + S7;
  const shade = interpolate(frame, [T.shade, T.shade + 20], [0, 1], clamp);
  const tree = interpolate(frame, [T.tree, T.tree + 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const fav = interpolate(frame, [T.fav, T.fav + 14, QUOTE[0].from - 4, QUOTE[0].from + 6], [0, 1, 1, 0.35], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontSize: 44, fontWeight: 700, color: GOLD, opacity: fav, letterSpacing: 2}}>
        EN SEVDİĞİM SÖZÜ
      </div>
      {/* söz, kelime kelime */}
      <div style={{position: 'absolute', top: 260, left: 80, right: 80, textAlign: 'center', fontSize: 64, fontWeight: 800, lineHeight: 1.3}}>
        {QUOTE.map((seg, si) => {
          const weights = seg.words.map((w) => w.length + 2);
          const total = weights.reduce((a, b) => a + b, 0);
          let acc = 0;
          return seg.words.map((w, wi) => {
            const at = seg.from + (acc / total) * (seg.to - seg.from);
            acc += weights[wi];
            const o = interpolate(frame, [at, at + 6], [0, 1], clamp);
            const hl = w.startsWith('gölge') || w.startsWith('ağaç');
            return (
              <span key={`${si}-${wi}`} style={{opacity: o, color: hl ? GOLD : '#f3efe7', marginRight: 16, display: 'inline-block'}}>
                {si === 0 && wi === 0 ? '“' : ''}
                {w}
                {si === QUOTE.length - 1 && wi === seg.words.length - 1 ? '”' : ''}
              </span>
            );
          });
        })}
        <div style={{fontSize: 38, fontWeight: 700, color: '#bdb6a8', marginTop: 24, opacity: interpolate(frame, [F(45.3), F(45.7)], [0, 1], clamp)}}>— Warren Buffett</div>
      </div>
      {/* ağaç ve gölge */}
      <svg width={1080} height={560} style={{position: 'absolute', top: 820, left: 0}}>
        <ellipse cx={540} cy={470} rx={330 * shade} ry={44 * shade} fill="rgba(0,0,0,0.55)" />
        <line x1={120} x2={960} y1={470} y2={470} stroke={`${GOLD}55`} strokeWidth={3} />
        {/* gövde */}
        <rect x={528} y={470 - 230 * tree} width={24} height={230 * tree} rx={8} fill="#7a5a3a" />
        {/* taç */}
        {[
          [540, 220, 130],
          [440, 270, 95],
          [640, 270, 95],
          [500, 170, 90],
          [590, 175, 90],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={470 - (470 - y) * tree} r={r * Math.max(0, tree * 1.1 - 0.1)} fill={i % 2 ? '#4f7a45' : '#5f8f52'} opacity={0.95} />
        ))}
        {/* gölgede oturan kişi */}
        <g opacity={shade} transform="translate(640 400)">
          <circle cx={0} cy={0} r={16} fill="#f3efe7" />
          <path d="M0 16 L0 52 L28 52 M0 34 L22 30" stroke="#f3efe7" strokeWidth={8} strokeLinecap="round" fill="none" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 8: Veda ----------
const Farewell: React.FC = () => {
  const frame = useCurrentFrame() + S8;
  const end = interpolate(frame, [F(48.4), BUFFETT_FRAMES], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
      <Portrait size={560} zoom={interpolate(frame, [S8, BUFFETT_FRAMES], [1.04, 1.1], clamp)} />
      <Soft at={T.rip - S8} style={{marginTop: 50, textAlign: 'center'}}>
        <div style={{fontSize: 62, fontWeight: 700}}>Huzur içinde uyu,</div>
      </Soft>
      <Soft at={T.oracle - S8} style={{textAlign: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 900, color: GOLD}}>Omaha'nın Kahini</div>
      </Soft>
      {PHOTO_CREDIT && <div style={{position: 'absolute', bottom: 560, left: 0, right: 0, textAlign: 'center', fontSize: 20, color: '#8b8579'}}>Fotoğraf: {PHOTO_CREDIT}</div>}
      <AbsoluteFill style={{background: `rgba(0,0,0,${end})`}} />
    </AbsoluteFill>
  );
};

// ---------- Efektler (yumuşak) ----------
const SFX = (() => {
  const {L, add} = sfxBuilder();
  add(S2, 'whoosh', 0.2);
  add(T.y1942, 'click', 0.25);
  add(T.y1964, 'click', 0.25);
  add(T.berkshire, 'tring1', 0.25, 30);
  add(S3, 'whoosh', 0.2);
  add(T.roll, 'typing', 0.12, 45);
  add(T.roll + 45, 'tring3', 0.3, 30);
  add(S5, 'whoosh', 0.2);
  add(T.give, 'tring2', 0.22, 30);
  add(S6, 'whoosh', 0.2);
  add(T.letters, 'swoosh', 0.18);
  add(S7, 'whoosh', 0.2);
  add(T.tree, 'tring4', 0.22, 30);
  add(S8, 'whoosh', 0.2);
  return L;
})();

const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={from} durationInFrames={to - from}>
    <Fade dur={to - from}>{children}</Fade>
  </Sequence>
);

export const Buffett: React.FC = () => (
  <CalmBackground>
    <Audio src={staticFile('buffett-ses.mp3')} />
    <SfxTrack sfx={SFX} />
    <Scene from={S1} to={S2}><Opening /></Scene>
    <Scene from={S2} to={S3}><Timeline /></Scene>
    <Scene from={S3} to={S4}><Growth /></Scene>
    <Scene from={S4} to={S5}><Legend /></Scene>
    <Scene from={S5} to={S6}><Life /></Scene>
    <Scene from={S6} to={S7}><Letters /></Scene>
    <Scene from={S7} to={S8}><Quote /></Scene>
    <Sequence from={S8} durationInFrames={BUFFETT_FRAMES - S8}>
      <Farewell />
    </Sequence>
    <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 28, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: 2}}>@Mfdyatirim</div>
    <ProgressBar total={BUFFETT_FRAMES} />
    <WordCaptions lines={CAPTIONS} spoken={SPOKEN} />
  </CalmBackground>
);
