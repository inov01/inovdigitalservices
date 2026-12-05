// Native-text CV and image portfolio PDFs for the designer profile.
// The CV uses real text (selectable, readable by recruiter ATS tools); the portfolio
// embeds downscaled JPEGs of the designer's own albums.
import { PROFILE, EXPERIENCE_PERIOD, ownAlbums, CV_FILE, PORTFOLIO_FILE, type PLang } from "../data/profile"
import { workPoster } from "../data/portfolio"
import logoDark from "../imports/logo_pour_fond_noir.webp"

const ORANGE: [number, number, number] = [247, 96, 27]
const INK: [number, number, number] = [26, 26, 26]
const GREY: [number, number, number] = [95, 95, 107]
const W = 210
const H = 297

type PDF = import("jspdf").jsPDF

async function newPdf(): Promise<PDF> {
  const { default: jsPDF } = await import("jspdf")
  return new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
}

/** Load an image URL and return a downscaled JPEG data URL plus its natural ratio. */
async function loadJpeg(url: string, maxSide = 1000, quality = 0.78): Promise<{ data: string; w: number; h: number } | null> {
  try {
    const img = new Image()
    img.crossOrigin = "anonymous"
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("img")); img.src = url })
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const c = document.createElement("canvas")
    c.width = w; c.height = h
    const ctx = c.getContext("2d")
    if (!ctx) return null
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    return { data: c.toDataURL("image/jpeg", quality), w, h }
  } catch { return null }
}

function fitBox(w: number, h: number, bw: number, bh: number) {
  const r = Math.min(bw / w, bh / h)
  return { w: w * r, h: h * r }
}

function clean(s: string) { return s.replace(/[\u2013\u2014]/g, "-").replace(/\u2019/g, "'") }

// ── CV ───────────────────────────────────────────────────────────────────────
export async function downloadCvPdf(lang: PLang = "fr"): Promise<void> {
  const pdf = await newPdf()
  const P = PROFILE
  const L = (k: { fr: string; en: string }) => clean(k[lang])
  const side = 66           // left sidebar width
  const mainX = side + 12
  const mainW = W - mainX - 14

  // Sidebar background + header band
  pdf.setFillColor(...INK); pdf.rect(0, 0, side, H, "F")
  pdf.setFillColor(...ORANGE); pdf.rect(0, 0, W, 3, "F")

  // Sidebar: logo + name monogram
  const logo = await loadJpeg(logoDark, 400, 0.9)
  if (logo) {
    const f = fitBox(logo.w, logo.h, side - 24, 14)
    pdf.addImage(logo.data, "JPEG", 12, 14, f.w, f.h)
  }

  let sy = 40
  const sideTitle = (t: string) => {
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(8.5); pdf.setTextColor(...ORANGE)
    pdf.text(t.toUpperCase(), 12, sy); sy += 2
    pdf.setDrawColor(...ORANGE); pdf.setLineWidth(0.4); pdf.line(12, sy, 22, sy); sy += 5.5
  }
  const sideText = (t: string, opts?: { bold?: boolean; color?: [number, number, number]; size?: number }) => {
    pdf.setFont("helvetica", opts?.bold ? "bold" : "normal"); pdf.setFontSize(opts?.size ?? 9)
    pdf.setTextColor(...(opts?.color ?? [235, 235, 240]))
    const lines = pdf.splitTextToSize(clean(t), side - 22) as string[]
    pdf.text(lines, 12, sy); sy += lines.length * 4.4 + 1.2
  }

  sideTitle(lang === "fr" ? "Contact" : "Contact")
  sideText(P.email); sideText(P.phone); sideText(P.location)
  sideText(P.website.replace("https://", ""))
  sideText("instagram.com/inov_digital_services")
  sy += 3
  sideTitle(lang === "fr" ? "Compétences" : "Skills")
  P.skills[lang].forEach((s) => sideText("- " + s))
  sy += 3
  sideTitle(lang === "fr" ? "Outils" : "Tools")
  P.tools.forEach((s) => sideText("- " + s))
  sy += 3
  sideTitle(lang === "fr" ? "Langues" : "Languages")
  P.languages.forEach((l) => { sideText(L(l.name), { bold: true, size: 9 }); sy -= 1.2; sideText(L(l.level), { color: [170, 170, 180], size: 8.5 }) })

  // Main: name + role
  let y = 24
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(24); pdf.setTextColor(...INK)
  const nameLines = pdf.splitTextToSize(P.name, mainW) as string[]
  pdf.text(nameLines, mainX, y); y += nameLines.length * 9.5 - 1
  pdf.setFontSize(12); pdf.setTextColor(...ORANGE)
  pdf.text(L(P.role), mainX, y); y += 8

  const mainTitle = (t: string) => {
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.setTextColor(...INK)
    pdf.text(t.toUpperCase(), mainX, y)
    pdf.setDrawColor(...ORANGE); pdf.setLineWidth(0.5); pdf.line(mainX, y + 1.8, mainX + 10, y + 1.8)
    y += 7
  }
  const para = (t: string, size = 9.5, color: [number, number, number] = GREY, indent = 0) => {
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(size); pdf.setTextColor(...color)
    const lines = pdf.splitTextToSize(clean(t), mainW - indent) as string[]
    pdf.text(lines, mainX + indent, y); y += lines.length * 4.7
  }

  mainTitle(lang === "fr" ? "Profil" : "Profile")
  para(L(P.summary)); y += 5

  mainTitle(lang === "fr" ? "Expérience" : "Experience")
  P.experience.forEach((e) => {
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(...INK)
    pdf.text(L(e.role), mainX, y); y += 5
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(9.5); pdf.setTextColor(...ORANGE)
    pdf.text(`${e.org}  |  ${EXPERIENCE_PERIOD[lang]}  |  ${e.place}`, mainX, y); y += 5.5
    e.points[lang].forEach((pt) => {
      pdf.setFillColor(...ORANGE); pdf.circle(mainX + 1.2, y - 1.2, 0.7, "F")
      para(pt, 9.5, GREY, 5)
      y += 0.8
    })
    y += 3
  })

  mainTitle(lang === "fr" ? "Formation" : "Education")
  P.education.forEach((e) => {
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.setTextColor(...INK)
    pdf.text(L(e.title) + (e.period ? `  (${e.period})` : ""), mainX, y); y += 4.8
    if (e.org) { para(e.org, 9.5, ORANGE) }
    para(L(e.detail)); y += 3
  })
  y += 2

  mainTitle(lang === "fr" ? "Clients et projets choisis" : "Selected clients and projects")
  para(ownAlbums.slice(0, 14).map((a) => a.client).join(", ") + "."); y += 3
  para((lang === "fr" ? "Portfolio en ligne : " : "Online portfolio: ") + P.website.replace("https://", "") + "/designer", 9.5, ORANGE)

  pdf.save(`${CV_FILE}-${lang.toUpperCase()}.pdf`)
}

// ── Portfolio ────────────────────────────────────────────────────────────────
export async function downloadPortfolioPdf(lang: PLang = "fr", onProgress?: (done: number, total: number) => void): Promise<void> {
  const pdf = await newPdf()
  const P = PROFILE
  const L = (k: { fr: string; en: string }) => clean(k[lang])
  const total = ownAlbums.length + 1
  let done = 0
  const tick = () => onProgress?.(++done, total)

  // Cover
  pdf.setFillColor(...INK); pdf.rect(0, 0, W, H, "F")
  pdf.setFillColor(...ORANGE); pdf.rect(0, 0, 8, H, "F")
  const logo = await loadJpeg(logoDark, 500, 0.9)
  if (logo) { const f = fitBox(logo.w, logo.h, 60, 18); pdf.addImage(logo.data, "JPEG", 28, 30, f.w, f.h) }
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(...ORANGE)
  pdf.text("PORTFOLIO", 28, 120)
  pdf.setFontSize(38); pdf.setTextColor(255, 255, 255)
  const nm = pdf.splitTextToSize(P.name, W - 56) as string[]
  pdf.text(nm, 28, 138)
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(15); pdf.setTextColor(210, 210, 218)
  pdf.text(L(P.role), 28, 138 + nm.length * 15 + 2)
  pdf.setFontSize(10); pdf.setTextColor(170, 170, 180)
  const tl = pdf.splitTextToSize(L(P.tagline), 120) as string[]
  pdf.text(tl, 28, 138 + nm.length * 15 + 14)
  pdf.setFontSize(10); pdf.setTextColor(235, 235, 240)
  pdf.text([P.email, P.phone, P.website.replace("https://", "") + "/designer"], 28, H - 36)

  // About page
  pdf.addPage()
  pdf.setFillColor(...ORANGE); pdf.rect(0, 0, W, 3, "F")
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(22); pdf.setTextColor(...INK)
  pdf.text(lang === "fr" ? "A propos" : "About", 20, 32)
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(11); pdf.setTextColor(...GREY)
  const sm = pdf.splitTextToSize(L(P.summary), W - 40) as string[]
  pdf.text(sm, 20, 44)
  let y = 44 + sm.length * 5.6 + 10
  const bw = (W - 40 - 12) / 4
  P.stats.forEach((s, i) => {
    const x = 20 + i * (bw + 4)
    pdf.setFillColor(246, 246, 249); pdf.roundedRect(x, y, bw, 24, 2, 2, "F")
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(18); pdf.setTextColor(...ORANGE)
    pdf.text(s.value, x + 5, y + 11)
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(8); pdf.setTextColor(...GREY)
    pdf.text(pdf.splitTextToSize(L(s.label), bw - 8) as string[], x + 5, y + 17)
  })
  y += 38
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(12); pdf.setTextColor(...INK)
  pdf.text(lang === "fr" ? "Compétences" : "Skills", 20, y); y += 7
  pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.setTextColor(...GREY)
  const sk = pdf.splitTextToSize(P.skills[lang].join("  -  "), W - 40) as string[]
  pdf.text(sk, 20, y)
  tick()

  // One page per album: header + up to 4 works in a 2x2 grid
  for (const album of ownAlbums) {
    pdf.addPage()
    pdf.setFillColor(...ORANGE); pdf.rect(0, 0, W, 3, "F")
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(20); pdf.setTextColor(...INK)
    pdf.text(clean(album.client), 20, 24)
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10.5); pdf.setTextColor(...ORANGE)
    pdf.text(clean(`${album.tagline}  |  ${album.serviceLabels.join(", ")}`), 20, 31)
    if (album.impact) {
      pdf.setFontSize(9.5); pdf.setTextColor(...GREY)
      pdf.text(clean(album.impact), 20, 37)
    }
    const works = album.works.filter((w) => workPoster(w)).slice(0, 4)
    const imgs = await Promise.all(works.map((w) => loadJpeg(workPoster(w))))
    const cols = works.length === 1 ? 1 : 2
    const gx = 6
    const cellW = (W - 40 - (cols - 1) * gx) / cols
    const rows = Math.ceil(works.length / cols)
    const areaTop = 46
    const areaH = H - areaTop - 18
    const cellH = (areaH - (rows - 1) * 8) / rows
    works.forEach((w, i) => {
      const col = i % cols, row = Math.floor(i / cols)
      const cx = 20 + col * (cellW + gx)
      const cy = areaTop + row * (cellH + 8)
      const img = imgs[i]
      const imgBoxH = cellH - 11
      pdf.setFillColor(246, 246, 249); pdf.roundedRect(cx, cy, cellW, imgBoxH, 1.5, 1.5, "F")
      if (img) {
        const f = fitBox(img.w, img.h, cellW - 4, imgBoxH - 4)
        pdf.addImage(img.data, "JPEG", cx + (cellW - f.w) / 2, cy + (imgBoxH - f.h) / 2, f.w, f.h, undefined, "FAST")
      }
      pdf.setFont("helvetica", "bold"); pdf.setFontSize(8.5); pdf.setTextColor(...INK)
      const t = pdf.splitTextToSize(clean(w.title), cellW) as string[]
      pdf.text(t[0], cx, cy + imgBoxH + 4.5)
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(7.5); pdf.setTextColor(...GREY)
      pdf.text(clean(w.category), cx, cy + imgBoxH + 8.5)
    })
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(8); pdf.setTextColor(...GREY)
    pdf.text(`${P.name}  |  ${P.website.replace("https://", "")}/designer`, 20, H - 9)
    tick()
  }

  pdf.save(`${PORTFOLIO_FILE}-${lang.toUpperCase()}.pdf`)
}
