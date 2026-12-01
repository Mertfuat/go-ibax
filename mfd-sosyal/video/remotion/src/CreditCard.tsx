import React from 'react';
import {useCurrentFrame} from 'remotion';

// Markasız, genel kredi kartı görseli. Gerçek banka veya kart ağı logosu kullanmaz.
export const CreditCard: React.FC<{
  width?: number;
  name?: string;
  tint?: 'blue' | 'red';
  danger?: number; // 0-1: kırmızı parıltı
  balance?: string;
}> = ({width = 760, name = 'MEHMET', tint = 'blue', danger = 0, balance}) => {
  const frame = useCurrentFrame();
  const h = width * 0.63;
  const k = width / 760;
  const shine = ((frame * 6) % 1600) - 400;
  const bg =
    tint === 'red'
      ? 'linear-gradient(135deg, #5a0d16 0%, #b3202f 55%, #ff5a5f 100%)'
      : 'linear-gradient(135deg, #0c1a3a 0%, #1f3f8f 50%, #4da3ff 100%)';
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: h,
        borderRadius: 40 * k,
        background: bg,
        overflow: 'hidden',
        boxShadow: `0 ${30 * k}px ${80 * k}px rgba(0,0,0,0.6), 0 0 ${120 * danger}px rgba(255,90,95,${0.9 * danger})`,
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#fff',
      }}
    >
      {/* desen */}
      <div style={{position: 'absolute', right: -120 * k, top: -140 * k, width: 520 * k, height: 520 * k, borderRadius: '50%', background: 'rgba(255,255,255,0.08)'}} />
      <div style={{position: 'absolute', right: 60 * k, bottom: -260 * k, width: 480 * k, height: 480 * k, borderRadius: '50%', background: 'rgba(255,255,255,0.06)'}} />
      {/* parlama */}
      <div style={{position: 'absolute', top: -100, left: shine * k, width: 140 * k, height: h + 200, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)', transform: 'rotate(20deg)'}} />
      {/* çip */}
      <div style={{position: 'absolute', left: 64 * k, top: 120 * k, width: 110 * k, height: 84 * k, borderRadius: 16 * k, background: 'linear-gradient(135deg, #f7dc8b, #c9a24a)', boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.15)'}}>
        <div style={{position: 'absolute', left: '33%', top: 0, bottom: 0, width: 2 * k, background: 'rgba(0,0,0,0.25)'}} />
        <div style={{position: 'absolute', left: '66%', top: 0, bottom: 0, width: 2 * k, background: 'rgba(0,0,0,0.25)'}} />
        <div style={{position: 'absolute', top: '50%', left: 0, right: 0, height: 2 * k, background: 'rgba(0,0,0,0.25)'}} />
      </div>
      {/* temassız */}
      <svg width={70 * k} height={70 * k} viewBox="0 0 70 70" style={{position: 'absolute', left: 200 * k, top: 128 * k}}>
        {[14, 26, 38].map((r) => (
          <path key={r} d={`M ${20} ${35 - r * 0.7} A ${r} ${r} 0 0 1 ${20} ${35 + r * 0.7}`} stroke="rgba(255,255,255,0.8)" strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </svg>
      <div style={{position: 'absolute', right: 56 * k, top: 48 * k, fontSize: 40 * k, fontWeight: 900, letterSpacing: 2, opacity: 0.9}}>KREDİ KARTI</div>
      <div style={{position: 'absolute', left: 64 * k, top: 250 * k, fontSize: 54 * k, fontWeight: 700, letterSpacing: 6 * k, fontVariantNumeric: 'tabular-nums'}}>
        •••• •••• •••• 2026
      </div>
      <div style={{position: 'absolute', left: 64 * k, bottom: 52 * k, fontSize: 34 * k, fontWeight: 800, letterSpacing: 3}}>{name}</div>
      {balance && (
        <div style={{position: 'absolute', right: 56 * k, bottom: 46 * k, textAlign: 'right'}}>
          <div style={{fontSize: 24 * k, fontWeight: 700, opacity: 0.8}}>BORÇ</div>
          <div style={{fontSize: 52 * k, fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>{balance}</div>
        </div>
      )}
    </div>
  );
};
