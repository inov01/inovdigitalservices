// Presentation only: no transport, credentials, recipients, or attachment rules.
export type EmailTheme = "dark" | "light";
export type EmailBrand = { siteUrl: string; name?: string; theme?: EmailTheme };
export type EmailMessage = {
  title: string;
  label?: string;
  preview?: string;
  lang?: string;
  paragraphs?: string[];
  details?: [string, unknown][];
  action?: { label: string; href: string };
  footer?: string;
};

export const escapeEmail = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
);
const lines = (value: unknown) => escapeEmail(value).replace(/\r\n|\r|\n/g, "<br>");

export function emailLogoUrl(siteUrl: string, theme: EmailTheme = "dark") {
  return `${siteUrl.replace(/\/+$/, "")}/email-wordmark-on-${theme}.png`;
}

export function emailHeaderCell(brand: EmailBrand) {
  const { theme = "dark", siteUrl, name = "INOV Digital Services" } = brand;
  const bg = theme === "dark" ? "#171717" : "#ffffff";
  const fg = theme === "dark" ? "#ffffff" : "#171717";
  return `<td bgcolor="${bg}" style="background-color:${bg};color:${fg};padding:17px 22px;border-bottom:3px solid #f7601b;">
<img src="${escapeEmail(emailLogoUrl(siteUrl, theme))}" alt="${escapeEmail(name)}" width="135" height="46" style="display:block;width:135px;height:46px;border:0;color:${fg};font:700 14px Arial,sans-serif;"></td>`;
}

export function renderEmail(brand: EmailBrand, message: EmailMessage) {
  const e = escapeEmail;
  const { title, label, preview = title, lang = "fr", paragraphs = [], details = [], action, footer } = message;
  const href = action?.href.trim();
  const hasAction = href && /^(https:\/\/|mailto:)/i.test(href);
  return `<!doctype html><html lang="${e(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:#f3efeb;color:#221c19;font-family:Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${e(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f3efeb"><tr><td align="center" style="padding:18px 10px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:600px;border:1px solid #e7ded6;">
<tr>${emailHeaderCell(brand)}</tr>
<tr><td style="padding:25px 22px 24px;font-size:15px;line-height:1.6;overflow-wrap:anywhere;">
${label ? `<p style="margin:0 0 7px;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#a13914;">${e(label)}</p>` : ""}
<h1 style="margin:0 0 16px;color:#221c19;font:700 26px/1.2 Arial,sans-serif;">${e(title)}</h1>
${details.length ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#faf4ed" style="margin:0 0 16px;border-left:3px solid #f7601b;">
${details.map(([key, value]) => `<tr><td style="padding:7px 12px;color:#533c30;font-size:14px;line-height:1.45;word-break:break-word;"><strong>${e(key)}</strong> · ${lines(value || "—")}</td></tr>`).join("")}</table>` : ""}
${paragraphs.map(paragraph => `<p style="margin:0 0 12px;color:#3e3530;">${lines(paragraph)}</p>`).join("")}
${action && hasAction ? `<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#9c3515" style="border-radius:6px;"><a href="${e(href)}" style="display:inline-block;padding:11px 17px;color:#ffffff;font-weight:700;text-decoration:none;">${e(action.label)}</a></td></tr></table>` : ""}
</td></tr>
<tr><td bgcolor="#faf7f3" style="padding:14px 22px;border-top:1px solid #e7ded6;color:#5e5148;font-size:12px;line-height:1.5;">
<strong>${e(brand.name ?? "INOV Digital Services")}</strong>${footer ? `<br>${lines(footer)}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

// Insert the mail masthead ahead of the document. Never rewrite the document's
// own logo, rows, styles, amounts, or attachments.
export function addDocumentEmailHeader(brand: EmailBrand, documentHtml: string) {
  const header = `<table role="presentation" align="center" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:680px;margin:0 auto 12px;"><tr>${emailHeaderCell(brand)}</tr></table>`;
  const body = /<body(?:\s[^>]*)?>/i;
  return body.test(documentHtml)
    ? documentHtml.replace(body, opening => opening + header)
    : header + documentHtml;
}

export function buildFollowUpHtml(brand: EmailBrand, whatsapp: string, l: { name?: string; lang?: string; total?: number | null; currency?: string; meta?: { proformaNo?: unknown } }, attempt: number): string {
  const first = String(l.name ?? "").trim().split(/\s+/)[0] || "";
  const ht = String(l.lang ?? "").toLowerCase() === "ht";
  const hello = first ? (ht ? `Bonjou ${first},` : `Bonjour ${first},`) : (ht ? "Bonjou," : "Bonjour,");
  const displayName = brand.name ?? "INOV Digital Services";
  const totalStr =
    typeof l.total === "number" ? `${l.total.toLocaleString("fr-FR")} ${l.currency ?? ""}`.trim() : "";
  const waDigits = whatsapp.replace(/[^\d]/g, "");
  const waMsg = encodeURIComponent(
    `Bonjour, je reviens vers vous au sujet de mon devis${l.meta?.proformaNo ? ` (${l.meta.proformaNo})` : ""}.`,
  );
  const intro =
    attempt <= 1
      ? (ht ? "Nou tounen vin jwenn ou konsènan devis ou te mande a. Eske ou te gen tan gade li?" : "Nous revenons vers vous au sujet du devis que vous nous avez demandé. Avez-vous eu le temps d'y jeter un œil ?")
      : (ht ? "Sa se dènye ti rapèl nou sou devis ou a. Si moman an pa ideyal, di nou senpleman." : "Nous nous permettons une dernière relance au sujet de votre devis. Si le moment n'est pas idéal, dites-le-nous simplement.");
  const title = ht ? "Pwojè ou toujou ap tann ou" : "Votre projet est toujours prêt";
  const eyebrow = attempt <= 1 ? "DEVIS INOV" : (ht ? "DÈNYE RAPÈL" : "DERNIÈRE RELANCE");
  const amount = totalStr ? (ht ? `Pou rapèl, devis ou a se ${totalStr}.` : `Pour rappel, votre devis s'élève à ${totalStr}.`) : "";
  const closing = ht ? "Pou avanse oswa poze yon kesyon, reponn e-mail sa a oswa ekri nou dirèkteman sou WhatsApp." : "Pour avancer ou poser une question, répondez simplement à cet e-mail, ou écrivez-nous directement sur WhatsApp.";
  const cta = ht ? "Reponn sou WhatsApp" : "Répondre sur WhatsApp";
  const signoff = ht ? "Na wè talè," : "À très vite,";
  const team = ht ? `Ekip ${displayName} la` : `L'équipe ${displayName}`;
  const foot = ht ? `Ou resevwa e-mail sa a paske ou te mande yon devis nan men ${displayName}. Si ou pa vle lòt rapèl, reponn senpleman « STOP ».` : `Vous recevez cet e-mail car vous avez demandé un devis à ${displayName}. Si vous ne souhaitez plus être relancé, répondez simplement « STOP ».`;
  return renderEmail(brand, {
    title, label: eyebrow, lang: ht ? "ht" : "fr", preview: intro,
    paragraphs: [hello, intro, amount, closing, `${signoff}\n${team}`].filter(Boolean),
    action: { label: cta, href: `https://wa.me/${waDigits}?text=${waMsg}` }, footer: foot,
  });
}

export function buildProformaEmailHtml(brand: EmailBrand, { hasPng, first, no, totalStr, documentHtml = "" }: { hasPng: boolean; first: string; no: string; totalStr: string; documentHtml?: string }): string {
  const waText = encodeURIComponent(`Bonjour INOV, je souhaite confirmer ma proforma${no ? ` n° ${no}` : ""}.`);
  const body = hasPng
    ? `<img src="cid:proforma-png" alt="Facture proforma${no ? ` n° ${escapeEmail(no)}` : ""}" width="640" style="display:block;width:100%;max-width:640px;height:auto;border:1px solid #e5e5e5;border-radius:6px;">`
    : documentHtml.replace(/^[\s\S]*?<body[^>]*>/i, "").replace(/<\/body>[\s\S]*$/i, "");
  const pref = (t: string) => `<li style="margin:0 0 6px;">${t}</li>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Votre facture proforma${no ? ` ${escapeEmail(no)}` : ""}</title></head>
<body style="margin:0;padding:24px 12px;background:#f4f4f4;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="680" cellpadding="0" cellspacing="0" style="background:#fff;max-width:680px;width:100%;border-radius:10px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.10);">
    <tr>${emailHeaderCell(brand)}</tr>
    <tr><td style="padding:16px 36px 4px;font-size:15px;line-height:1.7;">
      <p style="margin:0 0 12px;font-size:20px;font-weight:800;">${first ? `Bonjour ${escapeEmail(first)},` : "Bonjour,"}</p>
      <p style="margin:0 0 12px;">Merci pour votre intérêt pour nos services. Voici votre <strong>facture proforma${no ? ` n° ${escapeEmail(no)}` : ""}</strong>${totalStr ? `, d'un montant de <strong>${escapeEmail(totalStr)}</strong>` : ""}. ${hasPng ? "Elle est aussi jointe à ce message au format PNG." : "Vous pouvez la consulter directement ci-dessous."}</p>
    </td></tr>
    <tr><td style="padding:8px 36px 20px;">${body}</td></tr>
    <tr><td style="padding:0 36px 8px;font-size:14.5px;line-height:1.7;">
      <p style="margin:0 0 8px;font-weight:800;">Dites-nous vos préférences</p>
      <p style="margin:0 0 8px;color:#444;">Pour finaliser votre projet exactement comme vous le souhaitez, répondez simplement à cet e-mail en nous indiquant :</p>
      <ul style="margin:0 0 14px;padding-left:20px;color:#444;">
        ${pref("la formule choisie (Essentiel, Standard ou Premium) ou les ajustements souhaités ;")}
        ${pref("vos délais idéaux et toute contrainte particulière ;")}
        ${pref("votre moyen de paiement préféré pour l'acompte de 70 %.")}
      </ul>
      <p style="margin:0 0 6px;color:#666;font-size:13px;">Cette proforma est valable 15 jours et ne constitue pas un reçu de paiement.</p>
    </td></tr>
    <tr><td align="center" style="padding:12px 36px 8px;">
      <a href="https://wa.me/50936255920?text=${waText}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-weight:800;font-size:14px;padding:13px 28px;border-radius:999px;">Confirmer sur WhatsApp</a>
    </td></tr>
    <tr><td style="padding:20px 36px 32px;font-size:13.5px;line-height:1.7;color:#444;">
      À très vite,<br><strong style="color:#111;">L'équipe INOV Digital Services</strong><br>
      @inov_digital_services &nbsp;·&nbsp; (+509) 3625-5920
    </td></tr>
  </table>
  </td></tr></table>
</body></html>`;
}
