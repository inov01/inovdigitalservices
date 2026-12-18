// Original generated artwork used until the admin uploads a real image for a style card.
function hash(text: string) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export default function StyleArt({ seed }: { seed: string }) {
  const h = hash(seed)
  const hue = h % 360
  const a = `hsl(${hue} 70% 55%)`
  const b = `hsl(${(hue + 40) % 360} 75% 38%)`
  const c = `hsl(${(hue + 190) % 360} 80% 82%)`
  const shape = h % 3
  return (
    <svg viewBox="0 0 120 80" role="img" aria-hidden="true" style={{ width: "100%", height: "100%", display: "block" }} preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={`g${h}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="120" height="80" fill={`url(#g${h})`} />
      {shape === 0 && <><circle cx={30 + (h % 40)} cy="40" r="26" fill={c} opacity=".85" /><rect x="62" y="20" width="36" height="36" rx="6" fill="#fff" opacity=".25" /></>}
      {shape === 1 && <><path d="M0 62 Q30 30 60 55 T120 40 V80 H0Z" fill={c} opacity=".8" /><circle cx="90" cy="22" r="10" fill="#fff" opacity=".5" /></>}
      {shape === 2 && <><rect x="18" y="16" width="44" height="44" rx="22" fill={c} opacity=".85" /><rect x="52" y="30" width="50" height="14" rx="7" fill="#fff" opacity=".35" /><rect x="52" y="50" width="34" height="8" rx="4" fill="#fff" opacity=".25" /></>}
    </svg>
  )
}
