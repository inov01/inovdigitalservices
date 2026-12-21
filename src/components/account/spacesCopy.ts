import type { Lang } from "../../i18n/translations"
import type { SpaceKey } from "../../lib/accountSpaces"

type Space = { name: string; desc: string; join: string; open: string }
export type HubCopy = {
  tagline: string
  hello: (name: string) => string
  intro: string
  note: string
  spaces: string
  back: string
  active: string; pending: string; review: string; loading: string
  inviteOnly: string
} & Record<SpaceKey, Space>

export const HUB_COPY: Record<Lang, HubCopy> = {
  fr: {
    tagline: "Un seul compte pour suivre vos demandes, recommander INOV, collaborer, vous former ou former à votre tour.",
    hello: (n) => `Bonjour ${n}, bienvenue dans votre espace INOV`,
    intro: "Votre compte INOV regroupe tout au même endroit : le suivi de vos devis, proformas et paiements, mais aussi des espaces pour recommander le studio, proposer vos services, suivre des formations ou en donner. Ouvrez celui qui vous correspond, et ajoutez les autres quand vous voulez.",
    note: "Gratuit et sans engagement : utilisez seulement les espaces qui vous intéressent.",
    spaces: "Vos espaces", back: "Tous mes espaces",
    active: "Actif", pending: "En cours d’examen", review: "Voir le statut", loading: "Chargement…",
    inviteOnly: "Sur invitation, pour les collaborateurs approuvés. Candidatez d’abord comme collaborateur, ou contactez-nous.",
    client: { name: "Espace client", desc: "Suivez vos demandes, devis, proformas et paiements au même endroit.", join: "Faire ma première demande", open: "Ouvrir l’espace client" },
    ambassador: { name: "Espace ambassadeur", desc: "Recommandez INOV avec votre lien personnel et gagnez un crédit sur chaque commande confirmée. Votre lien est déjà prêt.", join: "Devenir ambassadeur", open: "Ouvrir l’espace ambassadeur" },
    collaborator: { name: "Espace collaborateur", desc: "Proposez vos compétences aux missions INOV et suivez l’état de votre candidature.", join: "Devenir collaborateur", open: "Ouvrir l’espace collaborateur" },
    student: { name: "Espace étudiant", desc: "Accédez à vos formations, activez les accès gratuits et reprenez là où vous en étiez.", join: "Devenir étudiant", open: "Ouvrir l’espace étudiant" },
    instructor: { name: "Espace formateur", desc: "Partagez votre expertise en formation : candidature, contrat et suivi, sur invitation.", join: "Devenir formateur", open: "Ouvrir l’espace formateur" },
  },
  en: {
    tagline: "One account to follow your requests, recommend INOV, collaborate, learn, or teach.",
    hello: (n) => `Hello ${n}, welcome to your INOV space`,
    intro: "Your INOV account brings everything together: tracking your quotes, proformas and payments, plus spaces to recommend the studio, offer your services, take courses or teach them. Open the one that suits you and add the others whenever you like.",
    note: "Free and no commitment: use only the spaces you care about.",
    spaces: "Your spaces", back: "All my spaces",
    active: "Active", pending: "Under review", review: "View status", loading: "Loading…",
    inviteOnly: "By invitation, for approved collaborators. Apply as a collaborator first, or contact us.",
    client: { name: "Client space", desc: "Track your requests, quotes, proformas and payments in one place.", join: "Make my first request", open: "Open client space" },
    ambassador: { name: "Ambassador space", desc: "Recommend INOV with your personal link and earn a credit on every confirmed order. Your link is already ready.", join: "Become an ambassador", open: "Open ambassador space" },
    collaborator: { name: "Collaborator space", desc: "Offer your skills for INOV missions and follow your application.", join: "Become a collaborator", open: "Open collaborator space" },
    student: { name: "Student space", desc: "Access your courses, activate free access and pick up where you left off.", join: "Become a student", open: "Open student space" },
    instructor: { name: "Instructor space", desc: "Share your expertise through courses: application, contract and follow-up, by invitation.", join: "Become an instructor", open: "Open instructor space" },
  },
  es: {
    tagline: "Una sola cuenta para seguir tus solicitudes, recomendar INOV, colaborar, formarte o formar a otros.",
    hello: (n) => `Hola ${n}, bienvenido a tu espacio INOV`,
    intro: "Tu cuenta INOV reúne todo en un solo lugar: el seguimiento de tus presupuestos, proformas y pagos, y también espacios para recomendar el estudio, ofrecer tus servicios, seguir cursos o impartirlos. Abre el que te corresponda y añade los demás cuando quieras.",
    note: "Gratis y sin compromiso: usa solo los espacios que te interesen.",
    spaces: "Tus espacios", back: "Todos mis espacios",
    active: "Activo", pending: "En revisión", review: "Ver el estado", loading: "Cargando…",
    inviteOnly: "Por invitación, para colaboradores aprobados. Postula primero como colaborador o contáctanos.",
    client: { name: "Espacio cliente", desc: "Sigue tus solicitudes, presupuestos, proformas y pagos en un solo lugar.", join: "Hacer mi primera solicitud", open: "Abrir el espacio cliente" },
    ambassador: { name: "Espacio embajador", desc: "Recomienda INOV con tu enlace personal y gana un crédito por cada pedido confirmado. Tu enlace ya está listo.", join: "Ser embajador", open: "Abrir el espacio embajador" },
    collaborator: { name: "Espacio colaborador", desc: "Ofrece tus habilidades para las misiones de INOV y sigue el estado de tu candidatura.", join: "Ser colaborador", open: "Abrir el espacio colaborador" },
    student: { name: "Espacio estudiante", desc: "Accede a tus cursos, activa los accesos gratuitos y retoma donde lo dejaste.", join: "Ser estudiante", open: "Abrir el espacio estudiante" },
    instructor: { name: "Espacio formador", desc: "Comparte tu experiencia con cursos: candidatura, contrato y seguimiento, por invitación.", join: "Ser formador", open: "Abrir el espacio formador" },
  },
  ht: {
    tagline: "Yon sèl kont pou swiv demann ou yo, rekòmande INOV, kolabore, aprann oswa fòme lòt moun.",
    hello: (n) => `Bonjou ${n}, byenveni nan espas INOV ou`,
    intro: "Kont INOV ou rasanble tout bagay nan yon sèl kote: swivi devis, proforma ak peman ou yo, men tou espas pou rekòmande estidyo a, ofri sèvis ou, swiv fòmasyon oswa bay yo. Louvri sa ki konvni ou, epi ajoute lòt yo lè ou vle.",
    note: "Gratis e san angajman: sèvi sèlman ak espas ki enterese w yo.",
    spaces: "Espas ou yo", back: "Tout espas mwen yo",
    active: "Aktif", pending: "Ap egzamine", review: "Gade estati a", loading: "Ap chaje…",
    inviteOnly: "Sou envitasyon, pou kolaboratè ki apwouve yo. Kandida kòm kolaboratè dabò, oswa kontakte nou.",
    client: { name: "Espas kliyan", desc: "Swiv demann, devis, proforma ak peman ou yo nan yon sèl kote.", join: "Fè premye demann mwen", open: "Louvri espas kliyan" },
    ambassador: { name: "Espas anbasadè", desc: "Rekòmande INOV ak lyen pèsonèl ou epi genyen yon kredi sou chak kòmand konfime. Lyen ou deja pare.", join: "Vin anbasadè", open: "Louvri espas anbasadè" },
    collaborator: { name: "Espas kolaboratè", desc: "Ofri konpetans ou pou misyon INOV yo epi swiv eta kandidati ou.", join: "Vin kolaboratè", open: "Louvri espas kolaboratè" },
    student: { name: "Espas etidyan", desc: "Jwenn aksè ak fòmasyon ou yo, aktive aksè gratis epi kontinye kote ou te rete a.", join: "Vin etidyan", open: "Louvri espas etidyan" },
    instructor: { name: "Espas fòmatè", desc: "Pataje ekspètiz ou nan fòmasyon: kandidati, kontra ak swivi, sou envitasyon.", join: "Vin fòmatè", open: "Louvri espas fòmatè" },
  },
  pt: {
    tagline: "Uma única conta para acompanhar seus pedidos, recomendar a INOV, colaborar, aprender ou ensinar.",
    hello: (n) => `Olá ${n}, bem-vindo ao seu espaço INOV`,
    intro: "Sua conta INOV reúne tudo em um só lugar: o acompanhamento de orçamentos, proformas e pagamentos, além de espaços para recomendar o estúdio, oferecer seus serviços, fazer cursos ou ministrá-los. Abra o que combina com você e adicione os outros quando quiser.",
    note: "Gratuito e sem compromisso: use apenas os espaços do seu interesse.",
    spaces: "Seus espaços", back: "Todos os meus espaços",
    active: "Ativo", pending: "Em análise", review: "Ver o status", loading: "Carregando…",
    inviteOnly: "Por convite, para colaboradores aprovados. Candidate-se primeiro como colaborador ou fale conosco.",
    client: { name: "Espaço cliente", desc: "Acompanhe pedidos, orçamentos, proformas e pagamentos em um só lugar.", join: "Fazer meu primeiro pedido", open: "Abrir o espaço cliente" },
    ambassador: { name: "Espaço embaixador", desc: "Recomende a INOV com seu link pessoal e ganhe um crédito em cada pedido confirmado. Seu link já está pronto.", join: "Tornar-me embaixador", open: "Abrir o espaço embaixador" },
    collaborator: { name: "Espaço colaborador", desc: "Ofereça suas habilidades para as missões da INOV e acompanhe sua candidatura.", join: "Tornar-me colaborador", open: "Abrir o espaço colaborador" },
    student: { name: "Espaço aluno", desc: "Acesse seus cursos, ative os acessos gratuitos e retome de onde parou.", join: "Tornar-me aluno", open: "Abrir o espaço aluno" },
    instructor: { name: "Espaço formador", desc: "Compartilhe sua experiência em cursos: candidatura, contrato e acompanhamento, por convite.", join: "Tornar-me formador", open: "Abrir o espaço formador" },
  },
  it: {
    tagline: "Un unico account per seguire le richieste, consigliare INOV, collaborare, formarti o formare.",
    hello: (n) => `Ciao ${n}, benvenuto nel tuo spazio INOV`,
    intro: "Il tuo account INOV riunisce tutto in un unico posto: il monitoraggio di preventivi, proforma e pagamenti, ma anche spazi per consigliare lo studio, offrire i tuoi servizi, seguire corsi o tenerli. Apri quello che fa per te e aggiungi gli altri quando vuoi.",
    note: "Gratuito e senza impegno: usa solo gli spazi che ti interessano.",
    spaces: "I tuoi spazi", back: "Tutti i miei spazi",
    active: "Attivo", pending: "In esame", review: "Vedi lo stato", loading: "Caricamento…",
    inviteOnly: "Su invito, per i collaboratori approvati. Candidati prima come collaboratore o contattaci.",
    client: { name: "Spazio cliente", desc: "Segui richieste, preventivi, proforma e pagamenti in un unico posto.", join: "Fai la mia prima richiesta", open: "Apri lo spazio cliente" },
    ambassador: { name: "Spazio ambassador", desc: "Consiglia INOV con il tuo link personale e guadagna un credito su ogni ordine confermato. Il tuo link è già pronto.", join: "Diventa ambassador", open: "Apri lo spazio ambassador" },
    collaborator: { name: "Spazio collaboratore", desc: "Offri le tue competenze per le missioni INOV e segui lo stato della candidatura.", join: "Diventa collaboratore", open: "Apri lo spazio collaboratore" },
    student: { name: "Spazio studente", desc: "Accedi ai tuoi corsi, attiva gli accessi gratuiti e riprendi da dove eri rimasto.", join: "Diventa studente", open: "Apri lo spazio studente" },
    instructor: { name: "Spazio formatore", desc: "Condividi la tua esperienza con i corsi: candidatura, contratto e monitoraggio, su invito.", join: "Diventa formatore", open: "Apri lo spazio formatore" },
  },
  de: {
    tagline: "Ein Konto, um Anfragen zu verfolgen, INOV zu empfehlen, mitzuarbeiten, zu lernen oder zu unterrichten.",
    hello: (n) => `Hallo ${n}, willkommen in deinem INOV-Bereich`,
    intro: "Dein INOV-Konto bündelt alles an einem Ort: die Verfolgung von Angeboten, Proformas und Zahlungen sowie Bereiche, um das Studio zu empfehlen, deine Leistungen anzubieten, Kurse zu belegen oder zu geben. Öffne den passenden Bereich und füge die anderen hinzu, wann du möchtest.",
    note: "Kostenlos und unverbindlich: nutze nur die Bereiche, die dich interessieren.",
    spaces: "Deine Bereiche", back: "Alle meine Bereiche",
    active: "Aktiv", pending: "In Prüfung", review: "Status ansehen", loading: "Wird geladen…",
    inviteOnly: "Auf Einladung, für freigegebene Mitarbeiter. Bewirb dich zuerst als Mitarbeiter oder kontaktiere uns.",
    client: { name: "Kundenbereich", desc: "Verfolge Anfragen, Angebote, Proformas und Zahlungen an einem Ort.", join: "Meine erste Anfrage stellen", open: "Kundenbereich öffnen" },
    ambassador: { name: "Botschafterbereich", desc: "Empfiehl INOV mit deinem persönlichen Link und erhalte ein Guthaben für jede bestätigte Bestellung. Dein Link ist bereits bereit.", join: "Botschafter werden", open: "Botschafterbereich öffnen" },
    collaborator: { name: "Mitarbeiterbereich", desc: "Biete deine Fähigkeiten für INOV-Aufträge an und verfolge den Stand deiner Bewerbung.", join: "Mitarbeiter werden", open: "Mitarbeiterbereich öffnen" },
    student: { name: "Lernbereich", desc: "Greife auf deine Kurse zu, aktiviere kostenlose Zugänge und mache dort weiter, wo du aufgehört hast.", join: "Teilnehmer werden", open: "Lernbereich öffnen" },
    instructor: { name: "Dozentenbereich", desc: "Teile dein Fachwissen in Kursen: Bewerbung, Vertrag und Betreuung, auf Einladung.", join: "Dozent werden", open: "Dozentenbereich öffnen" },
  },
  ar: {
    tagline: "حساب واحد لمتابعة طلباتك والتوصية بـ INOV والتعاون والتعلّم أو التدريب.",
    hello: (n) => `مرحباً ${n}، أهلاً بك في فضاء INOV الخاص بك`,
    intro: "يجمع حسابك في INOV كل شيء في مكان واحد: متابعة عروض الأسعار والفواتير الأولية والمدفوعات، إضافةً إلى فضاءات للتوصية بالاستوديو وعرض خدماتك ومتابعة الدورات أو تقديمها. افتح الفضاء المناسب لك وأضف الباقي متى شئت.",
    note: "مجاني وبلا التزام: استخدم فقط الفضاءات التي تهمّك.",
    spaces: "فضاءاتك", back: "كل فضاءاتي",
    active: "نشط", pending: "قيد المراجعة", review: "عرض الحالة", loading: "جارٍ التحميل…",
    inviteOnly: "بدعوة فقط، للمتعاونين المعتمدين. قدّم ترشّحك كمتعاون أولاً أو تواصل معنا.",
    client: { name: "فضاء العميل", desc: "تابع طلباتك وعروض الأسعار والفواتير الأولية والمدفوعات في مكان واحد.", join: "تقديم طلبي الأول", open: "فتح فضاء العميل" },
    ambassador: { name: "فضاء السفير", desc: "أوصِ بـ INOV عبر رابطك الشخصي واكسب رصيداً على كل طلب مؤكَّد. رابطك جاهز بالفعل.", join: "كن سفيراً", open: "فتح فضاء السفير" },
    collaborator: { name: "فضاء المتعاون", desc: "اعرض مهاراتك لمهام INOV وتابع حالة ترشّحك.", join: "كن متعاوناً", open: "فتح فضاء المتعاون" },
    student: { name: "فضاء الطالب", desc: "اطّلع على دوراتك وفعّل الوصول المجاني وتابع من حيث توقفت.", join: "كن طالباً", open: "فتح فضاء الطالب" },
    instructor: { name: "فضاء المدرّب", desc: "شارك خبرتك عبر الدورات: الترشّح والعقد والمتابعة، بدعوة فقط.", join: "كن مدرّباً", open: "فتح فضاء المدرّب" },
  },
}
