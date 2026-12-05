// Single source of truth for the founder's personal profile, used by the public
// recruiter page (/designer), the CV PDF and the portfolio PDF.
// Edit this file to update all three at once.
import { albums, workPoster, type Album } from "./portfolio"

export type PLang = "fr" | "en"
export type Bi = Record<PLang, string>

export const PROFILE = {
  name: "Ben-vino Samson Bruny",
  initials: "BV",
  role: { fr: "Designer graphique & Directeur artistique", en: "Graphic Designer & Art Director" } as Bi,
  tagline: {
    fr: "Je conçois des identités visuelles qui font vendre : logos, packaging, affiches et motion design.",
    en: "I design brand identities that sell: logos, packaging, posters and motion design.",
  } as Bi,
  location: "Pétion-Ville, Haïti",
  availability: { fr: "Ouvert aux opportunités, freelance et poste", en: "Open to opportunities, freelance and full-time" } as Bi,
  email: "inov01contact@gmail.com",
  phone: "+509 3625 5920",
  whatsapp: "https://wa.me/50936255920",
  instagram: "https://www.instagram.com/inov_digital_services",
  website: "https://inov-digital-services.vercel.app",
  summary: {
    fr: "Designer autodidacte, formé par la pratique sur des projets réels. Fondateur et directeur artistique d'INOV Digital Services (créée en 2023), j'ai conçu 90 % des designs de l'agence depuis ses débuts jusqu'en 2026. J'accompagne des entrepreneurs en Haïti, au Canada et à l'international : de l'identité de marque au packaging, de l'affiche à l'animation de logo. Mon obsession : une marque qui soigne son apparence est une marque qui vend.",
    en: "Self-taught designer, trained through real projects. Founder and art director of INOV Digital Services (created in 2023), I designed 90% of the agency's work from its start through 2026. I support entrepreneurs in Haiti, Canada and abroad: from brand identity to packaging, from posters to logo animation. My obsession: a brand that manages its appearance is a brand that sells.",
  } as Bi,
  stats: [
    { value: "20+", label: { fr: "marques accompagnées", en: "brands supported" } as Bi },
    { value: "80+", label: { fr: "visuels livrés", en: "visuals delivered" } as Bi },
    { value: "3", label: { fr: "pays touchés", en: "countries reached" } as Bi },
    { value: "48h", label: { fr: "délai de livraison dès", en: "delivery from" } as Bi },
  ],
  skills: {
    fr: ["Identité de marque", "Création de logo", "Packaging", "Affiches & flyers", "Motion design", "Animation de logo", "Montage vidéo", "UX / UI", "Direction artistique", "Visuels réseaux sociaux"],
    en: ["Brand identity", "Logo design", "Packaging", "Posters & flyers", "Motion design", "Logo animation", "Video editing", "UX / UI", "Art direction", "Social media visuals"],
  } as Record<PLang, string[]>,
  tools: ["Adobe Photoshop", "Adobe Illustrator", "UX / UI design", "Motion design 2D/3D"],
  languages: [
    { name: { fr: "Français", en: "French" } as Bi, level: { fr: "Courant", en: "Fluent" } as Bi },
    { name: { fr: "Kreyòl ayisyen", en: "Haitian Creole" } as Bi, level: { fr: "Langue maternelle", en: "Native" } as Bi },
    { name: { fr: "Anglais", en: "English" } as Bi, level: { fr: "Professionnel", en: "Professional" } as Bi },
  ],
  experience: [
    {
      period: "2023",
      role: { fr: "Fondateur & Directeur artistique", en: "Founder & Art Director" } as Bi,
      org: "INOV Digital Services",
      place: "Pétion-Ville, Haïti",
      points: {
        fr: [
          "Auteur de 90 % des conceptions graphiques de l'agence depuis sa création en 2023 jusqu'en 2026.",
          "Direction artistique et conception d'identités visuelles pour plus de 20 marques (restauration, santé, commerce, éducation, église).",
          "Création de logos, chartes graphiques, étiquettes, packaging, affiches et visuels de campagne.",
          "Animation de logo, motion design et montage vidéo pour réseaux sociaux.",
          "Conception du site de l'agence, du configurateur de devis et de l'espace de gestion client.",
          "Coordination de collaborateurs et partenaires selon l'ampleur de chaque projet.",
        ],
        en: [
          "Author of 90% of the agency's graphic designs from its creation in 2023 through 2026.",
          "Art direction and visual identity design for 20+ brands (food and beverage, health, retail, education, church).",
          "Logo, brand guidelines, label, packaging, poster and campaign visual creation.",
          "Logo animation, motion design and video editing for social media.",
          "Designed the agency website, quote configurator and client management space.",
          "Coordinated collaborators and partners according to each project's scope.",
        ],
      } as Record<PLang, string[]>,
    },
  ],
  education: [
    {
      period: "2022",
      title: { fr: "Formation professionnelle en design graphique", en: "Professional graphic design training" } as Bi,
      org: "Procenter, Delmas 33",
      detail: { fr: "Photoshop et Illustrator, puis autoformation continue.", en: "Photoshop and Illustrator, followed by continuous self-study." } as Bi,
    },
    {
      period: "",
      title: { fr: "Formation UX / UI", en: "UX / UI studies" } as Bi,
      org: "",
      detail: { fr: "Conception d'interfaces et parcours utilisateur.", en: "Interface design and user journeys." } as Bi,
    },
    {
      period: "",
      title: { fr: "Certifications internationales", en: "International certifications" } as Bi,
      org: "",
      detail: { fr: "Branding et animation 2D/3D.", en: "Branding and 2D/3D animation." } as Bi,
    },
  ],
}

export const EXPERIENCE_PERIOD: Bi = { fr: "2023 - 2026", en: "2023 - 2026" }

/** Albums presented as the designer's own work (client-supplied logos are excluded). */
export const ownAlbums: Album[] = albums.filter((a) => a.origin !== "client" && a.works.some((w) => workPoster(w)))

export const pick = <T,>(v: Record<PLang, T>, lang: PLang): T => v[lang]

export const PORTFOLIO_PATH = "/designer"
export const CV_FILE = "CV-Ben-vino-Samson-Bruny"
export const PORTFOLIO_FILE = "Portfolio-Ben-vino-Samson-Bruny"
