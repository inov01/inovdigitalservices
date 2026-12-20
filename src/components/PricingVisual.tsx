import type { ReactNode } from "react"
import type { PricingService } from "../data/services"

function Sheet({ x = 66, y = 19, w = 58, h = 80, paper = "#f4e6d0", children }: {
  x?: number; y?: number; w?: number; h?: number; paper?: string; children: ReactNode
}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="4" y="4" width={w} height={h} rx="3" fill="#151a22" opacity=".34" />
    <rect width={w} height={h} rx="3" fill={paper} />
    {children}
  </g>
}

function Screen({ children }: { children: ReactNode }) {
  return <>
    <rect x="29" y="19" width="134" height="82" rx="8" fill="#111c2b" />
    <rect x="34" y="24" width="124" height="72" rx="4" fill="#ecf0eb" />
    <path d="M35 34h122" stroke="#99a8aa" />
    <path d="M40 29h2m3 0h2m3 0h2" stroke="#657d85" strokeWidth="2" strokeLinecap="round" />
    <g transform="translate(34 34)">{children}</g>
  </>
}

const PLAY = <path d="m92 43 16 10-16 10Z" fill="#ffe4ac" />
const WAVE = <path d="M0 56 39 24l20 16 29-27 40 38v15H0Z" fill="#56747a" />
const MARK = <path d="m0 22 14-22 14 22-14-5Z" fill="currentColor" />
const BRAND_MARK = <path d="M0 15C0 7 7 0 15 0h13v13c0 8-7 15-15 15H0Zm7 6h6c4 0 8-4 8-8V7h-6c-4 0-8 4-8 8Z" fill="currentColor" fillRule="evenodd" />
const rules = (w: number, color: string) => <path d={`M0 0h${w} M0 7h${w - 8} M0 14h${w - 4}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
const maquette = (background: string, scene: ReactNode) => ({ background, scene })

const MAQUETTES: Partial<Record<number, ReturnType<typeof maquette>>> = {
  1: maquette("#edd3bb", <>
    <g transform="rotate(-9 77 63)">
      <Sheet x={26} y={37} w={101} h={57} paper="#432b36">
        <g transform="translate(13 14)" color="#ffb47d">{BRAND_MARK}</g>
        <path d="M50 22h35v5H50Zm0 10h24v3H50Z" fill="#fbe5cd" />
      </Sheet>
    </g>
    <Sheet x={123} y={18} w={43} h={80} paper="#432b36">
      <rect x="4" y="5" width="35" height="67" rx="2" fill="#faf0dd" />
      <path d="M4 54c14-14 25-8 35-18v34H4Z" fill="#e9a071" />
      <g transform="translate(14 15) scale(.55)" color="#432b36">{BRAND_MARK}</g>
      <path d="M11 39h21v3H11Zm0 6h12v2H11Z" fill="#432b36" />
    </Sheet>
  </>),
  2: maquette("#efe6d8", <><circle cx="96" cy="60" r="38" fill="#294d4c" /><g transform="translate(76 39) scale(1.5)" color="#ffd8a4">{BRAND_MARK}</g></>),
  3: maquette("#302942", <>
    <path d="M24 49h45m-32 9h27m58 14h46m-37 9h20" stroke="#a994bd" strokeWidth="3" strokeLinecap="round" />
    <circle cx="96" cy="60" r="32" fill="none" stroke="#e68c62" strokeWidth="2" strokeDasharray="5 5" />
    <g transform="translate(75 42) scale(1.5)" color="#ffd193">{MARK}</g>
  </>),
  4: maquette("#253545", <>
    <rect x="32" y="15" width="128" height="70" rx="6" fill="#a26969" />
    <circle cx="128" cy="37" r="13" fill="#f2ac77" />
    <g transform="translate(32 19)">{WAVE}</g>{PLAY}
    <path d="M34 91h45v11H34Zm49 0h43v11H83Zm47 0h28v11h-28Z" fill="#edd6b4" />
    <path d="M107 86v20" stroke="#fa875f" strokeWidth="2" />
  </>),
  5: maquette("#32486a", <>
    <path d="m94 20 36 20-36 23-36-23Z" fill="#bddcea" />
    <path d="m58 40 36 23v35L58 76Z" fill="#7d9dc6" />
    <path d="m130 40-36 23v35l36-22Z" fill="#566fb0" />
    <path d="M34 72c0-18 25-28 54-31 37-4 70 5 70 23s-33 34-72 35" fill="none" stroke="#ffd08a" strokeWidth="2" />
    <circle cx="149" cy="78" r="6" fill="#ffd08a" />
  </>),
  6: maquette("#49665b", <><path d="M54 47q0-8 10-8h43q10 0 10 8v47H54Z" fill="#c4804e" /><rect x="57" y="30" width="57" height="11" rx="3" fill="#f0d59c" /><path d="M54 54h63v28H54Z" fill="#f8e5bf" /><circle cx="86" cy="67" r="10" fill="#bb6349" /><path d="m125 44 23 8v44l-23-8Z" fill="#d9aa65" /></>),
  7: maquette("#714757", <><path d="M33 35h126v51H33Z" fill="#f5dec2" /><circle cx="69" cy="60" r="16" fill="#da896c" /><path d="M97 46h44m-44 9h32m-32 9h37m-30 8v7m4-7v7m5-7v7m4-7v7m5-7v7m4-7v7m3-7v7" stroke="#714757" strokeWidth="2" /></>),
  9: maquette("#544468", <Sheet x={61} y={16} w={70} h={86} paper="#f3d5aa"><circle cx="46" cy="29" r="17" fill="#dc765c" /><path d="M0 53 70 23v40L0 82Z" fill="#6f5590" /><path d="M12 63h45m-45 8h29m-29 8h19" stroke="#fee8bf" strokeWidth="3" /></Sheet>),
  10: maquette("#554067", <><Sheet x={71} y={25} w={67} h={67} paper="#dd8caa"><circle cx="36" cy="30" r="18" fill="#77569b" /><path d="M13 54h41" stroke="#3c2f5a" strokeWidth="4" /></Sheet><Sheet x={47} y={40} w={33} h={58} paper="#f0d9ee"><circle cx="16" cy="24" r="10" fill="#aa6faf" /><path d="M8 44h18" stroke="#77569b" strokeWidth="3" /></Sheet></>),
  12: maquette("#5c4842", <>
    <Sheet x={46} y={33} w={87} h={43} paper="#e8bc88">
      <path d="M0 36 47 9h40v34H0Z" fill="#784938" />
      <path d="M11 15h34m-34 7h22" stroke="#613d34" strokeWidth="3" />
    </Sheet>
    <Sheet x={112} y={19} w={35} h={84} paper="#ead3a6">
      <path d="M0 63 35 33v51H0Z" fill="#a25940" />
      <path d="M7 15h21M7 21h16M-5 85h45" stroke="#563a34" strokeWidth="3" />
    </Sheet>
  </>),
  13: maquette("#38565c", <Sheet x={44} y={19} w={104} h={82} paper="#dcebe2">
    <circle cx="30" cy="40" r="16" fill="#81ac94" />
    <path d="M30 24v16l13 10a16 16 0 0 0-13-26Z" fill="#325c5d" />
    <path d="M55 61V47h8v14Zm13 0V34h8v27Zm13 0V25h8v36Z" fill="#447d78" />
    <path d="M14 14h56m-56 55h72" stroke="#829d90" strokeWidth="3" />
  </Sheet>),
  14: maquette("#483751", <>
    <Sheet x={52} y={27} w={105} h={60} paper="#9577a8"><path d="M17 14h64m-64 9h49m-49 9h37" stroke="#ebdaf2" strokeWidth="3" /></Sheet>
    <Sheet x={33} y={39} w={105} h={60} paper="#eadcef">
      <path d="M0 0h37v60H0Z" fill="#644d80" />
      <path d="M47 17h43m-43 8h35m-35 8h28" stroke="#755d83" strokeWidth="3" />
      <circle cx="19" cy="30" r="10" fill="#d7a6bc" />
    </Sheet>
  </>),
  15: maquette("#b88f75", <><g transform="rotate(-12 90 53)"><Sheet x={38} y={24} w={92} h={49} paper="#5c4350"><g transform="translate(15 11)" color="#ffd4a9">{BRAND_MARK}</g></Sheet></g><Sheet x={62} y={58} w={90} h={43}><g transform="translate(15 12)">{rules(52, "#8d604d")}</g></Sheet></>),
  16: maquette("#586d68", <Screen>
    <path d="M9 8h106v34H9Z" fill="#315f58" /><path d="M18 17h34m-34 7h24" stroke="#f0e0bf" strokeWidth="3" />
    <circle cx="91" cy="25" r="13" fill="#afcc9e" /><path d="M10 51h30m8 0h30m8 0h28" stroke="#719c8c" strokeWidth="5" />
  </Screen>),
  17: maquette("#42496d", <Screen>
    <path d="M8 7h24v47H8Z" fill="#6575a2" /><path d="M41 8h33v17H41Zm39 0h34v17H80Zm-39 23h73v23H41Z" fill="#c0cbe2" />
    <path d="m47 47 16-9 15 5 14-8 16 3" fill="none" stroke="#5c70a1" strokeWidth="2" />
  </Screen>),
  18: maquette("#30264b", <><Sheet x={57} y={14} w={74} h={90} paper="#743e76"><path d="M0 0h74L0 59Z" fill="#cd656f" /><circle cx="50" cy="31" r="16" fill="#efae73" /><path d="M12 56h48m-48 10h36m-36 11h23" stroke="#ffe4ba" strokeWidth="4" /></Sheet><path d="m107 80 52-12 5 21-52 12Z" fill="#f1cb8d" /><path d="m142 74 4 19" stroke="#743e76" strokeWidth="2" strokeDasharray="2 2" /></>),
  19: maquette("#75604c", <>
    <path d="m69 23 14-5q13 13 26 0l14 5 23 20-16 16-12-10v50H74V49L62 59 46 43Z" fill="#e7d0aa" />
    <g transform="translate(83 49)" color="#775144">{MARK}</g>
    <path d="M85 80h22" stroke="#775144" strokeWidth="2" />
  </>),
  20: maquette("#594472", <>
    <rect x="71" y="12" width="51" height="96" rx="10" fill="#382b4e" />
    <rect x="75" y="16" width="43" height="88" rx="8" fill="#d6a1c1" />
    <path d="m75 73 43-43v20L75 97Zm8 31 35-37v16l-21 21Z" fill="#714f9d" />
    <rect x="79" y="20" width="17" height="19" rx="5" fill="#eee1ed" />
    <circle cx="84" cy="25" r="2.5" fill="#443257" /><circle cx="90" cy="33" r="2.5" fill="#443257" />
  </>),
  21: maquette("#78565a", <>
    <path d="M38 48h91v52H38Z" fill="#d59c90" /><path d="m38 48 46 30 45-30" fill="none" stroke="#a66d68" strokeWidth="2" />
    <Sheet x={91} y={20} w={55} h={74}>
      <path d="M5 5h45v64H5Z" stroke="#a47e71" fill="none" />
      <path d="M16 31h23m-19 7h15m-15 13h15" stroke="#81564e" strokeWidth="2" />
    </Sheet>
  </>),
  22: maquette("#384959", <>
    <rect x="34" y="28" width="51" height="60" rx="4" fill="#7895ab" />
    <rect x="107" y="28" width="51" height="60" rx="4" fill="#deecee" />
    <path d="M49 46h9v9h10v9h8v10H46V55h3Z" fill="#30485d" />
    <path d="m113 74 19-30 20 30-20-6Z" fill="#30485d" />
    <path d="M89 59h14m-5-5 5 5-5 5" fill="none" stroke="#f4d2aa" strokeWidth="2" />
  </>),
  23: maquette("#675951", <>
    <rect x="32" y="27" width="128" height="66" rx="5" fill="#b7a492" />
    <path d="M96 27h64v66H96Z" fill="#edb878" />
    <path d="m32 82 39-28 25 16v23H32Z" fill="#82796a" />
    <path d="m96 70 27-25 37 32v16H96Z" fill="#854c49" />
    <path d="M96 24v72" stroke="#fff0cb" strokeWidth="2" /><circle cx="96" cy="63" r="6" fill="#fff0cb" />
  </>),
  24: maquette("#4f456c", <Screen>
    <rect x="11" y="7" width="102" height="18" rx="3" fill="#b9a4d8" />
    <circle cx="26" cy="24" r="10" fill="#6c568e" stroke="#f0e5f3" strokeWidth="2" />
    <path d="M15 39h28v16H15Zm33 0h28v16H48Zm33 0h28v16H81Z" fill="#8a79aa" />
  </Screen>),
  25: maquette("#7c6656", <><ellipse cx="96" cy="99" rx="57" ry="9" fill="#534438" /><path d="M54 66h84v31H54Z" fill="#c4a47d" /><ellipse cx="96" cy="66" rx="42" ry="10" fill="#eed1a4" /><rect x="79" y="32" width="33" height="38" rx="7" fill="#596f60" /><path d="M85 23h21v11H85Z" fill="#384f46" /><path d="M79 45h33v15H79Z" fill="#e8d4a9" /></>),
  26: maquette("#654539", <><path d="M34 26q32-8 62 1 30-9 62-1v68q-32-7-62 1-30-8-62-1Z" fill="#f4ddad" /><path d="M96 27v67M47 40h36m-36 13h36m-36 13h36m-36 13h36m26-39h36m-36 13h36m-36 13h36m-36 13h36" stroke="#95684f" strokeWidth="2" /></>),
  27: maquette("#4d656b", <Sheet x={66} y={17} w={60} h={86} paper="#e9eeea">
    <path d="M0 0h60v20H0Z" fill="#8eb0b3" />
    <circle cx="13" cy="11" r="6" fill="#49676c" /><path d="M23 9h24m-24 5h16" stroke="#3b585d" strokeWidth="2" />
    <g transform="translate(9 32)">{rules(41, "#6a898a")}</g>
    <g transform="translate(9 60)">{rules(37, "#6a898a")}</g>
  </Sheet>),
  28: maquette("#806253", <Sheet x={52} y={23} w={88} h={74}>
    <circle cx="24" cy="23" r="12" fill="#be634e" /><path d="m64 10 13 13-13 13-13-13Z" fill="#6b897c" />
    <rect x="12" y="44" width="23" height="19" rx="6" fill="#8972a4" /><path d="m63 40 5 9 10 2-7 7 1 10-9-5-9 5 2-10-8-7 11-2Z" fill="#bd8845" />
  </Sheet>),
  29: maquette("#533452", <>
    <path d="M38 46h21m-30 14h28m73 18h25m-21 13h28" stroke="#c891b6" strokeWidth="3" strokeLinecap="round" />
    <Sheet x={67} y={15} w={58} h={90} paper="#b65381">
      <path d="M0 0h58v34L0 57Zm0 79 58-30v41H0Z" fill="#644b90" />
      <path d="m23 37 17 10-17 10Z" fill="#ffe6b8" /><path d="M12 72h34m-27 7h20" stroke="#ffe6b8" strokeWidth="2" />
    </Sheet>
  </>),
  30: maquette("#80624b", <>
    <path d="M34 46h44v36H34Zm7-15h29v15H41Zm0 51h29v12H41Z" fill="none" stroke="#efc9a0" strokeWidth="2" strokeDasharray="3 2" />
    <path d="m124 29 32 18-32 19-32-19Z" fill="#edd1a1" /><path d="m92 47 32 19v34L92 81Z" fill="#cca375" /><path d="m156 47-32 19v34l32-19Z" fill="#a97555" />
  </>),
  31: maquette("#59496a", <>
    <Sheet x={39} y={25} w={50} h={70} paper="#b894ba"><path d="m8 48 9-22 9 16 7-10 10 16Z" fill="#7f5b91" /><path d="M10 57l28 4m-28 3 20-2" stroke="#ead1df" strokeWidth="2" /></Sheet>
    <Sheet x={105} y={25} w={50} h={70} paper="#eed9df"><circle cx="25" cy="24" r="13" fill="#c6788d" /><path d="m8 46 13-18 9 8 8-9 5 19Z" fill="#795681" /><path d="M10 56h30m-25 7h20" stroke="#795681" strokeWidth="2" /></Sheet>
    <path d="m93 55 7 5-7 5" fill="none" stroke="#f5dfbf" strokeWidth="2" />
  </>),
  32: maquette("#5b514c", <>
    <circle cx="60" cy="60" r="27" fill="#d7c3a9" /><circle cx="60" cy="60" r="21" fill="none" stroke="#8d5d4c" strokeWidth="2" />
    <g transform="translate(46 48)" color="#8d5d4c">{MARK}</g>
    <g transform="translate(110 40) scale(1.65)" color="#f3c692">{MARK}</g>
    <path d="M92 60h14m-5-5 5 5-5 5" fill="none" stroke="#f2dfc6" strokeWidth="2" />
  </>),
  33: maquette("#432b36", <>
    <path d="M24 32q39-12 72 0 33-12 72 0v66q-39-9-72 1-33-10-72-1Z" fill="#251a23" />
    <path d="M24 25q39-12 72 0 33-12 72 0v66q-39-9-72 1-33-10-72-1Z" fill="#faf0dd" />
    <path d="M96 25v67" stroke="#c6a88e" strokeWidth="2" />
    <rect x="42" y="35" width="37" height="34" rx="2" fill="none" stroke="#aa826d" strokeWidth="2" strokeDasharray="3 2" />
    <g transform="translate(50 41) scale(.76)" color="#432b36">{BRAND_MARK}</g>
    <path d="M41 76h39v2H41Z" fill="#aa826d" />
    <rect x="107" y="34" width="15" height="13" rx="2" fill="#432b36" />
    <rect x="125" y="34" width="15" height="13" rx="2" fill="#c36b52" />
    <rect x="143" y="34" width="15" height="13" rx="2" fill="#e9a071" />
    <text x="108" y="73" fill="#432b36" fontFamily="Georgia, serif" fontSize="25" fontWeight="700">Aa</text>
  </>),
  34: maquette("#526963", <>
    <path d="M37 30q35-12 59 0 24-12 59 0v62q-35-9-59 1-24-10-59-1Z" fill="#ebead3" />
    <path d="M96 30v63" stroke="#a6aa93" strokeWidth="2" />
    <path d="M47 39h39v22H47Zm59 0h37v12h-37Z" fill="#8ba996" />
    <g transform="translate(47 69)">{rules(36, "#668579")}</g>
    <g transform="translate(106 60)">{rules(35, "#668579")}</g>
  </>),
  35: maquette("#8b7767", <><Sheet x={50} y={15} w={66} h={83}><g transform="translate(10 10) scale(.65)" color="#805449">{BRAND_MARK}</g><g transform="translate(10 42)">{rules(43, "#ab8870")}</g></Sheet><path d="M96 67h51v33H96Z" fill="#b27767" /><path d="m96 67 25 19 26-19" fill="none" stroke="#edd3bb" strokeWidth="2" /></>),
  36: maquette("#3c405c", <Sheet x={62} y={16} w={67} h={88} paper="#bcb6d8">
    <path d="M0 0h7v88H0Z" fill="#756b9d" /><circle cx="44" cy="46" r="13" fill="#f1cb99" />
    <path d="M7 71 26 49l9 12 13-13 19 20v20H7Z" fill="#6c6192" />
    <path d="M16 16h40m-40 7h29" stroke="#542f61" strokeWidth="3" />
  </Sheet>),
  37: maquette("#6c594b", <Sheet x={43} y={27} w={106} h={66}>
    <path d="M5 5h96v56H5Z" fill="none" stroke="#a98355" />
    <path d="M27 18h52m-43 9h34m-41 10h49m-58 13h25m22 0h17" stroke="#87634d" strokeWidth="2" />
    <circle cx="53" cy="47" r="7" fill="#bd955c" />
  </Sheet>),
  38: maquette("#555c69", <><path d="M33 39h126v67H33Z" fill="#bea58c" /><path d="M27 32h138v29H27Z" fill="#314742" /><g transform="translate(52 38) scale(.61)" color="#f2d2a4">{BRAND_MARK}</g><path d="M78 44h57v5H78Z" fill="#f2d2a4" /><path d="M45 68h38v29H45Zm47 0h25v38H92Zm34 0h21v29h-21Z" fill="#678289" /></>),
  39: maquette("#cc9a6f", <>
    <path d="m62 34 26 12 16-3 27-9-5 39c-5 14-17 24-30 29-13-5-25-15-30-29Z" fill="#854833" />
    <path d="m73 55 18 12 5 17 5-17 18-12-6 20-17 13-17-13Z" fill="#f1d0a1" />
    <path d="m78 62 7 3m21 0 7-3m-20 20h6" stroke="#54382f" strokeWidth="3" strokeLinecap="round" />
  </>),
  40: maquette("#467069", <>
    <path d="M31 81V48h9v-9h35v9h9v33H31Z" fill="#abc7a8" />
    <path d="M38 73V59h10v-9h11v10h9v-6h9v19Z" fill="#638d78" />
    <rect x="108" y="39" width="53" height="42" rx="5" fill="#d5e3bb" />
    <path d="m112 73 15-23 12 14 8-10 10 19Z" fill="#638d78" />
    <path d="M89 60h14m-5-5 5 5-5 5" fill="none" stroke="#e8ebc5" strokeWidth="2" />
  </>),
}

export function hasDedicatedPricingVisual(id: number) {
  return Boolean(MAQUETTES[id])
}

function PricingMaquette({ service }: { service: PricingService }) {
  const drawing = MAQUETTES[service.id] ?? (service.type === "video" ? MAQUETTES[4] : undefined)
  return <svg viewBox="0 0 192 120" className="size-full" aria-hidden="true">
    <rect width="192" height="120" fill={drawing?.background ?? "#544b49"} />
    {drawing?.scene ?? <Sheet>{<g transform="translate(10 24)">{rules(37, "#866956")}</g>}</Sheet>}
  </svg>
}

export default function PricingVisual({ service, maquetteLabel }: {
  service: PricingService; maquetteLabel: string
}) {
  return (
    <figure className="m-0 w-20 min-w-0 min-[769px]:w-28">
      <div className="grid aspect-[8/5] place-items-center overflow-hidden rounded-[var(--r-md)] border border-[var(--ds-border)]">
        <PricingMaquette service={service} />
      </div>
      <figcaption className="mt-1 text-center text-xs leading-tight [overflow-wrap:anywhere] text-[var(--ds-text-sec)]">{maquetteLabel}</figcaption>
    </figure>
  )
}
