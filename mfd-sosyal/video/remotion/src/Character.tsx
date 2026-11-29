import React from 'react';
import {useCurrentFrame} from 'remotion';

export type Mood = 'happy' | 'cool' | 'tired' | 'shock';

const LOOKS = {
  ayse: {skin: '#f3c9a3', shade: '#e2b088', hair: '#4a2c1d', shirt: '#2fbf71', shirt2: '#24985a'},
  mehmet: {skin: '#e9b98f', shade: '#d39f74', hair: '#1d1a1a', shirt: '#3b8ff0', shirt2: '#2c6fc0'},
};

// Basit, düz tasarım karakter (göğüsten yukarısı). Göz kırpar, hafifçe sallanır.
export const Character: React.FC<{
  who: 'ayse' | 'mehmet';
  mood?: Mood;
  size?: number;
  crown?: boolean;
  blinkOffset?: number;
}> = ({who, mood = 'happy', size = 420, crown = false, blinkOffset = 0}) => {
  const frame = useCurrentFrame();
  const L = LOOKS[who];
  const cyc = (frame + blinkOffset) % 95;
  const blink = cyc < 4 ? Math.abs(cyc - 2) / 2 : 1;
  const bob = Math.sin((frame + blinkOffset) / 14) * 6;
  const sweatY = ((frame % 40) / 40) * 30;

  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{overflow: 'visible', transform: `translateY(${bob}px)`}}>
      {/* arka saç (Ayşe) */}
      {who === 'ayse' && (
        <path d="M78 190 Q70 60 200 55 Q330 60 322 190 L330 360 Q300 380 270 350 L130 350 Q100 380 70 360 Z" fill={L.hair} />
      )}
      {/* gövde */}
      <path d="M50 460 Q55 335 200 322 Q345 335 350 460 Z" fill={L.shirt} />
      <path d="M160 326 L200 380 L240 326 Z" fill={L.shirt2} />
      {/* boyun */}
      <rect x={172} y={262} width={56} height={70} rx={20} fill={L.shade} />
      {/* kulaklar */}
      <circle cx={102} cy={190} r={20} fill={L.shade} />
      <circle cx={298} cy={190} r={20} fill={L.shade} />
      {/* kafa */}
      <ellipse cx={200} cy={180} rx={100} ry={112} fill={L.skin} />
      {/* sakal gölgesi (Mehmet) */}
      {who === 'mehmet' && (
        <path d="M112 200 Q120 292 200 296 Q280 292 288 200 Q270 262 200 266 Q130 262 112 200 Z" fill={L.hair} opacity={0.28} />
      )}
      {/* ön saç */}
      {who === 'ayse' ? (
        <path d="M98 170 Q100 70 200 66 Q300 70 302 170 Q270 120 215 112 Q170 140 98 170 Z" fill={L.hair} />
      ) : (
        <path d="M100 160 Q96 62 200 60 Q306 62 300 160 Q290 112 250 104 Q200 92 150 104 Q110 112 100 160 Z" fill={L.hair} />
      )}
      {/* kaşlar */}
      <path
        d={mood === 'shock' ? 'M140 140 Q162 126 184 138' : mood === 'tired' ? 'M140 150 Q162 146 184 154' : 'M140 148 Q162 138 184 146'}
        stroke={L.hair}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={mood === 'shock' ? 'M216 138 Q238 126 260 140' : mood === 'tired' ? 'M216 154 Q238 146 260 150' : 'M216 146 Q238 138 260 148'}
        stroke={L.hair}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
      {/* gözler / gözlük */}
      {mood === 'cool' ? (
        <g>
          <rect x={128} y={168} width={66} height={42} rx={14} fill="#0b0d12" />
          <rect x={206} y={168} width={66} height={42} rx={14} fill="#0b0d12" />
          <rect x={190} y={180} width={20} height={7} fill="#0b0d12" />
          <rect x={140} y={175} width={22} height={8} rx={4} fill="#ffffff" opacity={0.35} />
          <rect x={218} y={175} width={22} height={8} rx={4} fill="#ffffff" opacity={0.35} />
        </g>
      ) : (
        <g>
          <ellipse cx={162} cy={188} rx={11} ry={(mood === 'shock' ? 16 : 13) * blink} fill="#1b1b1f" />
          <ellipse cx={238} cy={188} rx={11} ry={(mood === 'shock' ? 16 : 13) * blink} fill="#1b1b1f" />
          <circle cx={166} cy={183} r={3.5} fill="#fff" opacity={blink} />
          <circle cx={242} cy={183} r={3.5} fill="#fff" opacity={blink} />
        </g>
      )}
      {/* yanaklar */}
      <circle cx={140} cy={225} r={14} fill="#ff8a8a" opacity={who === 'ayse' ? 0.35 : 0.15} />
      <circle cx={260} cy={225} r={14} fill="#ff8a8a" opacity={who === 'ayse' ? 0.35 : 0.15} />
      {/* ağız */}
      {mood === 'shock' ? (
        <ellipse cx={200} cy={248} rx={16} ry={20} fill="#5a1f22" />
      ) : mood === 'tired' ? (
        <path d="M176 250 Q200 240 224 250" stroke="#5a1f22" strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M168 236 Q200 270 232 236 Z" fill="#5a1f22" />
      )}
      {/* ter damlası */}
      {mood === 'tired' && <path d={`M300 ${120 + sweatY} q14 22 0 30 q-14 -8 0 -30 Z`} fill="#7cc4ff" opacity={1 - sweatY / 40} />}
      {/* taç */}
      {crown && (
        <g transform="translate(130 -12)">
          <path d="M0 70 L10 10 L40 45 L70 0 L100 45 L130 10 L140 70 Z" fill="#f5c451" stroke="#c99a2a" strokeWidth={4} />
          <circle cx={70} cy={40} r={8} fill="#ff5a5f" />
        </g>
      )}
    </svg>
  );
};
