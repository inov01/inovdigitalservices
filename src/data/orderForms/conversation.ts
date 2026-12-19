import { familyForService } from "./forms"
import type { Answer } from "./types"

const SERVICE_GUIDES: Record<string, { value: string; delivery: string; example: string }> = {
  logo: {
    value: "Aidez vos clients à reconnaître votre entreprise d’un coup d’œil, sur un profil comme sur une carte de visite.",
    delivery: "On vous présente une piste visuelle, on l’ajuste avec vos retours, puis on prépare les fichiers convenus pour vos supports.",
    example: "Je lance une boulangerie et j’ai besoin d’un logo pour Instagram et mes sachets.",
  },
  flyers: {
    value: "Faites passer l’essentiel en un regard : ce que vous annoncez, à qui et ce que la personne doit faire ensuite.",
    delivery: "On met vos informations en page, on vous montre le visuel pour relecture, puis on livre les fichiers convenus pour le web ou l’impression.",
    example: "J’organise une soirée et je veux que la date et le lieu se lisent tout de suite.",
  },
  video: {
    value: "Transformez vos clips en une vidéo claire, rythmée et adaptée à l’endroit où elle sera publiée.",
    delivery: "On assemble les images, on vous soumet un premier montage, puis on livre la version validée aux formats convenus.",
    example: "J’ai filmé mes produits au téléphone et je veux une courte vidéo pour Instagram.",
  },
  motion: {
    value: "Utilisez le mouvement pour expliquer une idée, mettre en avant un produit ou rendre un logo plus reconnaissable.",
    delivery: "On définit ce qui doit bouger et dans quel ordre, on vous soumet une version à revoir, puis on livre la vidéo finale.",
    example: "Je voudrais que mon logo s’anime au début de mes vidéos.",
  },
  generic: {
    value: "Dites-nous ce que vous voulez obtenir et où vous comptez l’utiliser. On vous aidera à choisir les bons supports.",
    delivery: "On confirme avec vous ce qui sera créé, on vous montre le travail pour recueillir vos retours, puis on livre les fichiers convenus.",
    example: "Je prépare un lancement et j’ai besoin de visuels que je pourrai publier.",
  },
}

export function serviceGuide(serviceId: number) {
  return SERVICE_GUIDES[familyForService(serviceId).id] ?? SERVICE_GUIDES.generic
}

const REPLIES: Record<string, Record<string, string>> = {
  deadline: {
    urgent: "Merci de nous le dire dès maintenant. L’équipe vérifiera si le délai est réalisable avant de vous le confirmer.",
    twoWeeks: "On a un repère. Cela nous aide à prévoir un moment pour vos retours avant la livraison.",
    month: "C’est noté. On pourra organiser la création et la relecture autour de votre échéance.",
    flexible: "Merci, c’est noté. On pourra proposer un calendrier adapté aux différentes étapes du projet.",
  },
  goal: {
    known: "On cherchera à rendre votre activité reconnaissable, même quand on voit le visuel très vite.",
    sell: "On veillera à ce que l’offre et la prochaine action soient faciles à repérer : commander, appeler ou écrire.",
    launch: "Pour un lancement, l’essentiel est qu’on comprenne vite ce qui est nouveau et à qui ça s’adresse.",
    modernize: "On pourra chercher ce qu’il faut rafraîchir sans perdre les repères que vos clients connaissent déjà.",
  },
  logoType: {
    text: "Le nom sera au premier plan. On vérifiera qu’il reste lisible, même en petit.",
    textSymbol: "Le nom et le symbole pourront fonctionner ensemble ; on regardera aussi si le symbole peut être utilisé seul.",
    symbol: "On se concentrera sur une forme qu’on peut reconnaître même à petite taille.",
  },
  flyerUse: {
    event: "La date et le lieu devront se repérer en un regard. On leur donnera une place claire dans le visuel.",
    promo: "On fera ressortir l’offre et la façon d’en profiter, plutôt que de tout mettre au même niveau.",
    party: "On peut donner le ton de la soirée par l’image sans laisser les horaires et le lieu passer au second plan.",
  },
  flyerOutput: {
    print: "On vérifiera avec vous le format attendu par l’imprimeur. INOV prépare le fichier ; l’impression elle-même est distincte.",
    digital: "On regardera surtout si le message se lit bien sur téléphone.",
    both: "Un visuel ne se lit pas pareil sur papier et sur téléphone. On précisera les deux formats à livrer dans la proposition.",
  },
  videoType: {
    social: "Sur les réseaux, les premières secondes comptent. On cherchera une entrée qui donne envie de rester.",
    interview: "On privilégiera une parole facile à suivre et des coupes qui gardent le sens des réponses.",
  },
  videoFootage: {
    yes: "Parfait, on pourra commencer par repérer les passages qui racontent le mieux votre histoire.",
    partial: "C’est déjà un point de départ. On regardera ce qui fonctionne avec vos images et ce qui manque.",
    no: "Pas de souci si vous n’avez rien filmé. Dites-nous ce que vous imaginez ; on précisera les éléments nécessaires au montage.",
  },
  motionType: {
    logo: "On cherchera un mouvement qui colle à votre marque et se termine sur un logo facile à reconnaître.",
    explainer: "On pourra découper votre idée en quelques scènes simples, dans l’ordre où le public doit les comprendre.",
    ad: "On mettra le message ou le produit au premier plan. L’animation servira à le faire remarquer, pas à le cacher.",
  },
  genericContent: {
    ready: "C’est un bon point de départ. On pourra se concentrer sur la manière de présenter vos textes et vos images.",
    partial: "Indiquez-nous ce que vous avez déjà : on pourra confirmer ensemble les éléments manquants.",
    create: "Ce n’est pas bloquant pour nous parler du projet. On précisera ce qui doit être préparé avant la création.",
  },
}

export function conversationReply(questionId: string, answer: Answer | undefined): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(REPLIES, questionId) || !answer) return undefined
  const choices = REPLIES[questionId]
  return (Array.isArray(answer) ? answer : [answer]).map((id) => Object.prototype.hasOwnProperty.call(choices, id) ? choices[id] : undefined).find(Boolean)
}
