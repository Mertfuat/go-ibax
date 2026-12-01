import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';

/* Reels/TikTok videoları için ortak parçalar. Yeni videolar bunları kullanır. */

export const FPS = 30;
export const F = (sec: number) => Math.round(sec * FPS);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type CaptionLine = {from: number; to: number; text: string};
export type Sfx = {f: number; src: string; v: number; d: number};

export const usePop = (delay: number, damping = 11) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 180, mass: 0.7}});
};

// Sahne içinde yavaş yakınlaşma + giriş/çıkış solması
export const Zoom: React.FC<{children: React.ReactNode; dur: number; from?: number; to?: number}> = ({children, dur, from = 1, to = 1.05}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], clamp);
  const o = interpolate(frame, [0, 5, dur - 5, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{transform: `scale(${s})`, opacity: o}}>{children}</AbsoluteFill>;
};

// Sarsıntı (vurucu anlar için)
export const useShake = (at: number, len = 10, amp = 14) => {
  const frame = useCurrentFrame();
  return frame >= at && frame < at + len ? Math.sin((frame - at) * 2.6) * amp * (1 - (frame - at) / len) : 0;
};

/*
  TikTok tarzı alt yazı. Ekranda rakam ("%50") yazıp sesteki okunuşa göre zamanlamak için
  spoken haritası kullanılır: {"%50": "yüzde elli"}.
*/
export const WordCaptions: React.FC<{lines: CaptionLine[]; spoken?: Record<string, string>; top?: number}> = ({lines, spoken = {}, top = 1440}) => {
  const frame = useCurrentFrame();
  const line = lines.find((l) => frame >= l.from && frame < l.to);
  if (!line) return null;
  const words = line.text.split(' ');
  const weights = words.map((w) => (spoken[w.replace(/[.,?!]+$/, '')] ?? w).length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  const span = line.to - line.from;
  let acc = 0;
  const starts = weights.map((w) => {
    const s = line.from + (acc / total) * span;
    acc += w;
    return s;
  });
  let cur = 0;
  for (let i = 0; i < words.length; i++) if (frame >= starts[i]) cur = i;
  const n = Math.ceil(words.length / 4);
  const base = Math.floor(words.length / n);
  const extra = words.length % n;
  const bounds: number[] = [0];
  for (let k = 0; k < n; k++) bounds.push(bounds[k] + base + (k >= n - extra ? 1 : 0));
  let chunk = 0;
  while (cur >= bounds[chunk + 1]) chunk++;
  const shown = words.slice(bounds[chunk], bounds[chunk + 1]);
  const chunkStart = starts[bounds[chunk]];
  const pop = interpolate(frame, [chunkStart, chunkStart + 5], [0.85, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 60,
        right: 60,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 74,
        fontWeight: 900,
        lineHeight: 1.15,
        letterSpacing: -1,
        transform: `scale(${pop})`,
        textShadow: '0 6px 0 rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8)',
        WebkitTextStroke: '3px #000',
        paintOrder: 'stroke fill',
      }}
    >
      {shown.map((w, i) => {
        const idx = bounds[chunk] + i;
        const active = idx === cur;
        return (
          <span key={idx} style={{color: active ? C.gold : '#fff', display: 'inline-block', margin: '0 16px', transform: active ? 'scale(1.06)' : 'none'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const ProgressBar: React.FC<{total: number}> = ({total}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 10, background: 'rgba(255,255,255,0.08)'}}>
      <div style={{width: `${(frame / total) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.accent}, ${C.gold})`}} />
    </div>
  );
};

export const Handle: React.FC = () => (
  <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 30, fontWeight: 800, color: 'rgba(255,255,255,0.45)', letterSpacing: 2}}>
    @Mfdyatirim
  </div>
);

export const Tag: React.FC<{children: React.ReactNode; color: string; delay: number; big?: boolean; dark?: boolean}> = ({children, color, delay, big, dark = true}) => {
  const p = usePop(delay);
  return (
    <div
      style={{
        display: 'inline-block',
        padding: big ? '18px 34px' : '12px 26px',
        borderRadius: 24,
        background: color,
        color: dark ? '#06110b' : '#fff',
        fontSize: big ? 64 : 44,
        fontWeight: 900,
        letterSpacing: -1,
        transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
        boxShadow: `0 10px 40px ${color}66`,
      }}
    >
      {children}
    </div>
  );
};

// Efekt kanalı. Dosyalar public/sfx altında: pop, swoosh, whoosh, click, click2, notify, riser, typing
export const SfxTrack: React.FC<{sfx: Sfx[]}> = ({sfx}) => (
  <>
    {sfx.map((x, i) => (
      <Sequence key={i} from={x.f} durationInFrames={x.d}>
        <Audio src={staticFile(`sfx/${x.src}.wav`)} volume={x.v} />
      </Sequence>
    ))}
  </>
);

export const sfxBuilder = () => {
  const L: Sfx[] = [];
  const add = (f: number, src: string, v = 0.4, d = 60) => L.push({f: Math.max(0, Math.round(f)), src, v, d});
  return {L, add};
};

export const RISER_FRAMES = 56; // riser.wav 1,88 sn, sonunda zirve
