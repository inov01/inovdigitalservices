// Automatic "what is it / what is it for" text for each line of a proforma.
// Catalogue services reuse their own description and advantage. Custom services
// (typed by hand in the admin) get a text inferred from keywords in their name.

export interface ServiceBlurb {
  /** What the service consists of. */
  desc: string
  /** What it is useful for (the benefit for the client). */
  use: string
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

const RULES: { re: RegExp; blurb: ServiceBlurb }[] = [
  {
    re: /redesign|refonte|retravail|reprise|\bia\b|intelligence artificielle|midjourney/,
    blurb: {
      desc: "Reprise professionnelle d'une création existante : nous gardons l'idée et l'ambiance, puis nous la redessinons proprement (textes nets, détails corrigés, haute résolution).",
      use: "Obtenir un rendu propre, original et utilisable commercialement à partir d'une base que vous avez déjà.",
    },
  },
  {
    re: /vectori/,
    blurb: {
      desc: "Transformation de votre image ou logo en fichier vectoriel net, redimensionnable à l'infini, livré en SVG, AI ou PDF.",
      use: "Imprimer en tout format (affiche, textile, enseigne) sans perte de qualité et faciliter les futures modifications.",
    },
  },
  {
    re: /boite|coffret|etui|carton|packaging|emballage|pochette|sachet/,
    blurb: {
      desc: "Conception de l'emballage : plan de découpe aux bonnes dimensions, design de toutes les faces, mockup 3D et fichier prêt pour l'imprimeur.",
      use: "Protéger le produit, le démarquer en rayon et lui donner une image soignée dès le premier regard.",
    },
  },
  {
    re: /logo|identite|branding|marque|charte/,
    blurb: {
      desc: "Création ou adaptation de votre identité visuelle à partir de votre brief : symbole, typographie et couleurs, livrés pour le web et l'impression.",
      use: "Donner à votre activité une signature visuelle reconnaissable, cohérente et professionnelle.",
    },
  },
  {
    re: /flyer|affiche|poster|depliant|brochure|catalogue|bannière|banniere|roll-?up|kakemono/,
    blurb: {
      desc: "Conception du support de communication : hiérarchie claire du message, visuels soignés et fichier prêt pour l'impression ou la diffusion en ligne.",
      use: "Faire passer votre message en quelques secondes et donner envie à vos clients de passer à l'action.",
    },
  },
  {
    re: /menu|restaurant|bar\b/,
    blurb: {
      desc: "Mise en page d'une carte de menu lisible et appétissante, prête à imprimer ou à partager en PDF.",
      use: "Mettre vos plats en valeur et faciliter le choix de vos clients.",
    },
  },
  {
    re: /carte de visite|carte d'invitation|invitation|faire-?part|carte/,
    blurb: {
      desc: "Conception de la carte selon votre style et vos informations, recto ou recto-verso, prête à imprimer.",
      use: "Laisser une première impression mémorable et faciliter la prise de contact.",
    },
  },
  {
    re: /site|web|landing|page|vitrine/,
    blurb: {
      desc: "Création d'une page ou d'un site responsive : mise en page sur mesure, sections claires et formulaire de contact.",
      use: "Être visible en ligne 24 h sur 24, rassurer vos clients et recevoir des demandes plus facilement.",
    },
  },
  {
    re: /video|montage|animation|motion|reel|story/,
    blurb: {
      desc: "Réalisation de la vidéo ou de l'animation : montage, rythme, habillage graphique et formats adaptés aux réseaux sociaux.",
      use: "Capter l'attention dans le flux des réseaux et rendre votre message plus vivant et plus mémorable.",
    },
  },
  {
    re: /retouche|photo|detour|colori/,
    blurb: {
      desc: "Retouche professionnelle de vos images : lumière, couleurs, nettoyage, détourage et corrections ciblées.",
      use: "Présenter des visuels propres et attrayants, à la hauteur de votre image de marque.",
    },
  },
  {
    re: /etiquette|sticker|autocollant/,
    blurb: {
      desc: "Conception de l'étiquette ou de la planche de stickers, aux bonnes dimensions et prête pour l'impression et la découpe.",
      use: "Identifier votre produit, informer le client et renforcer la reconnaissance de votre marque.",
    },
  },
  {
    re: /reseau|social|instagram|facebook|tiktok|linkedin|publication|post\b/,
    blurb: {
      desc: "Création de visuels adaptés aux formats de chaque réseau social, avec un style cohérent d'une publication à l'autre.",
      use: "Soigner votre présence en ligne et rendre votre page reconnaissable et professionnelle.",
    },
  },
  {
    re: /presentation|powerpoint|pitch|diaporama/,
    blurb: {
      desc: "Mise en page d'une présentation claire et percutante, avec structure du message, visuels et animations sobres.",
      use: "Convaincre vos clients, partenaires ou investisseurs lors de vos réunions et de vos pitchs.",
    },
  },
  {
    re: /illustration|mascotte|dessin|personnage/,
    blurb: {
      desc: "Création d'une illustration ou d'un personnage original, livré en fichier vectoriel utilisable sur tous vos supports.",
      use: "Donner à votre marque un visage unique que vos clients retiennent facilement.",
    },
  },
  {
    re: /impression|imprim|print|tirage/,
    blurb: {
      desc: "Impression professionnelle des supports livrés, avec contrôle de la qualité des couleurs et du format.",
      use: "Recevoir vos supports prêts à distribuer, sans démarche supplémentaire.",
    },
  },
  {
    re: /livraison|transport|deplacement|expedition/,
    blurb: {
      desc: "Acheminement des livrables ou des supports imprimés jusqu'à l'adresse convenue.",
      use: "Vous éviter les déplacements et recevoir votre commande dans les meilleurs délais.",
    },
  },
  {
    re: /conseil|consultation|formation|accompagnement|coaching|strategie/,
    blurb: {
      desc: "Accompagnement personnalisé : analyse de votre situation, recommandations concrètes et plan d'action adapté à votre activité.",
      use: "Prendre de meilleures décisions et gagner du temps en évitant les erreurs courantes.",
    },
  },
]

const FALLBACK: ServiceBlurb = {
  desc: "Prestation réalisée sur mesure selon votre brief : cadrage du besoin, création, ajustements dans le cadre des révisions convenues et livraison des fichiers finaux.",
  use: "Répondre précisément à votre besoin avec un résultat adapté à votre activité.",
}

/** Text inferred from the name of a custom service. */
export function describeCustomService(name: string): ServiceBlurb {
  const n = norm(name)
  return RULES.find((r) => r.re.test(n))?.blurb ?? FALLBACK
}

/** Text for a catalogue service: its own description and advantage. */
export function describeCatalogService(s: { desc: string; advantage: string }): ServiceBlurb {
  return { desc: s.desc, use: s.advantage }
}
