import type { ReactNode } from "react"

type Artwork = { background: string; scene: ReactNode }
const art = (background: string, scene: ReactNode): Artwork => ({ background, scene })

function Lettering({ children, fill, family = "sans-serif", size = 61, italic = false, weight = 700 }: {
  children: string; fill: string; family?: string; size?: number; italic?: boolean; weight?: number
}) {
  return <text x="120" y="98" textAnchor="middle" fontFamily={family} fontSize={size} fontStyle={italic ? "italic" : undefined} fontWeight={weight} fill={fill}>{children}</text>
}

function Poster({ paper, shadow, children }: { paper: string; shadow: string; children: ReactNode }) {
  return <>
    <path d="M86 24h83v121H86Z" fill={shadow} />
    <path d="M78 18h83v121H78Z" fill={paper} />
    <g transform="translate(78 18)">{children}</g>
  </>
}

const SERIF = "Georgia, serif"
const SCRIPT = "'Brush Script MT', 'Segoe Script', cursive"

export const DESIGN_STYLE_ART: Readonly<Partial<Record<string, Artwork>>> = {
  // Logo structure
  styleLogoText: art("#f2e9dc", <Lettering fill="#512f28" size={49}>Orsa</Lettering>),
  styleLogoSymbol: art("#223e44", <path d="M120 37 162 79 120 121 78 79Zm0 25-17 17 17 17 17-17Z" fill="#f3cf95" fillRule="evenodd" />),
  styleLogoTextSymbol: art("#e0eadd", <>
    <path d="M55 56h33L71 73l17 17H55Z" fill="#3c765e" />
    <text x="97" y="89" fontSize="37" fontFamily="sans-serif" fontWeight="700" fill="#244237">Orsa</text>
  </>),
  styleLogoEmblem: art("#50312b", <>
    <path d="M120 29 158 47v32c0 24-22 40-38 51-16-11-38-27-38-51V47Z" fill="#f0d4a0" />
    <path d="M120 40 148 54v24c0 18-14 31-28 41-14-10-28-23-28-41V54Z" fill="none" stroke="#50312b" strokeWidth="2" />
    <path d="m98 86 15-24 11 15 6-7 13 16Z" fill="#50312b" />
  </>),
  styleLogoMascot: art("#f2bc8b", <>
    <path d="m79 45 27 14q14-5 28 0l27-14-4 48-37 28-37-28Z" fill="#79362b" />
    <path d="m89 59 21 17 10 24 10-24 21-17-6 30-25 21-25-21Z" fill="#ffe7bb" />
    <path d="m96 79 10 3m28 0 10-3m-28 18h8" stroke="#552822" strokeWidth="4" strokeLinecap="round" />
  </>),
  styleLogoMonogram: art("#d9d2ef", <path d="M88 111V49h31q21 0 21 20t-21 20H96m25 0 23 22m-26 0V63h27q16 0 16 15t-16 15h-22" fill="none" stroke="#432d66" strokeWidth="6" strokeLinejoin="round" />),

  // Logo aesthetics
  styleLogoMinimal: art("#f2f0e9", <path d="M98 103V56h47m-47 47h47" fill="none" stroke="#292a26" strokeWidth="6" />),
  styleLogoLuxe: art("#282226", <>
    <path d="M120 35c3 28 19 42 43 45-24 4-40 18-43 45-3-27-19-41-43-45 24-3 40-17 43-45Z" fill="none" stroke="#cfab68" strokeWidth="2" />
    <Lettering fill="#f0cc86" family={SERIF} size={48} weight={400}>V</Lettering>
  </>),
  styleLogoModern: art("#d6edee", <path d="M77 101V60h29v16l28-16h29v41h-29V85l-28 16Z" fill="#215861" />),
  styleLogoPlayful: art("#f8ce90", <>
    <circle cx="91" cy="77" r="26" fill="#b44562" />
    <rect x="110" y="57" width="58" height="47" rx="20" transform="rotate(14 139 80)" fill="#624a8d" />
    <path d="M81 74h1m18-4h1m-16 14q7 6 13-1" fill="none" stroke="#fff0d3" strokeWidth="4" strokeLinecap="round" />
  </>),
  styleLogoBold: art("#541928", <path d="M75 53h46L99 75h28l-18 18H81l-17 17H40Zm70 0h53l-20 19h-31l-8 9h29l-30 29h-51Z" fill="#ff875e" />),
  styleLogoRetro: art("#d9a572", <>
    <ellipse cx="120" cy="80" rx="68" ry="36" fill="#8d4635" />
    <ellipse cx="120" cy="80" rx="61" ry="29" fill="none" stroke="#f9d5a0" strokeWidth="2" />
    <Lettering fill="#ffe2b0" family={SERIF} size={42} italic>R</Lettering>
  </>),
  styleLogoCraft: art("#e5dcc3", <>
    <path d="M89 105c-19-48 23-65 66-65 1 44-26 77-64 62" fill="#506947" />
    <path d="M79 119c17-21 35-42 61-59m-33 27-8-17m19 8 17 1" fill="none" stroke="#efdcb0" strokeWidth="3" strokeLinecap="round" />
  </>),
  styleLogoGeometric: art("#d9dbea", <>
    <path d="m120 36 44 25v40l-44 25-44-25V61Z" fill="#485e94" />
    <path d="m76 61 44 25 44-25m-44 25v40m-21-78 44 25" fill="none" stroke="#e3f0fc" strokeWidth="2.5" />
  </>),
  styleLogoTech: art("#182e3b", <path d="M76 100V66l22-16 22 15 22-15 22 16v34l-22 15-22-15-22 15Zm22-50v31l22 19 22-19V50m-44 31-22 19m66-19 22 19" fill="none" stroke="#8be5d1" strokeWidth="3" strokeLinejoin="round" />),
  styleLogoHandwritten: art("#e8ced1", <path d="M65 106c13-2 27-13 41-32 15-20 24-35 16-35-9 0-22 18-29 37-6 20-4 30 7 27 16-5 30-22 40-25 13-4 8 11 2 17 8-5 15-13 26-21m-63 40 59-11" fill="none" stroke="#733d53" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />),

  // Letterforms use the same characters so the treatment is easy to compare.
  styleLogoSerif: art("#e7ded1", <Lettering fill="#493126" family={SERIF}>Aa</Lettering>),
  styleLogoSans: art("#dbe6e8", <Lettering fill="#254853">Aa</Lettering>),
  styleLogoScript: art("#f2dce6", <Lettering fill="#76334e" family={SCRIPT} size={67} italic weight={400}>Aa</Lettering>),
  styleLogoDisplay: art("#432d5c", <>
    <g transform="translate(3 4)"><Lettering fill="#d37bc0" family="Impact, fantasy" size={64}>Aa</Lettering></g>
    <Lettering fill="#ffe3a0" family="Impact, fantasy" size={64}>Aa</Lettering>
  </>),

  // Flyer mockups share their paper footprint, not their composition.
  styleFlyersBold: art("#503551", <Poster paper="#ee654a" shadow="#302037">
    <path d="M0 0h83v30L0 73ZM0 91l83-42v42L23 121H0Z" fill="#542980" />
    <circle cx="61" cy="44" r="17" fill="#fbd864" />
    <path d="m10 73 63-29v8L10 82Zm0 16 45-20v6L10 95Z" fill="#fff3bf" />
  </Poster>),
  styleFlyersElegant: art("#554741", <Poster paper="#272326" shadow="#392d2a">
    <path d="M8 8h67v105H8Z" fill="none" stroke="#d4ad73" />
    <path d="M30 60V42a12 12 0 0 1 24 0v18Z" fill="none" stroke="#e1b77c" />
    <path d="M21 74h41M28 82h27m-22 13h17" stroke="#f5dcc1" strokeWidth="2" />
  </Poster>),
  styleFlyersTypo: art("#cdd5ea", <Poster paper="#f8eee2" shadow="#a6afcc">
    <text x="8" y="51" fontFamily="sans-serif" fontWeight="900" fontSize="38" fill="#27274c">AB</text>
    <text x="8" y="84" fontFamily="sans-serif" fontWeight="900" fontSize="38" fill="#27274c">CD</text>
    <path d="M10 96h62m-62 7h39" stroke="#95535a" strokeWidth="2" />
  </Poster>),
  styleFlyersRetro: art("#684639", <Poster paper="#f1cc94" shadow="#452d28">
    <path d="M8 10h67v101H8Z" fill="none" stroke="#9e4b37" />
    <circle cx="42" cy="55" r="22" fill="#b45c3e" />
    <path d="M14 60h56m-51 7h46m-36 7h27" stroke="#f1cc94" strokeWidth="2" />
    <path d="M20 23h44m-43 66h41m-33 7h25" stroke="#824332" strokeWidth="3" strokeLinecap="round" />
  </Poster>),
  styleFlyersIllustrated: art("#c0d8bf", <Poster paper="#e7eccb" shadow="#89a68c">
    <path d="M42 93V47m0 31c-23 1-23-20-23-20 14 0 23 7 23 20Zm0 5c19 0 22-18 22-18-12 0-22 7-22 18Z" fill="#3d694c" stroke="#3d694c" strokeWidth="2" />
    <path d="M42 48c-18-3-24-20-11-21 2-13 17-13 20 0 14 1 9 17-9 21Z" fill="#b75b53" />
    <path d="M18 102h48m-40 7h31" stroke="#526d53" strokeWidth="2" />
  </Poster>),
  styleFlyersPhoto: art("#bfc7c9", <Poster paper="#f1eae0" shadow="#879a9e">
    <path d="M7 7h69v78H7Z" fill="#9eafab" />
    <path d="M7 85V57l26-26 17 14 26-17v57Z" fill="#5b7778" />
    <path d="m7 74 26-15 17 9 26-8v25H7Z" fill="#304b56" />
    <circle cx="62" cy="23" r="7" fill="#f8d8af" />
    <path d="M8 95h55m-55 8h39m-39 7h26" stroke="#36464d" strokeWidth="3" />
  </Poster>),

  // Motion snapshots show spacing, direction and volume without autoplay.
  styleMotionFlat: art("#174d55", <>
    <circle cx="70" cy="78" r="26" fill="#f3bd71" />
    <rect x="97" y="49" width="56" height="58" rx="7" fill="#e07866" />
    <path d="m146 105 30-54 32 54Z" fill="#9ad9c1" />
  </>),
  styleMotionTypo: art("#402d58", <>
    <path d="M29 86h36M37 97h35m96-35h39m-43 12h29" stroke="#c495d8" strokeWidth="3" strokeLinecap="round" />
    <text x="121" y="98" textAnchor="middle" fill="#ffe1a7" fontFamily="sans-serif" fontWeight="900" fontSize="51" transform="rotate(-10 121 80)">Aa</text>
  </>),
  styleMotionThreed: art("#243959", <>
    <ellipse cx="120" cy="129" rx="62" ry="10" fill="#19273e" />
    <path d="m120 31 48 28-48 28-48-28Z" fill="#bde3ef" />
    <path d="m72 59 48 28v42l-48-27Z" fill="#7695d0" />
    <path d="m168 59-48 28v42l48-27Z" fill="#4a62a8" />
  </>),
  styleMotionHand: art("#f0dfbd", <>
    <path d="M40 94c26-11 39 11 68-3 25-12 9-40 32-45 16-3 36 2 56 24m-27-6 27 6-8-24" fill="none" stroke="#844d4c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50 106c23-3 37 5 58-4 11-5 14-12 15-22" fill="none" stroke="#aa765d" strokeWidth="2" strokeDasharray="5 5" />
  </>),
  styleMotionFast: art("#4b252c", <>
    <path d="m25 116 48-63h20l-48 63Zm36 0 48-63h30l-48 63Zm56 0 48-63h38l-48 63Z" fill="#f5804e" />
    <path d="M27 76h44m-60 14h42m115 18h46m-32-13h43" stroke="#ffcc8c" strokeWidth="3" strokeLinecap="round" />
  </>),
  styleMotionSmooth: art("#264751", <>
    <path d="M22 102c39 0 46-44 85-44 30 0 39 37 64 37 17 0 30-9 47-26" fill="none" stroke="#8fcebf" strokeWidth="3" strokeLinecap="round" />
    <path d="M22 113c39 0 50-36 85-36 34 0 39 29 64 29 17 0 30-9 47-26" fill="none" stroke="#548e91" strokeWidth="2" />
    <circle cx="107" cy="58" r="8" fill="#d8eee0" /><circle cx="171" cy="95" r="6" fill="#b8d7cf" />
  </>),

  // Generic creative briefs show finished layout directions rather than abstract swatches.
  styleGenericClean: art("#e6e9e3", <>
    <rect x="42" y="34" width="156" height="92" rx="5" fill="#faf8f0" />
    <circle cx="149" cy="81" r="27" fill="#c4d4c9" />
    <path d="M61 66h43m-43 12h32m-32 10h35" stroke="#526d60" strokeWidth="3" strokeLinecap="round" />
  </>),
  styleGenericBold: art("#412944", <>
    <path d="M37 38h166v84H37Z" fill="#ff8067" />
    <path d="m89 122 71-84h43v10l-59 74Z" fill="#f2c460" />
    <path d="M56 62h72v10H56Zm0 18h46v9H56Z" fill="#412944" />
  </>),
  styleGenericElegant: art("#41342e", <>
    <path d="M43 34h154v92H43Z" fill="#f2e2c9" />
    <path d="M50 41h140v78H50Z" fill="none" stroke="#ad814e" />
    <path d="M103 76h34m-24 9h14" stroke="#6f4b34" strokeWidth="2" strokeLinecap="round" />
    <path d="m120 56 5 5-5 5-5-5Z" fill="#9b713c" />
  </>),
  styleGenericPlayful: art("#efdabd", <>
    <rect x="43" y="34" width="154" height="92" rx="15" fill="#73578b" />
    <path d="M57 104c0-23 17-40 34-40 18 0 31 16 31 40Z" fill="#f0b26e" />
    <circle cx="150" cy="69" r="23" fill="#96d1b1" />
    <path d="m128 103 48-15" stroke="#f6d0df" strokeWidth="5" strokeLinecap="round" />
  </>),
  styleGenericVintage: art("#62483b", <>
    <path d="M43 36h154v88H43Z" fill="#edcca1" />
    <path d="M53 46h134v68H53Z" fill="none" stroke="#a45544" strokeWidth="2" strokeDasharray="4 3" />
    <path d="M77 66h86v27H77l6-13Z" fill="#934b3e" />
    <path d="M92 76h57m-44 7h31" stroke="#f1d6ad" strokeWidth="2" strokeLinecap="round" />
  </>),
  styleGenericTech: art("#152941", <>
    <rect x="39" y="35" width="162" height="90" rx="6" fill="#213b54" stroke="#749caa" strokeWidth="2" />
    <path d="M39 53h162m-109 0v72" stroke="#749caa" strokeWidth="2" />
    <path d="M53 70h25M53 80h18m-18 10h23m-23 10h16" stroke="#92dccc" strokeWidth="3" strokeLinecap="round" />
    <path d="m106 106 20-25 16 12 21-30 22 13" fill="none" stroke="#9be8db" strokeWidth="3" strokeLinejoin="round" />
  </>),
}
