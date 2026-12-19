import type { Choice, FormFamily, Question } from "./types"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Card with an admin-editable image slot (illustration by default). */
const card = (family: string, id: string, label: string, hint?: string): Choice => ({
  id, label, hint, imageKey: `style${cap(family)}${cap(id)}`,
})
const opts = (list: [string, string][]): Choice[] => list.map(([id, label]) => ({ id, label }))
export const DEADLINE_CHOICES = opts([["urgent", "Urgent (moins d'une semaine)"], ["twoWeeks", "Dans 2 semaines"], ["month", "Dans le mois"], ["flexible", "Flexible"]])

// ── Shared opening and closing steps, identical for every service ───────────
const OPENING: Question[] = [
  {
    id: "tier", type: "tier", required: true,
    title: "Quelle formule et quel budget vous conviennent ?",
    why: "La formule fixe le prix de départ, le nombre de révisions et le délai. Elle vient directement de notre barème.",
    example: "Standard convient à la plupart des projets ; Essentiel si le budget est serré ; Premium pour plus de retouches.",
  },
  {
    id: "deadline", type: "single", required: true,
    title: "Pour quand en avez-vous besoin ?",
    why: "Le délai décide de la priorité de votre projet dans notre planning.",
    example: "Un événement dans 10 jours demande un traitement prioritaire.",
    help: "Si c'est urgent, choisissez aussi l'option Express à l'étape des options : elle réduit le délai de moitié.",
    choices: DEADLINE_CHOICES,
  },
  {
    id: "projectName", type: "text", required: true, placeholder: "Nom de votre entreprise ou projet",
    title: "Comment s'appelle votre entreprise ou votre projet ?",
    why: "Le nom est l'élément central de la création et doit être écrit exactement comme vous le souhaitez.",
    example: "« Boulangerie Soleil Levant », avec les majuscules et accents voulus.",
  },
  {
    id: "sector", type: "single", required: true,
    title: "Dans quel secteur travaillez-vous ?",
    why: "Chaque secteur a ses codes visuels : on évite ainsi les créations hors sujet.",
    example: "Un restaurant n'utilise pas les mêmes couleurs qu'un cabinet comptable.",
    choices: opts([
      ["food", "Restauration et alimentaire"], ["fashion", "Mode et beauté"], ["tech", "Technologie et numérique"],
      ["services", "Services aux entreprises"], ["education", "Éducation et formation"], ["health", "Santé et bien-être"],
      ["events", "Événements, musique et culture"], ["association", "Association ou église"], ["other", "Autre secteur"],
    ]),
  },
  {
    id: "age", type: "single",
    title: "Depuis quand existe votre activité ?",
    why: "Un projet qui démarre n'a pas les mêmes besoins qu'une marque installée qui se modernise.",
    example: "« Je lance mon activité le mois prochain ».",
    choices: opts([["idea", "Ce n'est encore qu'une idée"], ["new", "Moins d'un an"], ["growing", "1 à 3 ans"], ["established", "Plus de 3 ans"]]),
  },
  {
    id: "size", type: "single",
    title: "Quelle est la taille de votre équipe ?",
    why: "Cela nous aide à ajuster le niveau de formalité et les usages prévus.",
    example: "Une personne seule, une petite équipe, une organisation établie.",
    choices: opts([["solo", "Je travaille seul(e)"], ["small", "2 à 10 personnes"], ["medium", "11 à 50 personnes"], ["large", "Plus de 50 personnes"]]),
  },
  {
    id: "goal", type: "multi", max: 2, required: true,
    title: "Que voulez-vous accomplir avec ce projet ? (2 choix maximum)",
    why: "L'objectif détermine ce qu'on met en avant : visibilité, vente, lancement ou image.",
    example: "« Lancer un nouveau produit » ne se traite pas comme « moderniser mon image ».",
    choices: opts([["known", "Me faire connaître"], ["sell", "Vendre davantage"], ["launch", "Lancer un produit ou un service"], ["modernize", "Moderniser mon image"], ["other", "Autre objectif"]]),
  },
  {
    id: "audience", type: "textarea", required: true, placeholder: "Âge, lieu, profil de vos clients",
    title: "Qui sont vos clients ?",
    why: "On ne dessine pas de la même manière pour des étudiants et pour des chefs d'entreprise.",
    example: "« Femmes de 25 à 45 ans à Port-au-Prince, actives sur Instagram ».",
    help: "Pensez à l'âge, au lieu, aux centres d'intérêt, au budget et à la manière dont ils vous découvrent.",
    suggestions: [
      { label: "Jeunes adultes en ville", value: "Jeunes adultes de 18 à 35 ans en ville, actifs sur Instagram et WhatsApp" },
      { label: "Familles et particuliers", value: "Familles et particuliers de ma ville, en quête de qualité au bon prix" },
      { label: "Entreprises locales", value: "Entreprises locales et professionnels qui cherchent un prestataire fiable" },
    ],
  },
  {
    id: "personality", type: "multi", max: 3, required: true,
    title: "Quelle personnalité pour la marque ? (3 mots maximum)",
    why: "Ces mots guident le ton de toute la création, mieux que de longues descriptions.",
    example: "« Chaleureux, local, rassurant » donnera un résultat très différent de « luxueux, audacieux, innovant ».",
    choices: opts([
      ["professional", "Professionnel"], ["warm", "Chaleureux"], ["luxurious", "Luxueux"], ["young", "Jeune"],
      ["bold", "Audacieux"], ["reassuring", "Rassurant"], ["local", "Local"], ["innovative", "Innovant"],
    ]),
    suggestions: [
      { label: "Sérieux et fiable", value: ["professional", "reassuring", "local"] },
      { label: "Moderne et dynamique", value: ["young", "innovative", "bold"] },
      { label: "Haut de gamme", value: ["luxurious", "professional", "innovative"] },
    ],
  },
]

const CLOSING: Question[] = [
  {
    id: "references", type: "links", max: 5,
    title: "Avez-vous des références que vous aimez ? (5 liens maximum)",
    why: "Une référence vaut mille explications : elle nous montre précisément ce qui vous plaît.",
    example: "Un lien Instagram, Pinterest, Behance ou un site dont le style vous inspire (https://…).",
  },
  {
    id: "referenceNotes", type: "textarea", placeholder: "Ce que vous aimez dans ces références",
    title: "Qu'aimez-vous dans ces références ?",
    why: "Couleurs, ambiance, typographie… on ne copie pas : on comprend ce qui vous parle.",
    example: "« J'aime la simplicité et les couleurs chaudes du premier lien ».",
  },
  {
    id: "files", type: "files", max: 10,
    title: "Avez-vous des fichiers à nous envoyer ?",
    why: "Logo existant, photos, textes ou charte graphique évitent de repartir de zéro.",
    example: "Votre logo en PNG, 3 photos du produit et un document avec vos textes.",
    help: "Formats acceptés : images, PDF, documents, archives ZIP et fichiers de design. 20 Mo par fichier, 10 fichiers maximum. Pour des fichiers plus lourds, utilisez un lien (Drive, WeTransfer) dans la question des références.",
  },
  {
    id: "extra", type: "textarea", placeholder: "Une précision, une contrainte, une idée…",
    title: "Autre chose à nous dire ?",
    why: "Tout ce qui n'entrait pas dans les questions précédentes.",
    example: "« Le logo doit rester lisible sur un fond sombre ».",
  },
  {
    id: "contact", type: "contact", required: true,
    title: "Comment pouvons-nous vous joindre ?",
    why: "Pour vous envoyer votre brief et vous répondre rapidement.",
    example: "Un numéro WhatsApp nous permet de valider un détail en quelques minutes.",
  },
  { id: "recap", type: "recap", title: "Vérifiez votre demande" },
]

const GROUPS: Question = { id: "__groups", type: "optionGroup", title: "" }

const STYLE_BY_PERSONALITY = (a: Record<string, string[]>) => ({
  q: "personality",
  map: Object.fromEntries(Object.entries(a).map(([k, ids]) => [k, [{ label: "Selon vos mots-clés", value: ids }]])),
})

// ── Families ───────────────────────────────────────────────────────────────
const LOGO: FormFamily = {
  id: "logo", label: "Logo et identité",
  steps: [
    {
      id: "logoType", type: "cards", max: 1, required: true,
      title: "Quel type de logo imaginez-vous ?",
      why: "Chaque type a un usage différent : un logo en texte seul se lit mieux de loin qu'un emblème détaillé.",
      example: "Nike est un symbole, Coca-Cola un texte, Starbucks un emblème.",
      help: "En cas de doute, « Texte et symbole » est le plus polyvalent : il peut s'utiliser ensemble ou séparément.",
      choices: [
        card("logo", "text", "Texte seul"), card("logo", "symbol", "Symbole seul"), card("logo", "textSymbol", "Texte et symbole"),
        card("logo", "emblem", "Emblème"), card("logo", "mascot", "Mascotte"), card("logo", "monogram", "Monogramme"),
      ],
      suggestions: [
        { label: "Le plus polyvalent", value: "textSymbol" }, { label: "Simple et lisible", value: "text" }, { label: "Initiales élégantes", value: "monogram" },
      ],
    },
    {
      id: "logoStyle", type: "cards", max: 3, required: true,
      title: "Quels styles vous attirent ? (3 maximum, par ordre de préférence)",
      why: "Montrer vaut mieux que décrire : vos choix nous donnent la direction graphique.",
      example: "Premier choix « minimaliste », deuxième « géométrique ».",
      choices: [
        card("logo", "minimal", "Minimaliste"), card("logo", "luxe", "Luxe et élégant"), card("logo", "modern", "Moderne"),
        card("logo", "playful", "Ludique"), card("logo", "bold", "Audacieux"), card("logo", "retro", "Rétro et vintage"),
        card("logo", "craft", "Artisanal et organique"), card("logo", "geometric", "Géométrique"),
        card("logo", "tech", "Technologique"), card("logo", "handwritten", "Manuscrit"),
      ],
      suggestBy: STYLE_BY_PERSONALITY({
        professional: ["minimal", "modern", "geometric"], warm: ["craft", "handwritten", "playful"], luxurious: ["luxe", "minimal", "geometric"],
        young: ["playful", "bold", "modern"], bold: ["bold", "geometric", "retro"], reassuring: ["modern", "minimal", "craft"],
        local: ["craft", "retro", "handwritten"], innovative: ["tech", "modern", "geometric"],
      }),
      suggestions: [
        { label: "Valeurs sûres", value: ["minimal", "modern", "geometric"] }, { label: "Chaleureux", value: ["craft", "handwritten", "playful"] }, { label: "Premium", value: ["luxe", "minimal", "geometric"] },
      ],
    },
    {
      id: "logoPalette", type: "colors", max: 3,
      title: "Quelles palettes vous inspirent ? (3 maximum)",
      why: "Les couleurs portent une émotion avant même la lecture du logo.",
      example: "Bleu et blanc rassurent ; orange et jaune donnent de l'énergie.",
      choices: [
        { id: "ocean", label: "Océan", swatch: ["#0B3C5D", "#328CC1", "#D9B310"] }, { id: "sunset", label: "Coucher de soleil", swatch: ["#F25C05", "#F29F05", "#8C1C13"] },
        { id: "forest", label: "Forêt", swatch: ["#1B4332", "#52B788", "#D8F3DC"] }, { id: "royal", label: "Royal", swatch: ["#2D1E5F", "#7B4BB7", "#E5C07B"] },
        { id: "mono", label: "Noir et blanc", swatch: ["#111111", "#777777", "#FFFFFF"] }, { id: "candy", label: "Pop", swatch: ["#FF3D81", "#FFD23F", "#3BCEAC"] },
        { id: "earth", label: "Terre", swatch: ["#6F4E37", "#C08552", "#F3E9DC"] }, { id: "rose", label: "Rose et or", swatch: ["#D4838F", "#F2D0D9", "#C9A227"] },
      ],
    },
    {
      id: "logoColors", type: "textarea", placeholder: "Couleurs à utiliser absolument, couleurs à éviter",
      title: "Des couleurs imposées ou à éviter ?",
      why: "Une couleur liée à un concurrent ou à une religion peut poser problème : mieux vaut le savoir avant.",
      example: "« Utiliser le vert de mon enseigne, éviter le rouge ».",
    },
    {
      id: "logoFont", type: "cards", max: 1,
      title: "Quel style de lettres préférez-vous ?",
      why: "La typographie représente la moitié de l'impression du logo.",
      example: "Avec empattements : classique ; sans empattement : moderne.",
      choices: [card("logo", "serif", "Avec empattements"), card("logo", "sans", "Sans empattement"), card("logo", "script", "Manuscrite"), card("logo", "display", "Décorative")],
      suggestions: [{ label: "Moderne", value: "sans" }, { label: "Classique", value: "serif" }, { label: "Personnel", value: "script" }],
    },
    {
      id: "logoSymbols", type: "textarea", placeholder: "Initiales, nature, animal, objet, forme… et ce qu'il faut éviter",
      title: "Des symboles ou idées à représenter ?",
      why: "Vos idées guident la recherche visuelle, et vos interdits nous évitent des pistes inutiles.",
      example: "« Une feuille et mes initiales M.K. ; pas d'animaux ».",
      suggestions: [
        { label: "Initiales", value: "Les initiales du nom, dans une forme simple" }, { label: "Nature", value: "Un élément de nature (feuille, soleil, vague)" }, { label: "Forme abstraite", value: "Une forme abstraite géométrique" },
      ],
    },
    {
      id: "logoUses", type: "multi", required: true,
      title: "Où sera utilisé le logo ?",
      why: "Un logo pour une enseigne doit rester lisible de loin ; sur un réseau social, il doit tenir dans un petit rond.",
      example: "Réseaux sociaux et cartes de visite.",
      choices: opts([["social", "Réseaux sociaux"], ["sign", "Enseigne"], ["packaging", "Packaging"], ["clothes", "Vêtements"], ["web", "Site web"], ["cards", "Cartes de visite"]]),
    },
    {
      id: "logoLeads", type: "single",
      title: "Combien de pistes de départ souhaitez-vous voir ?",
      why: "Plusieurs pistes comparent des directions ; une seule permet d'aller plus vite vers la finition.",
      example: "Trois pistes pour hésiter entre plusieurs styles.",
      choices: opts([["1", "1 piste, la meilleure"], ["2", "2 pistes"], ["3", "3 pistes différentes"]]),
    },
    GROUPS,
  ],
}

const FLYER: FormFamily = {
  id: "flyers", label: "Flyers et affiches",
  steps: [
    {
      id: "flyerUse", type: "single", required: true,
      title: "Pour quel usage est ce support ?",
      why: "Une affiche de concert et une annonce institutionnelle ne se construisent pas pareil.",
      example: "Soirée DJ, promotion, annonce d'ouverture.",
      choices: opts([["event", "Événement"], ["promo", "Promotion"], ["party", "Concert ou soirée"], ["institution", "Annonce institutionnelle"], ["other", "Autre"]]),
    },
    {
      id: "flyerFormat", type: "single", required: true,
      title: "Quel format ?",
      why: "Le format détermine la taille des textes et la mise en page.",
      example: "A4 pour un flyer distribué, A3 pour un affichage, vertical pour une story.",
      help: "Pas sûr ? Le format A4 convient aux flyers imprimés ; le format vertical 9:16 aux stories et statuts WhatsApp.",
      choices: opts([["a5", "A5 (petit flyer)"], ["a4", "A4"], ["a3", "A3"], ["a2", "A2 (grande affiche)"], ["square", "Carré réseaux sociaux"], ["vertical", "Vertical réseaux sociaux"], ["other", "Autre format"]]),
      suggestions: [{ label: "Flyer imprimé", value: "a5" }, { label: "Affiche murale", value: "a3" }, { label: "Réseaux sociaux", value: "vertical" }],
    },
    {
      id: "flyerOrientation", type: "single",
      title: "Portrait ou paysage ?",
      why: "L'orientation change toute la composition.",
      example: "Portrait pour une affiche classique.",
      choices: opts([["portrait", "Portrait (vertical)"], ["landscape", "Paysage (horizontal)"]]),
    },
    {
      id: "flyerInfos", type: "multi", required: true,
      title: "Quelles informations doivent apparaître ?",
      why: "Chaque information ajoutée réduit la place des autres : on hiérarchise ensemble.",
      example: "Titre, date, lieu et un numéro WhatsApp.",
      choices: opts([["title", "Titre"], ["date", "Date"], ["place", "Lieu"], ["program", "Programme"], ["contacts", "Contacts"], ["partners", "Logos de partenaires"], ["qr", "QR code"]]),
    },
    {
      id: "flyerText", type: "textarea", required: true, placeholder: "Collez ici les textes exacts : titre, dates, lieu, numéros…",
      title: "Quels sont les textes exacts à écrire ?",
      why: "Une faute dans une date ou un numéro coûte cher une fois imprimé : on part de vos textes.",
      example: "« Grande soirée Kompa — samedi 14 février, 20 h — Pétion-Ville — 509 00 00 0000 ».",
    },
    {
      id: "flyerLang", type: "single",
      title: "Dans quelle langue ?",
      why: "La langue change la longueur des textes et donc la mise en page.",
      example: "Créole pour un public local, français et anglais pour une diaspora.",
      choices: opts([["fr", "Français"], ["ht", "Créole"], ["en", "Anglais"], ["multi", "Plusieurs langues"]]),
    },
    {
      id: "flyerImages", type: "single",
      title: "D'où viennent les images ?",
      why: "Des photos de qualité changent complètement le rendu final.",
      example: "Vous fournissez la photo de l'artiste, nous créons le reste.",
      choices: opts([["provided", "Je fournis mes photos"], ["designer", "Le designer s'en occupe"], ["illustrated", "Illustrations"]]),
    },
    {
      id: "flyerStyle", type: "cards", max: 3, required: true,
      title: "Quel style visuel ? (3 maximum, par ordre de préférence)",
      why: "Le style donne le ton avant même qu'on lise le texte.",
      example: "« Audacieux et coloré » pour une soirée, « élégant et sobre » pour un gala.",
      choices: [
        card("flyers", "bold", "Audacieux et coloré"), card("flyers", "elegant", "Élégant et sobre"), card("flyers", "typo", "Typographique"),
        card("flyers", "retro", "Rétro"), card("flyers", "illustrated", "Illustré"), card("flyers", "photo", "Photographique"),
      ],
      suggestions: [{ label: "Fête", value: ["bold", "typo", "retro"] }, { label: "Chic", value: ["elegant", "photo", "typo"] }, { label: "Créatif", value: ["illustrated", "bold", "retro"] }],
    },
    {
      id: "flyerOutput", type: "single", required: true,
      title: "Sera-t-il imprimé ou diffusé en ligne ?",
      why: "Pour l'impression, on prépare un fichier avec marges et fonds perdus ; pour l'écran, un format optimisé.",
      example: "Impression chez votre imprimeur et publication sur Instagram : « les deux ».",
      choices: opts([["print", "Impression"], ["digital", "Numérique"], ["both", "Les deux"]]),
    },
    GROUPS,
  ],
}

const VIDEO: FormFamily = {
  id: "video", label: "Montage vidéo",
  steps: [
    {
      id: "videoType", type: "single", required: true,
      title: "Quel type de vidéo ?",
      why: "Une publicité, un clip et une interview n'ont pas le même rythme de montage.",
      example: "Publicité de 30 secondes pour Instagram.",
      choices: opts([["ad", "Publicité"], ["event", "Événement"], ["interview", "Interview"], ["clip", "Clip"], ["training", "Formation"], ["social", "Contenu réseaux sociaux"]]),
    },
    {
      id: "videoFootage", type: "single", required: true,
      title: "Avez-vous déjà vos images et vos sons ?",
      why: "Cela détermine si l'on monte vos rushes ou si l'on doit chercher des éléments complémentaires.",
      example: "« Oui, 12 clips filmés au téléphone ».",
      help: "Envoyez les fichiers à l'étape des fichiers, ou donnez un lien Drive/WeTransfer dans les références.",
      choices: opts([["yes", "Oui, tout est prêt"], ["partial", "Une partie seulement"], ["no", "Non, j'ai besoin d'aide"]]),
    },
    {
      id: "videoStyle", type: "cards", max: 3, required: true,
      title: "Quel style de montage ? (3 maximum, par ordre de préférence)",
      why: "Le rythme et les transitions changent complètement l'impression laissée.",
      example: "Rythme rapide et sous-titres pour TikTok, plans longs pour une interview.",
      choices: [
        card("video", "dynamic", "Rapide et dynamique"), card("video", "cinema", "Cinématographique"), card("video", "clean", "Sobre et clair"),
        card("video", "social", "Tendance réseaux"), card("video", "corporate", "Corporate"), card("video", "documentary", "Documentaire"),
      ],
      suggestions: [{ label: "Réseaux sociaux", value: ["social", "dynamic", "clean"] }, { label: "Image soignée", value: ["cinema", "clean", "corporate"] }, { label: "Récit", value: ["documentary", "cinema", "clean"] }],
    },
    {
      id: "videoSubtitles", type: "single",
      title: "Voulez-vous des sous-titres ?",
      why: "Plus de la moitié des vidéos sont regardées sans le son.",
      example: "Sous-titres en français et en anglais.",
      choices: opts([["yes", "Oui, dans la langue de la vidéo"], ["translated", "Oui, traduits"], ["no", "Non"]]),
    },
    {
      id: "videoMusic", type: "single",
      title: "Et la musique ?",
      why: "La musique donne le rythme, mais doit être libre de droits pour être publiée sans risque.",
      example: "Une musique libre de droits énergique.",
      choices: opts([["provided", "Je la fournis"], ["find", "À trouver pour moi"], ["none", "Sans musique"]]),
    },
    {
      id: "videoPlatforms", type: "multi", required: true,
      title: "Où sera-t-elle diffusée ?",
      why: "Chaque plateforme a son format et sa durée idéale.",
      example: "Instagram et TikTok en vertical, YouTube en horizontal.",
      choices: opts([["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["tv", "Télévision"], ["site", "Site web"]]),
    },
    GROUPS,
  ],
}

const MOTION: FormFamily = {
  id: "motion", label: "Motion design",
  steps: [
    {
      id: "motionType", type: "single", required: true,
      title: "Quel type d'animation ?",
      why: "Le type d'animation décide du temps de création et des éléments dont on a besoin.",
      example: "Logo animé de 5 secondes pour l'intro de vos vidéos.",
      choices: opts([["logo", "Logo animé"], ["intro", "Intro vidéo"], ["explainer", "Vidéo explicative"], ["ad", "Publicité réseaux sociaux"], ["text", "Textes animés"], ["other", "Autre"]]),
    },
    {
      id: "motionStyle", type: "cards", max: 3, required: true,
      title: "Quel style d'animation ? (3 maximum, par ordre de préférence)",
      why: "Un style plat n'a ni le coût ni le rendu d'une animation 3D.",
      example: "2D plat pour une vidéo explicative, 3D pour un produit.",
      choices: [
        card("motion", "flat", "2D plat"), card("motion", "typo", "Typographique"), card("motion", "threed", "3D"),
        card("motion", "hand", "Dessiné à la main"), card("motion", "fast", "Dynamique et rapide"), card("motion", "smooth", "Doux et fluide"),
      ],
      suggestions: [{ label: "Explicatif", value: ["flat", "smooth", "typo"] }, { label: "Impact", value: ["fast", "typo", "threed"] }, { label: "Créatif", value: ["hand", "smooth", "flat"] }],
    },
    {
      id: "motionScript", type: "single",
      title: "Avez-vous le texte ou le script ?",
      why: "Le script fixe la durée et le rythme de l'animation.",
      example: "« Voici mes 4 phrases à faire apparaître ».",
      choices: opts([["provided", "Je le fournis"], ["write", "À rédiger pour moi"]]),
    },
    {
      id: "motionVoice", type: "single",
      title: "Voix off et musique ?",
      why: "Le son compte pour moitié dans une animation réussie.",
      example: "Musique libre de droits, sans voix off.",
      choices: opts([["provided", "Je les fournis"], ["find", "À trouver pour moi"], ["none", "Sans voix off ni musique"]]),
    },
    {
      id: "motionPlatforms", type: "multi", required: true,
      title: "Où sera diffusée l'animation ?",
      why: "Le format et la zone sûre des textes changent selon la plateforme.",
      example: "Instagram Reels et YouTube.",
      choices: opts([["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["facebook", "Facebook"], ["tv", "Télévision"], ["site", "Site web"]]),
    },
    GROUPS,
  ],
}

// Base template for every other service of the barème.
const GENERIC: FormFamily = {
  id: "generic", label: "Création graphique",
  steps: [
    {
      id: "deliverable", type: "textarea", required: true, placeholder: "Décrivez ce que vous voulez obtenir",
      title: "Que voulez-vous que nous créions exactement ?",
      why: "C'est la base du cahier des charges remis au designer.",
      example: "« Un menu A4 recto verso pour mon restaurant, 25 plats ».",
      help: "Citez le support, la quantité (nombre de pages, de déclinaisons) et l'usage prévu.",
    },
    {
      id: "genericStyle", type: "cards", max: 3, required: true,
      title: "Quel style vous attire ? (3 maximum, par ordre de préférence)",
      why: "Le style oriente toutes les décisions graphiques.",
      example: "« Épuré » pour un cabinet, « coloré » pour une boutique de jeux.",
      choices: [
        card("generic", "clean", "Épuré"), card("generic", "bold", "Audacieux"), card("generic", "elegant", "Élégant"),
        card("generic", "playful", "Ludique"), card("generic", "vintage", "Rétro"), card("generic", "tech", "Moderne et tech"),
      ],
      suggestBy: STYLE_BY_PERSONALITY({
        professional: ["clean", "elegant", "tech"], warm: ["playful", "vintage", "clean"], luxurious: ["elegant", "clean", "tech"],
        young: ["playful", "bold", "tech"], bold: ["bold", "tech", "vintage"], reassuring: ["clean", "elegant", "vintage"],
        local: ["vintage", "playful", "clean"], innovative: ["tech", "bold", "clean"],
      }),
      suggestions: [{ label: "Valeurs sûres", value: ["clean", "elegant", "tech"] }, { label: "Énergie", value: ["bold", "playful", "tech"] }, { label: "Authentique", value: ["vintage", "playful", "clean"] }],
    },
    {
      id: "genericUse", type: "multi", required: true,
      title: "Où sera utilisé le résultat ?",
      why: "L'usage détermine les formats de fichier et la résolution.",
      example: "Impression et réseaux sociaux.",
      choices: opts([["print", "Impression"], ["web", "Site web"], ["social", "Réseaux sociaux"], ["signage", "Enseigne ou affichage"], ["other", "Autre"]]),
    },
    {
      id: "genericFormat", type: "text", placeholder: "Dimensions, nombre de pages, format…",
      title: "Quel format ou quelles dimensions ?",
      why: "Les dimensions évitent une reprise coûteuse au moment de l'impression.",
      example: "« A4, recto verso » ou « 90 × 50 mm ».",
      help: "Si vous ne savez pas, utilisez « Je ne sais pas, aide-moi » : nous vous proposons un format courant.",
      suggestions: [{ label: "A4 (21 × 29,7 cm)", value: "A4, 21 × 29,7 cm" }, { label: "Carte (90 × 50 mm)", value: "Format carte de visite, 90 × 50 mm" }, { label: "Réseaux (1080 × 1350 px)", value: "Format réseaux sociaux, 1080 × 1350 px" }],
    },
    {
      id: "genericContent", type: "single",
      title: "Les textes et les images sont-ils prêts ?",
      why: "Sans contenu, le designer ne peut pas finaliser : on prévoit alors de l'aide.",
      example: "« Textes prêts, photos à trouver ».",
      choices: opts([["ready", "Tout est prêt"], ["partial", "En partie"], ["create", "Il faut tout créer"]]),
    },
    GROUPS,
  ],
}

export const FAMILIES: Record<string, FormFamily> = { logo: LOGO, flyers: FLYER, video: VIDEO, motion: MOTION, generic: GENERIC }

/** Barème service id -> form family. Unlisted services use the generic base. */
const FAMILY_BY_SERVICE: Record<number, string> = {
  2: "logo", 32: "logo",
  9: "flyers", 10: "flyers", 12: "flyers", 15: "flyers", 18: "flyers", 21: "flyers", 26: "flyers", 28: "flyers",
  4: "video",
  3: "motion", 5: "motion", 29: "motion",
}
export const familyForService = (serviceId: number): FormFamily => FAMILIES[FAMILY_BY_SERVICE[serviceId] ?? "generic"]

/** Short URLs kept from the previous brief pages. */
export const SLUG_TO_SERVICE: Record<string, number> = { logo: 2, flyers: 9, video: 4, motion: 5 }

export const OPENING_STEPS = OPENING
export const CLOSING_STEPS = CLOSING

/** Every admin-editable card image slot, for the admin screen. */
export function styleCardSlots(): { key: string; label: string }[] {
  return Object.values(FAMILIES).flatMap((f) =>
    f.steps.flatMap((s) => (s.choices ?? []).filter((c) => c.imageKey).map((c) => ({ key: c.imageKey!, label: `${f.label} : ${s.title.split(" ? ")[0].replace(/ \(.*/, "")} — ${c.label}` }))),
  )
}
