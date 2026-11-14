export type DocumentDownloadFormat = "pdf" | "png"

function safeFilename(html: string): string {
  const parsed = new DOMParser().parseFromString(html, "text/html")
  const title = parsed.title || "document-inov"
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "document-inov"
}

function withoutScripts(html: string): string {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
}

function waitForImage(img: HTMLImageElement): Promise<void> {
  if (img.complete) return Promise.resolve()
  return new Promise((resolve) => {
    img.addEventListener("load", () => resolve(), { once: true })
    img.addEventListener("error", () => resolve(), { once: true })
  })
}

async function renderDocument(html: string): Promise<HTMLCanvasElement> {
  const iframe = document.createElement("iframe")
  iframe.setAttribute("aria-hidden", "true")
  Object.assign(iframe.style, {
    position: "fixed", left: "-10000px", top: "0", width: "840px", height: "1200px",
    border: "0", opacity: "0", pointerEvents: "none",
  })
  document.body.appendChild(iframe)

  try {
    const loaded = new Promise<void>((resolve) => iframe.addEventListener("load", () => resolve(), { once: true }))
    iframe.srcdoc = withoutScripts(html)
    await loaded

    const doc = iframe.contentDocument
    if (!doc) throw new Error("document_render_failed")
    const target = doc.querySelector<HTMLElement>(".sheet") ?? doc.body
    doc.querySelectorAll<HTMLElement>(".noprint").forEach((el) => { el.style.display = "none" })
    doc.body.style.margin = "0"
    doc.body.style.padding = "0"
    doc.body.style.background = "#fff"
    target.style.margin = "0"
    target.style.boxShadow = "none"

    await Promise.all(Array.from(doc.images).map(waitForImage))
    try { await doc.fonts?.ready } catch {}
    await new Promise((resolve) => setTimeout(resolve, 80))

    const { default: html2canvas } = await import("html2canvas")
    return await html2canvas(target, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      width: target.scrollWidth,
      height: target.scrollHeight,
      windowWidth: Math.max(840, target.scrollWidth),
      windowHeight: Math.max(1200, target.scrollHeight),
    })
  } finally {
    iframe.remove()
  }
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** Download an admin document without opening a popup or the print dialog. */
export async function downloadHtmlDocument(html: string, format: DocumentDownloadFormat): Promise<void> {
  const canvas = await renderDocument(html)
  const name = safeFilename(html)

  if (format === "png") {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => b ? resolve(b) : reject(new Error("png_generation_failed")), "image/png"),
    )
    const url = URL.createObjectURL(blob)
    try { triggerDownload(url, `${name}.png`) } finally { URL.revokeObjectURL(url) }
    return
  }

  const { default: jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
  const margin = 8
  const pageW = 210
  const pageH = 297
  const imageW = pageW - margin * 2
  const usableH = pageH - margin * 2
  const imageH = (canvas.height * imageW) / canvas.width
  const data = canvas.toDataURL("image/jpeg", 0.92)
  const pages = Math.max(1, Math.ceil(imageH / usableH))

  for (let page = 0; page < pages; page += 1) {
    if (page > 0) pdf.addPage("a4", "portrait")
    pdf.addImage(data, "JPEG", margin, margin - page * usableH, imageW, imageH, undefined, "FAST")
  }
  pdf.save(`${name}.pdf`)
}
