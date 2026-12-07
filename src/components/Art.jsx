// Logo và minh họa vẽ bằng SVG – lấy cảm hứng từ biển Hải Tiến:
// mặt trời mọc trên biển, thuyền thúng của làng chài, rừng phi lao ven bờ.

export function Logo({ size = 36, light = false }) {
  const sea = light ? '#ffffff' : '#0E4D64'
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={light ? 'rgba(255,255,255,.12)' : '#0E4D64'} />
      <circle cx="20" cy="21" r="8" fill="#F2A541" />
      <rect x="6" y="21" width="28" height="13" fill={light ? 'transparent' : '#0E4D64'} />
      <path d="M7 24.5c3 0 3-2 6.5-2s3.5 2 6.5 2 3-2 6.5-2 3.5 2 6.5 2" stroke={light ? sea : '#7FD3DC'} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M9 29.5c2.6 0 2.6-1.6 5.5-1.6s2.9 1.6 5.5 1.6 2.6-1.6 5.5-1.6 2.9 1.6 5.5 1.6" stroke={light ? sea : '#ffffff'} strokeOpacity=".7" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/* Thuyền thúng nhìn nghiêng: thân tròn đan tre + người chèo */
function Coracle({ x, y, s = 1, rower = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="6" rx="34" ry="5" fill="#0A3344" opacity=".35" />
      <path d="M-30 -2 Q0 22 30 -2 Z" fill="#3B2A1E" />
      <path d="M-30 -2 Q0 6 30 -2" stroke="#6B4A2E" strokeWidth="3" fill="none" />
      <path d="M-22 4 Q0 14 22 4 M-14 9 Q0 15 14 9" stroke="#5A3D26" strokeWidth="1.2" fill="none" opacity=".8" />
      {rower && (
        <g>
          <circle cx="2" cy="-22" r="4.2" fill="#2A1D14" />
          <path d="M-3 -6 L0 -18 L5 -18 L8 -6 Z" fill="#2A1D14" />
          <path d="M-6 -24 Q2 -32 10 -24 Z" fill="#C9A66B" />
          <line x1="6" y1="-14" x2="34" y2="10" stroke="#2A1D14" strokeWidth="1.6" />
        </g>
      )}
    </g>
  )
}

/* Một cây phi lao: thân mảnh, tán rủ thành tầng */
function Casuarina({ x, y, h = 120, flip = false }) {
  const w = h * 0.34
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill="#163C36">
      <rect x="-2" y={-h} width="4" height={h} rx="2" fill="#1F2A24" />
      {[0, 1, 2, 3, 4].map((i) => {
        const yy = -h + i * h * 0.17
        const ww = w * (0.45 + i * 0.16)
        return <path key={i} d={`M0 ${yy} Q${ww} ${yy + h * 0.1} ${ww * 0.9} ${yy + h * 0.22} Q0 ${yy + h * 0.12} ${-ww * 0.85} ${yy + h * 0.22} Q${-ww} ${yy + h * 0.1} 0 ${yy} Z`} opacity={0.92 - i * 0.06} />
      })}
    </g>
  )
}

/* Cảnh bình minh trên biển Hải Tiến – nền của phần hero */
export function HeroScene() {
  return (
    <svg className="hero-art" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123E5A" />
          <stop offset=".45" stopColor="#3F7FA0" />
          <stop offset=".78" stopColor="#F3B874" />
          <stop offset="1" stopColor="#F7D3A1" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B8FA3" />
          <stop offset=".55" stopColor="#13607A" />
          <stop offset="1" stopColor="#0B4258" />
        </linearGradient>
        <radialGradient id="glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFE2AE" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFE2AE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9D3A6" />
          <stop offset="1" stopColor="#D8BC86" />
        </linearGradient>
      </defs>
      <rect width="1440" height="470" fill="url(#sky)" />
      <circle cx="1010" cy="462" r="230" fill="url(#glow)" />
      <circle className="sun" cx="1010" cy="468" r="74" fill="#FBC56B" />
      {/* mây mỏng */}
      <g fill="#FFE9C9" opacity=".55">
        <rect x="1120" y="250" width="200" height="6" rx="3" />
        <rect x="1200" y="330" width="210" height="6" rx="3" />
        <rect x="1060" y="378" width="120" height="5" rx="2.5" />
      </g>
      {/* đảo xa */}
      <path d="M1180 470 Q1240 438 1300 452 Q1350 440 1440 466 L1440 470 Z" fill="#2C5D73" opacity=".7" />
      <rect y="468" width="1440" height="292" fill="url(#sea)" />
      {/* vệt nắng trên mặt nước */}
      <g fill="#FFD48A">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={1010 - (60 - i * 4) - (i % 2) * 14} y={482 + i * 22} width={(120 - i * 8) + (i % 2) * 28} height={4} rx="2" opacity={0.8 - i * 0.08} />
        ))}
      </g>
      {/* sóng */}
      <g stroke="#9BE0E6" strokeWidth="2" fill="none" opacity=".35" strokeLinecap="round">
        <path d="M80 540 q30 -8 60 0 t60 0" /><path d="M420 590 q30 -8 60 0 t60 0" /><path d="M260 640 q30 -8 60 0 t60 0" />
        <path d="M640 560 q30 -8 60 0 t60 0" /><path d="M1220 610 q30 -8 60 0 t60 0" />
      </g>
      <Coracle x={760} y={548} s={0.9} />
      <Coracle x={1250} y={530} s={0.6} />
      <Coracle x={560} y={612} s={1.2} rower={false} />
      {/* bờ cát và phi lao phía trước */}
      <path d="M0 700 Q260 650 560 690 T1100 682 T1440 664 L1440 760 L0 760 Z" fill="url(#sand)" />
      <path d="M0 708 Q260 660 560 698 T1100 690 T1440 672" stroke="#FFFFFF" strokeOpacity=".5" strokeWidth="3" fill="none" />
      <Casuarina x={1330} y={716} h={210} />
      <Casuarina x={1400} y={720} h={250} flip />
      <Casuarina x={1250} y={708} h={150} />
      <Casuarina x={60} y={724} h={170} flip />
    </svg>
  )
}

/* Minh họa từng hạng phòng: cửa sổ nhìn ra phố hoặc biển */
export function RoomArt({ type }) {
  const seaView = /biển/i.test(type.view)
  const big = type.capacity >= 3
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="room-art" aria-hidden="true">
      <rect width="320" height="180" fill="#EAF2F1" />
      {/* cửa sổ */}
      <rect x="150" y="18" width="150" height="96" rx="6" fill={seaView ? '#8CC9D3' : '#C9DDE3'} />
      {seaView ? (
        <g>
          <rect x="150" y="66" width="150" height="48" fill="#2B8FA3" />
          <circle cx="255" cy="66" r="14" fill="#F7C46C" />
          <rect x="150" y="62" width="150" height="5" fill="#F3D7A5" opacity=".6" />
        </g>
      ) : (
        <g fill="#9DB8C1">
          <rect x="160" y="54" width="26" height="60" /><rect x="192" y="40" width="30" height="74" /><rect x="230" y="62" width="22" height="52" /><rect x="258" y="48" width="34" height="66" />
        </g>
      )}
      <rect x="150" y="18" width="150" height="96" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="6" />
      <line x1="225" y1="18" x2="225" y2="114" stroke="#FFFFFF" strokeWidth="4" />
      {/* rèm */}
      <path d="M140 12 Q150 60 142 120 L128 120 Q136 60 128 12 Z" fill={type.color} opacity=".85" />
      {/* giường */}
      <rect x="18" y="104" width={big ? 250 : 200} height="44" rx="8" fill="#FFFFFF" />
      <rect x="18" y="128" width={big ? 250 : 200} height="22" rx="6" fill={type.color} opacity=".9" />
      <rect x="10" y="78" width="14" height="76" rx="4" fill="#5B4636" />
      <rect x="30" y="94" width="46" height="18" rx="7" fill="#F4F7F7" stroke="#D9E3E3" />
      {(big || /2 giường/.test(type.beds)) && <rect x="84" y="94" width="46" height="18" rx="7" fill="#F4F7F7" stroke="#D9E3E3" />}
      <rect y="154" width="320" height="26" fill="#D9C7A7" />
    </svg>
  )
}
