import { useId, type ReactNode } from "react"
import { DESIGN_STYLE_ART } from "./DesignStyleArt"

// Video style thumbnails use distinct palettes and framing, like six sample shots.
const VIDEO_SHOTS: Readonly<Partial<Record<string, ReactNode>>> = {
  styleVideoDynamic: <>
    <rect width="240" height="160" fill="#261616" />
    <path d="M-30 157 150 0h63L34 160ZM114 160 240 49v25L142 160Z" fill="#52302b" />
    <path d="m24 107 52-46h29l-53 46Zm4 22 27-24h20l-28 24ZM145 41l26-23h33l-26 23Z" fill="#ef8f70" />
    <path d="m82 128 76-67h31l-76 67Z" fill="#ff692e" />
    <path d="m105 100 53-51h-32l32-32h36l-39 40h32l-56 55Z" fill="#ffd8b3" />
    <path d="m148 144 67-60m-38 54 31-27M11 78l20-18" fill="none" stroke="#ff966e" strokeWidth="3" strokeLinecap="round" />
  </>,
  styleVideoCinema: <>
    <rect width="240" height="160" fill="#0e151c" />
    <rect y="15" width="240" height="130" fill="#244451" />
    <path d="M0 64h240v64H0Z" fill="#b26854" />
    <circle cx="163" cy="68" r="27" fill="#ffbd8c" />
    <path d="m0 108 35-31 29 16 31-22 37 35 20-14 22 11 28-21 38 30v33H0Z" fill="#31515a" />
    <path d="m0 109 28-9 37 25 33 4 30-8 41 1 30-14 41 4v33H0Z" fill="#142934" />
    <path d="M147 145h-42l24-17 16-8-6 9Z" fill="#d9896a" />
  </>,
  styleVideoClean: <>
    <rect width="240" height="160" fill="#eae5db" />
    <circle cx="120" cy="77" r="54" fill="#f9f5ed" />
    <ellipse cx="120" cy="121" rx="51" ry="9" fill="#d8cfc1" />
    <path d="M85 118h70v11H85Z" fill="#a49e8f" />
    <rect x="105" y="58" width="30" height="61" rx="6" fill="#72877d" />
    <path d="M105 79h30v21h-30Z" fill="#dee5dc" />
    <rect x="111" y="45" width="18" height="14" rx="3" fill="#405e53" />
    <path d="M114 85h12m-12 5h7" stroke="#507064" strokeWidth="2" strokeLinecap="round" />
  </>,
  styleVideoSocial: <>
    <rect width="240" height="160" fill="#301b49" />
    <g transform="rotate(-12 86 86)">
      <rect x="46" y="35" width="67" height="91" rx="10" fill="#572d83" stroke="#b991ef" strokeWidth="2" />
      <path d="m55 101 21-33 25 18v24H55Z" fill="#b991ef" />
    </g>
    <g transform="rotate(9 137 79)">
      <rect x="101" y="18" width="69" height="124" rx="12" fill="#1c122b" stroke="#f4c8ff" strokeWidth="2" />
      <rect x="108" y="26" width="55" height="104" rx="7" fill="#db68b6" />
      <path d="M108 63c29-30 40 15 55-6v64h-55Z" fill="#9b4ce0" />
      <path d="m128 65 19 11-19 11Z" fill="#fff0ff" />
      <path d="M116 111h33m-33 8h19" stroke="#fff0ff" strokeWidth="3" strokeLinecap="round" />
    </g>
    <rect x="159" y="47" width="36" height="25" rx="8" fill="#f6ccff" />
    <path d="M177 65c-5-3-8-5-8-8 0-4 5-5 8-1 3-4 8-3 8 1 0 3-3 5-8 8Z" fill="#78386e" />
  </>,
  styleVideoCorporate: <>
    <rect width="240" height="160" fill="#182b40" />
    <path d="M27 24h186v105H27Z" fill="#91aebd" />
    <path d="M30 127V76h22v-9h19v23h18V51h33v76Zm97 0V82h14V64h37v17h23v46Z" fill="#52728a" />
    <path d="M27 24h186v105H27ZM87 24v105m65-105v105" fill="none" stroke="#253d53" strokeWidth="4" />
    <path d="M0 160v-8l55-38h130l55 38v8Z" fill="#2e5069" />
    <path d="M83 116h32l10 14H68Zm53 0h28l12 14h-39Z" fill="#d7e6ec" />
    <path d="m56 114 129 0 55 38H0Z" fill="none" stroke="#7297aa" strokeWidth="2" />
  </>,
  styleVideoDocumentary: <>
    <rect width="240" height="160" fill="#2d3027" />
    <path d="M26 20h188v120H26Z" fill="#756b50" />
    <path d="M28 113h184v27H28Z" fill="#4e4f38" />
    <path d="M151 22h61v87h-61Z" fill="#c9b986" />
    <path d="M151 23v86m31-86v86m-31-43h61" fill="none" stroke="#62583b" strokeWidth="4" />
    <path d="M55 139c2-29 16-39 38-44h15c28 4 37 19 40 44Z" fill="#354439" />
    <path d="M89 86h22v17l-11 9-12-8Z" fill="#af7353" />
    <path d="M82 67c0-16 11-24 23-23 16 2 20 15 18 28-2 14-8 24-20 23-12-1-21-13-21-28Z" fill="#ce9670" />
    <path d="M82 73c-8-11-4-33 15-35 14-3 27 5 29 18-7-1-13-4-18-9-5 9-14 12-21 13l-1 15Z" fill="#292921" />
    <path d="m193 139-36-36" stroke="#252a24" strokeWidth="5" strokeLinecap="round" />
    <rect x="144" y="93" width="21" height="9" rx="4.5" transform="rotate(34 144 93)" fill="#222722" />
    <path d="M43 48V36h13m128 0h13v12m-154 66v12h13m128 0h13v-12" fill="none" stroke="#f4e4b7" strokeWidth="2" />
  </>,
}

// Generic fallback for other style cards with no custom media.
function hash(text: string) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export default function StyleArt({ seed }: { seed: string }) {
  const gradientId = useId()
  const design = DESIGN_STYLE_ART[seed]
  if (design) {
    return (
      <svg viewBox="0 0 240 160" className="block size-full" aria-hidden="true">
        <rect width="240" height="160" fill={design.background} />
        {design.scene}
      </svg>
    )
  }
  const shot = VIDEO_SHOTS[seed]
  if (shot) {
    return <svg viewBox="0 0 240 160" className="block size-full" aria-hidden="true">{shot}</svg>
  }
  const h = hash(seed)
  const hue = h % 360
  const a = `hsl(${hue} 70% 55%)`
  const b = `hsl(${(hue + 40) % 360} 75% 38%)`
  const c = `hsl(${(hue + 190) % 360} 80% 82%)`
  const shape = h % 3
  return (
    <svg viewBox="0 0 120 80" role="img" aria-hidden="true" style={{ width: "100%", height: "100%", display: "block" }} preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="120" height="80" fill={`url(#${gradientId})`} />
      {shape === 0 && <><circle cx={30 + (h % 40)} cy="40" r="26" fill={c} opacity=".85" /><rect x="62" y="20" width="36" height="36" rx="6" fill="#fff" opacity=".25" /></>}
      {shape === 1 && <><path d="M0 62 Q30 30 60 55 T120 40 V80 H0Z" fill={c} opacity=".8" /><circle cx="90" cy="22" r="10" fill="#fff" opacity=".5" /></>}
      {shape === 2 && <><rect x="18" y="16" width="44" height="44" rx="22" fill={c} opacity=".85" /><rect x="52" y="30" width="50" height="14" rx="7" fill="#fff" opacity=".35" /><rect x="52" y="50" width="34" height="8" rx="4" fill="#fff" opacity=".25" /></>}
    </svg>
  )
}
