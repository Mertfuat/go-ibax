import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Tüm videolarda ortak görsel kimlik. Renkleri buradan değiştir, hepsi güncellenir.
export const C = {
  bg: '#07090d',
  bg2: '#0e131b',
  grid: 'rgba(255,255,255,0.05)',
  text: '#f2f4f7',
  muted: '#8b95a5',
  accent: '#3ddc84', // yeşil
  down: '#ff5a5f', // kırmızı
  gold: '#f5c451',
  blue: '#4da3ff',
};

export const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export const fmtTL = (v: number) =>
  v.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' TL';

export const fmtPct = (v: number, d = 1) =>
  '%' + v.toLocaleString('tr-TR', {minimumFractionDigits: d, maximumFractionDigits: d});

// Yaylı giriş animasyonu (0 -> 1)
export const useIn = (delay = 0, damping = 18) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.8}});
};

export const Background: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.4) % 80;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT, color: C.text}}>
      {/* hafif hareket eden ızgara */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `0 ${drift}px`,
        }}
      />
      {/* üstte ve altta yumuşak ışık */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(61,220,132,0.12), transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(77,163,255,0.10), transparent 50%)',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

// Sessiz izleyenler için alt yazı. Seslendirme metniyle aynı olmalı.
export const Caption: React.FC<{lines: {from: number; to: number; text: string}[]}> = ({lines}) => {
  const frame = useCurrentFrame();
  const cur = lines.find((l) => frame >= l.from && frame < l.to);
  if (!cur) return null;
  const o = interpolate(frame, [cur.from, cur.from + 6, cur.to - 6, cur.to], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 250,
        left: 70,
        right: 70,
        textAlign: 'center',
        opacity: o,
        fontSize: 46,
        fontWeight: 600,
        lineHeight: 1.3,
        padding: '22px 30px',
        background: 'rgba(0,0,0,0.55)',
        borderRadius: 22,
        backdropFilter: 'blur(6px)',
      }}
    >
      {cur.text}
    </div>
  );
};

export const Brand: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 90,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontSize: 34,
      fontWeight: 700,
      letterSpacing: 2,
      color: C.muted,
    }}
  >
    @Mfdyatirim
  </div>
);

export const Kicker: React.FC<{children: React.ReactNode; delay?: number; color?: string}> = ({
  children,
  delay = 0,
  color = C.accent,
}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        fontSize: 40,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: 4,
        color,
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const Title: React.FC<{children: React.ReactNode; delay?: number; size?: number}> = ({
  children,
  delay = 0,
  size = 84,
}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.1,
        letterSpacing: -1.5,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      {children}
    </div>
  );
};
