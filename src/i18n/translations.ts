// Multi-language dictionary for INOV Digital Services.
// Rich strings use **word** for an orange highlight and \n for a line break (see renderRich).
// FR defines the dictionary type; English is eager and other locales load on demand.
import fr, { type Dict } from "./fr"

export type Lang = "fr" | "en" | "es" | "ht" | "pt" | "it" | "de" | "ar"

export const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "ht", label: "Kreyòl", flag: "🇭🇹" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "ar", label: "العربية", flag: "🇦🇪" },
]


const en: Dict = {
  nav: { home: "Home", services: "Services", whyUs: "Why Us", about: "About", pricing: "Pricing", portfolio: "Portfolio", testimonials: "Testimonials", blog: "Insights", referral: "Ambassadors", faq: "FAQ", contact: "Contact" },
  a11y: { prev: "Previous", next: "Next", pause: "Pause autoplay", play: "Resume autoplay", remove: "Remove", goToSlide: "Go to slide" },
  header: { quote: "Request a quote" },
  loader: { loading: "Loading…" },
  hero: {
    slides: [
      { tag: "Visual Communication Studio, Haiti", title: "Your brand deserves better,\nan image that **wins clients**.", sub: "INOV Digital Services designs logos, visual identities and communication materials that give your business a professional image, one that makes the difference." },
      { tag: "Design · Motion · Branding", title: "A logo isn't enough,\nyou need a complete **identity**.", sub: "Logo, packaging, motion design, social media… A consistent visual world that makes your brand recognizable everywhere, at a glance." },
      { tag: "Delivery in 48h – 1 month", title: "Visuals delivered **fast**,\nwithout sacrificing quality.", sub: "Flyer in 48h, logo in 1 week, complete branding in 1 month. Clear deadlines, always met, with 3 rounds of revisions included." },
      { tag: "20+ brands · 80+ visuals", title: "Already **20+ brands**\ntrust us.", sub: "In Haiti and beyond, over 20 businesses have built their image with us. Designs that work in the real world, not just on screen." },
    ],
    ctaPricing: "See our pricing",
    ctaQuote: "Get a free quote",
    ctaPortfolio: "See the portfolio",
    statBrands: "Brands supported",
    statVisuals: "Visuals delivered",
  },
  services: {
    tag: "Our Services",
    title: "What we create for you",
    subtitle: "From visual identity to the design of your materials, every service is built to make your brand shine.",
    from: "Starting at",
    order: "Order",
    seeExample: "See an example",
    hideExample: "Hide example",
    orderText: "Hello INOV Digital Services! 👋 I'm interested in your \"{service}\" service. Could you send me a quote?",
    cards: [
      { title: "Branding & Identity", desc: "Logo + 4 mockups, 4 flyers, brand guidelines, branding imagery, pattern and 3 templates, 1 revision within 1 month." },
      { title: "Logo Design", desc: "A custom logo + 2 mockups, color & B&W variants, PNG, JPEG and PDF formats, simple, memorable and versatile." },
      { title: "Logo Animation", desc: "We bring your logo to life with a smooth, punchy animation, perfect for your videos and social media." },
      { title: "Video Editing / 2D-3D Animation", desc: "Professional editing, motion design and 2D & 3D animation for your promotional content and social media." },
      { title: "Packaging Design", desc: "Label + barcode + mockup + flyer, a complete pack to showcase your product on the shelf and online." },
      { title: "Simple Label", desc: "Design of a professional, print-ready product label matched to your visual world." },
      { title: "Flyer & Poster", desc: "Small-format print design, flyer, poster, badge, certificate, brochure, book cover, YouTube thumbnail." },
      { title: "Large Format (Banner / Roll-up)", desc: "Large-format print design, banners, roll-ups, kakemonos and all your event materials." },
    ],
  },
  whyUs: {
    tag: "Why Us",
    title: "The INOV difference",
    subtitle: "We don't just create, we understand your market and build visuals that convert.",
    reasons: [
      { title: "Fast turnaround", desc: "48h for a flyer or simple edit. 1 week for a logo or motion design. 1 month for full branding. We respect your deadlines." },
      { title: "Market-fit pricing", desc: "Rates designed for Haitian and Caribbean businesses, with no compromise on professional quality." },
      { title: "Professional quality", desc: "Source files delivered in high resolution, in formats suited to all your digital and print materials." },
      { title: "Direct WhatsApp support", desc: "Your project tracked in real time via WhatsApp. We reply fast and keep you informed at every step." },
      { title: "International experience", desc: "We master the visual codes that work across the Caribbean and internationally." },
      { title: "Revisions included", desc: "3 rounds of revisions included on every project to make sure you get exactly the result you want." },
    ],
  },
  pricing: {
    tag: "Pricing",
    title: "Build your offer, pay a fair price",
    subtitle: "Select your services, adjust the quantities, your quote is calculated in real time.",
    discount5: "10% from 5 services",
    discount10: "15% from 10 services",
    currencyLabel: "Show prices in",
    regionLabel: "Your region",
    rateNote: "Today's rate: 1 US$ ≈ {rate} · Reference prices in USD.",
    clientNameLabel: "Your name (for the quote)",
    clientNamePlaceholder: "e.g. Marie-Claire Dupont",
    clientEmailLabel: "Your e-mail (to receive the proforma)",
    clientEmailPlaceholder: "e.g. marie@example.com",
    clientEmailRequired: "Please enter a valid e-mail.",
    requestProforma: "Get the proforma by e-mail",
    sendingProforma: "Sending…",
    proformaSent: "Sent! Check your inbox (and spam). We'll be in touch shortly.",
    proformaError: "Sending failed. Try again or reach us on WhatsApp.",
    seeAllServices: "See all our services",
    watchExample: "Watch an example",
    otherNeed: "Another need not listed",
    otherPlaceholder: "Describe your specific need…",
    cartTitle: "My cart",
    cartEmpty: "Select services to see them appear here.",
    subtotal: "Subtotal",
    discountLabel: "Discount",
    total: "Total",
    deposit: "Deposit (70%)",
    perUnit: "ea",
    addForDiscount: "Add {n} more service(s) for {pct}",
    orderWhatsApp: "Order via WhatsApp",
    seeProforma: "View the Proforma Invoice",
    previewTitle: "Preview, Proforma Invoice",
    close: "Close",
    removeAria: "Remove",
    downloadPng: "Download as PNG",
    generating: "Generating…",
    selectAtLeastOne: "Please select at least one service.",
    clientNameRequired: "Please enter your name before sending.",
    packageBadge: "Full package",
    slaDelivery: "Delivery within {n} days",
    slaRevisions: "{r} revisions · {d}-day window",
    slaRevisionsUnlimited: "1 revision · 1-month window",
    quoteOnly: "Custom quote",
    quoteOnlyCta: "Request a quote",
    proforma: {
      docTitle: "PROFORMA INVOICE",
      validity: "Offer valid for 30 days",
      no: "No.",
      inNameOf: "IN THE NAME OF",
      date: "DATE",
      serviceCol: "SERVICE OR PRODUCT NAME",
      priceCol: "PRICE",
      total: "TOTAL",
      deposit70: "70% deposit on order",
      client: "CLIENT",
      noticeTitle: "Important",
      notReceipt: "This document is a proforma invoice: it is not a receipt or proof of payment. To obtain your official receipt, please make the payment and then send us valid confirmation, either the transaction code / ID or a legible screenshot of the payment.",
    },
    wa: { hello: "Hello INOV Digital Services! 👋", intro: "I would like to order the following services:", other: "Other", reduction: "Discount", total: "Total", deposit: "Deposit (70%)", thanks: "Thank you!" },
    services: {
      1: { name: "Branding & Identity", desc: "Turnkey package: logo + 4 mockups, logo animation, presentation video, mini brand guidelines, landing page (services showcase + contact), 6 social media flyers for your business, a double-sided business card and a PowerPoint presentation, 30 revisions within 1 month.", advantage: "Everything to launch or relaunch your business and stand out in a single investment." },
      2: { name: "Logo Design", desc: "Custom logo + 2 mockups, main color and black & white variants, double-sided business card, PNG, JPEG & PDF formats.", advantage: "A strong visual signature that lastingly sets you apart from the competition." },
      3: { name: "Logo Animation", desc: "Smooth, punchy animation of your logo for your videos and social media.", advantage: "A dynamic result that grabs attention and reinforces your professionalism." },
      4: { name: "Video Editing", desc: "Professional editing of your promotional videos and content for social media.", advantage: "Ready-to-publish videos that maximize engagement on social networks." },
      5: { name: "Motion Design / 2D-3D Animation", desc: "Custom graphic animations, motion design, 2D & 3D animation for all your content.", advantage: "Content that stands out in the feed and communicates more effectively." },
      6: { name: "Packaging Design", desc: "Label + barcode + mockup + flyer, a complete pack to showcase your product.", advantage: "Packaging that catches the eye and concretely boosts your shelf sales." },
      7: { name: "Simple Label", desc: "Design of a professional, print-ready product label.", advantage: "A polished label that reflects your product's quality at first glance." },
      9: { name: "Flyers & Posters", desc: "Small-format print design, flyer, poster, badge, certificate, brochure, book cover.", advantage: "Punchy printed materials that grab attention at a glance." },
      10: { name: "Social Media Poster", desc: "Visuals optimized for your posts, flyers, posters and YouTube thumbnails.", advantage: "A consistent, professional visual presence across all your networks." },
      16: { name: "Landing Page", desc: "A one-page website to present your services and collect your leads, responsive, fast and ready to convert.", advantage: "A professional online showcase that turns your visitors into clients." },
      12: { name: "Large Format (Banner / Roll-up)", desc: "Large-format print design, banners, roll-ups, kakemonos and event materials.", advantage: "Large-format materials that command your presence at your events." },
      13: { name: "Infographic", desc: "Clear, attractive visualizations of your data and processes.", advantage: "Content that's easy to understand and share, demonstrating your expertise." },
      14: { name: "PowerPoint Presentation", desc: "Punchy professional presentations for your meetings and client pitches.", advantage: "A presentation that leaves a mark and convinces your audience." },
      15: { name: "Business Card", desc: "Memorable business cards that faithfully reflect your brand identity.", advantage: "An unforgettable first physical contact that creates a lasting impression." },
    },
  },
  portfolio: {
    tag: "Portfolio",
    title: "Our work, by client",
    subtitle: "Creations delivered to real Haitian brands, click an album to see everything.",
    trust: [
      { n: "20+", l: "brands supported" },
      { n: "80+", l: "visuals delivered" },
      { n: "48h", l: "flyer · simple edit" },
      { n: "1 wk", l: "logo · motion design" },
      { n: "1 mo", l: "branding · identity" },
    ],
    seeAlbum: "View album",
    similar: "Similar",
    viewAlbum: "View album ({n} visuals)",
    seeAllInstagram: "See the full Instagram portfolio →",
    swipeHint: "← Swipe to explore the albums →",
    otherTitle: "Other work",
    otherSubtitle: "More delivered projects, click to see the visuals.",
    iWantLikeThis: "I want a project like this",
    originModified: "Logo reworked",
    originClient: "Client-provided logo",
    playVideo: "Play video",
    albums: {
      "motion-design": { tagline: "Motion design & 2D/3D animation", impact: "Animated content ready for social", serviceLabels: ["Motion Design"], works: [ { title: "Motion Design, Showcase", category: "Motion Design", desc: "Smooth, punchy graphic animation, motion design built to grab attention in the social feed." } ] },
      "montage-video": { tagline: "Video editing for social media", impact: "Short videos ready to publish", serviceLabels: ["Video Editing"], works: [ { title: "Video Editing, Showcase", category: "Video Editing", desc: "Dynamic vertical-format edit, optimized to maximize engagement on social media." } ] },
      rosie: { tagline: "Beverages & Food products", impact: "Print-ready product identity", serviceLabels: ["Packaging Design"], works: [
        { title: "Grenadia Melon Label", category: "Packaging Design", desc: "Product label design for the Rosie Cocktail line, Grenadia Melon flavor, with ingredient list, barcode and QR code." },
        { title: "Promotional Flyer, Bottle", category: "Packaging Design", desc: "Advertising flyer with an outdoor staging of the Rosie Cocktail bottle for social media." },
      ] },
      physio: { tagline: "Physiotherapy clinic, Pétion-Ville", impact: "Multi-format print + social campaign", serviceLabels: ["Flyers & Posters"], works: [
        { title: "Maderotherapy Seminar", category: "Flyers & Posters", desc: "Professional seminar poster, program, pricing, date and venue laid out visually." },
        { title: "Advanced Care, Campaign", category: "Online Promotion", desc: "Flyer promoting advanced treatments (ultrasound, laser, shockwave) with striking medical imagery." },
        { title: "Therapeutic Massage Training", category: "Flyers & Posters", desc: "Training poster for therapeutic and relaxing massage, registration, schedule and pricing." },
        { title: "Special Offer, 30% off", category: "Online Promotion", desc: "Promotional flyer highlighting special treatments and massages with a 30% discount." },
      ] },
      parrots: { tagline: "Language & bilingual school, Haiti", impact: "Consistent series for the whole school year", serviceLabels: ["Social Media Posts"], works: [
        { title: "2 Locations Announcement", category: "Flyers & Posters", desc: "Flyer announcing the opening of a second location, directional signage and available courses." },
        { title: "Certificate Ceremony", category: "Flyers & Posters", desc: "Event poster for the annual ceremony, three groups honored, Hôtel Montana, August 15, 2026." },
        { title: "Enrollment 2026-2027", category: "Flyers & Posters", desc: "School enrollment flyer, levels, required documents, contacts and address." },
      ] },
      "eglise-rocher": { tagline: "Evangelical church, Pétion-Ville", impact: "Visual identity + event communication", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "Logo, Église sur le Rocher de Pétion-Ville", category: "Logo Design", desc: "Church emblem, luminous cross over open rock, sober circular rendering for institutional use." },
        { title: "Logo, AJESRO", category: "Logo Design", desc: "Youth association logo, worshiping silhouette, gold & black premium palette." },
        { title: "Miss & Mister Renaissance, AJESRO", category: "Flyers & Posters", desc: "Event poster for the Miss & Mister Renaissance competition, criteria, prizes and contacts." },
        { title: "Conference Week, May 2025", category: "Flyers & Posters", desc: "Conference week poster, May 11–18, 5 speakers, general theme and schedule." },
        { title: "24h Intense Prayer, July 2025", category: "Flyers & Posters", desc: "Thanksgiving vigil poster, Bible verse and call to mobilization." },
        { title: "24h Intense Prayer, September 2025", category: "Flyers & Posters", desc: "Prayer vigil poster, September 1, 2 Corinthians 5:17, clean navy-blue visual." },
        { title: "AJESRO Congress 2025", category: "Flyers & Posters", desc: "Congress poster, August 29–31, theme, participation fee and church address." },
        { title: "24h Intense Prayer, December 2025", category: "Flyers & Posters", desc: "Prayer vigil poster, December 1, Renaissance theme, Bible verse and festive call." },
      ] },
      ladys: { tagline: "Care & wellness center, Delmas 64", impact: "Premium, elegant art direction", serviceLabels: ["Flyers & Posters"], works: [
        { title: "Summer Campaign, Glow & Serenity", category: "Online Promotion", desc: "Summer promotional flyer, presenting the center's 9 services in an elegant visual identity." },
        { title: "Summer Campaign Variant", category: "Online Promotion", desc: "Alternate version of the Glow & Serenity campaign for a second social media placement." },
      ] },
      konfiti: { tagline: "Artisanal jam, Port-au-Prince", impact: "Packaging + product staging", serviceLabels: ["Packaging Design"], works: [
        { title: "Pineapple Jar Label", category: "Packaging Design", desc: "Complete product label for the artisanal pineapple jam, ingredients, Instagram QR code, Haitian flag." },
        { title: "Product Mockup, Natural Scene", category: "Online Promotion", desc: "Advertising flyer with a natural staging of the Konfiti Anana jar for Instagram and Facebook." },
      ] },
      "techno-comptable": { tagline: "Accounting & software training, Haiti", impact: "Identity + event communication", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "Techno Comptable Logo", category: "Logo Design", desc: "Circular logo for Techno Comptable, a tech-accounting emblem with TC initials on a dark background." },
        { title: "QuickBooks Training, Haitian Taxation", category: "Flyers & Posters", desc: "Poster for hands-on training on QuickBooks and Haitian taxation, program, dates and pricing." },
      ] },
      "moni-k-boutik": { tagline: "Natural & food products, Haiti", impact: "Full branding, logo, labels & packaging", serviceLabels: ["Logo Design", "Packaging Design"], works: [
        { title: "Moni-K Boutik Logo", category: "Logo Design", desc: "Green metal 3D logo for Moni-K Boutik, embossed MKB monogram with an elegant chrome effect." },
        { title: "Products Post, Kafelakou, Manbayiti, Chokolakay", category: "Online Promotion", desc: "Social media visual staging the brand's 3 flagship products in a natural setting." },
        { title: "Product Labels, Full Collection", category: "Packaging Design", desc: "Design of the 3 product labels: Kafelakou, Manbayiti and Chokolakay, barcode, ingredients and contact." },
        { title: "Packaging Mockup, Manbayiti & Chokolakay", category: "Packaging Design", desc: "Realistic 3D render of the Manbayiti (jar) and Chokolakay (pouch) packaging on a clean white background." },
      ] },
      "oxe-food": { tagline: "Restaurant & fast-food, Haiti", impact: "Appetizing identity + promotional campaigns", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "OXÉ Food Logo", category: "Logo Design", desc: "Logo for the OXÉ Food restaurant, crossed fork and spoon inside a clock, with an appetizing forest-green & orange palette." },
        { title: "Beer & Wings Special, Saturday Dec 13", category: "Flyers & Posters", desc: "Promotional event flyer, 3 beers for 500 Gdes and a wings plate for 1000 Gdes, with date, contacts and address." },
      ] },
      sdi: { tagline: "Society for Development and Investment", impact: "Full branding, logo, guidelines & mockups", serviceLabels: ["Logo Design", "Full Branding"], works: [
        { title: "SDI Logo", category: "Logo Design", desc: "Logo for the Society for Development and Investment, SDI monogram integrating a handshake, gold & green palette." },
        { title: "Monochrome Variants", category: "Logo Design", desc: "Black & white variants of the SDI logo for light and dark backgrounds, ensuring legibility in all conditions." },
        { title: "Complete Brand Guidelines", category: "Full Branding", desc: "SDI brand board, logo, color palette (gold #cb9c2e, green #195b3e), Montserrat typography and brand patterns." },
        { title: "Signage, Facade Mockup", category: "Full Branding", desc: "3D render of the SDI signage in relief on the facade of a business building, a premium staging." },
        { title: "Stationery, Mockup", category: "Full Branding", desc: "SDI logo applied to professional stationery, an elegant desk staging with pen and notebook." },
      ] },
      "cryptociens-haitiens": { tagline: "Crypto & Web3 community, Haiti", impact: "Community brand identity, logo & variants", serviceLabels: ["Logo Design", "Full Branding"], works: [
        { title: "Cryptociens Haïtiens Logo", category: "Logo Design", desc: "Circular emblem of the Cryptociens Haïtiens community, a dynamic C monogram in a night-blue & red gradient, framed by the name in a ring." },
        { title: "Monochrome Version", category: "Logo Design", desc: "Black variant of the logo for print and use on light backgrounds, preserving the emblem's legibility." },
        { title: "Negative Version", category: "Logo Design", desc: "White variant on a dark background, ideal for digital media and dark backdrops." },
        { title: "Variants Board", category: "Full Branding", desc: "Board of logo variants, color, monochrome and negative shown on their respective backgrounds to ensure brand consistency." },
      ] },
      "the-doctor-company": { tagline: "Medical & pharmaceutical training, Haiti", impact: "Brand identity + seminar campaigns", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "The Doctor Company Logo", category: "Logo Design", desc: "Medical logo for The Doctor Company, stylized ECG line and stethoscope, blue #2e3192 & green #00a651 palette." },
        { title: "Variants & Mockups", category: "Full Branding", desc: "Brand applied to a cap and mug, with the official color palette (blue #2e3192, green #00a651)." },
        { title: "Training Seminar, January 2025", category: "Flyers & Posters", desc: "Poster for the Medical & Pharmaceutical Care seminar (January 24–26, 2025), program, fees and registration details." },
        { title: "Training Seminar, February 2025", category: "Flyers & Posters", desc: "Poster for the Cap-Haïtien seminar (February 21–23, 2025), detailed program, participation and venue." },
      ] },
      daily: { tagline: "Restaurant & pastry, Pétion-Ville", impact: "Appetizing identity + promotional menu", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "DAILY Logo", category: "Logo Design", desc: "Logo for the DAILY restaurant, radiant sun, fork and spoon, signature “One bite, an unforgettable experience!”." },
        { title: "Promotional Menu", category: "Flyers & Posters", desc: "Menu flyer, Mini Cakes, Perfect Cakes and savory bites with prices, address and contacts in Pétion-Ville." },
      ] },
      "ralines-cosmetics": { tagline: "Cosmetics & creative workshops, Haiti", impact: "Elegant identity + workshop campaigns", serviceLabels: ["Logo Design", "Flyers & Posters"], works: [
        { title: "Raline's Cosmetics Logo", category: "Logo Design", desc: "Raline's Cosmetics logo, R monogram as a pink & green flame, refined serif typography for a feminine, premium image." },
        { title: "Candle Making Workshop", category: "Flyers & Posters", desc: "Poster for the Candle Making workshop “Create the flame that suits you”, program, bonuses, fees and contact." },
      ] },
      "haitian-creole": { tagline: "Haitian Creole classes online", impact: "Educational promotional poster", serviceLabels: ["Flyers & Posters"], works: [
        { title: "Learn Haitian Creole Online", category: "Flyers & Posters", desc: "Promotional poster for online Haitian Creole classes with teacher Max Gaetjens Saint-Jean, highlights, contact and Haitian cultural atmosphere." },
      ] },
      "mls-production": { tagline: "Cleaning products, Haiti", impact: "Brand identity + product packaging", serviceLabels: ["Logo Design", "Packaging Design"], works: [
        { title: "MLS Production Logo", category: "Logo Design", desc: "MLS Production logo, MLS monogram on a green emblem evoking freshness and cleanliness, over a blue gradient." },
        { title: "Label, M.L.S Detergent", category: "Packaging Design", desc: "Product label for M.L.S Detergent (16oz), foaming, cleaning & softening, with barcode, washing pictograms and manufacturer contact." },
        { title: "Label, Suavi M.L.S", category: "Packaging Design", desc: "Label for the Suavi M.L.S softener (16oz), eliminates 99.9% of germs, with a fresh floral staging and usage instructions." },
      ] },
      "tchyca": { tagline: "Artisanal food products, Haiti", impact: "Complete range of packaging labels", serviceLabels: ["Logo Design", "Packaging Design"], works: [
        { title: "TCHYCA Logo", category: "Logo Design", desc: "Logo for the TCHYCA food brand, green gradient typography in a rounded frame, evoking natural, artisanal quality." },
        { title: "Label, Manba", category: "Packaging Design", desc: "Label for Manba peanut butter (32oz), glossy embossed lettering, Haitian flag, ingredients, barcode and a toast staging." },
        { title: "Label, Pineapple Jam", category: "Packaging Design", desc: "Label for Pineapple Jam (16oz), golden syrupy lettering, fresh pineapple, ingredients in Creole and manufacturer contact." },
        { title: "Label, Chadèque Jam 28oz", category: "Packaging Design", desc: "Label for Chadèque (pomelo) Jam (28oz), Haitian pomelo visual, amber lettering and ingredient list in Creole." },
        { title: "Label, Chadèque Jam 16oz", category: "Packaging Design", desc: "16oz variant of the Chadèque Jam label, same visual identity adapted to the smaller format." },
        { title: "Label, Kremas Kokoye", category: "Packaging Design", desc: "Label for Kremas Kokoye (32oz), Haitian coconut cream, palm tree, fresh coconut and creamy indulgent lettering." },
      ] },
      "tamimy": { tagline: "Natural spices & seasonings, Haiti", impact: "Brand identity + product label", serviceLabels: ["Logo Design", "Packaging Design"], works: [
        { title: "Tamimy Logo", category: "Logo Design", desc: "Logo for the Tamimy brand, white handwritten lettering on a red badge, warm and appetizing." },
        { title: "Label, Spices", category: "Packaging Design", desc: "Label for Tamimy Spices seasoning (16oz), 100% natural, with a staging of fresh vegetables (leek, garlic, parsley, peppers) and ingredient list." },
      ] },
    },
  },
  testimonials: {
    tag: "Testimonials",
    title: "What our clients say",
    subtitle: "Real partnerships, measurable results.",
    items: {
      1: { role: "Founder, Rosie Cocktail", text: "INOV elevated our cocktail brand from A to Z, logo, labels, flyers. Everything is consistent and elegant. Our clients compliment us at every event!" },
      2: { role: "Director, PhysioHaiti", text: "Our visuals for seminars and social media changed how our clinic is perceived. INOV delivers on time and the result always exceeds expectations." },
      3: { role: "Director, Parrots Schools", text: "Our bilingual logo and all our communication materials finally reflect our school's quality. INOV understood our vision from the very first brief." },
      4: { role: "Founder, Raline's Cosmetics", text: "The packaging of my cosmetics line is now a work of art. My sales have clearly grown since the redesign. INOV perfectly masters the codes of the beauty industry." },
      5: { role: "Manager, Moni-K Boutik", text: "Posts, labels, mockups, INOV turned my boutique into a professional brand. My clientele noticed the change immediately." },
      6: { role: "CEO, The Doctor Company", text: "Polished visual identity, deadlines respected, smooth communication. INOV is the creative partner every serious business needs." },
    },
  },
  faq: {
    tag: "FAQ",
    title: "Frequently asked questions",
    subtitle: "Everything you need to know before starting your project.",
    items: [
      { q: "What are your delivery times?", a: "Our times are counted from the deposit and complete brief: visual communication services ($28 to $69) are delivered within 2 days max, services from $77 to $111 within 5 days, the landing page within 7 days, and the complete Branding & Identity package within 2 weeks." },
      { q: "How does payment work?", a: "We ask for a 70% deposit to start the project, with the remaining 30% due on final delivery. Payment is made via MonCash, Bank Transfer or Western Union, as you prefer." },
      { q: "How many revisions are included?", a: "Services from $28 to $69 include 4 revisions to request within 3 days of delivery; those from $77 to $111 (and the landing page) include 6 revisions within 7 days; the Branding & Identity package offers 1 revision within 1 month. Beyond that, revisions are billed at a preferential rate." },
      { q: "What is the \"revision window\"?", a: "The revision window is the period you have after delivery to send us your included revision requests. For example, with a 7-day window, you can request your revisions any time within the 7 days following delivery; after that, the project is considered approved and any later tweaks are billed at a preferential rate. This window adjusts to your region: a price adapted to local purchasing power comes with a proportional window." },
      { q: "Do you work with clients outside Haiti?", a: "Yes! We have already delivered projects for clients in the United States, Canada, France and across the Caribbean. We have already supported 20+ brands and delivered 80+ visuals, in Haiti and remotely." },
      { q: "Can I order the same service several times?", a: "Absolutely. Our Pricing section lets you choose the quantity you want for each service. Need 3 logos for different brands? Just set the quantity to 3 and enjoy the tiered discounts." },
      { q: "Are there discounts for large orders?", a: "Yes, we offer a 10% discount from 5 service units ordered, and a 30% discount from 10 units. These discounts are calculated automatically in the cart." },
      { q: "What file formats do you deliver?", a: "We deliver all source files (AI, PSD, Figma) plus the final versions in high resolution (PNG, SVG, PDF) and optimized web formats. For videos: MP4 H.264 in 1080p minimum." },
      { q: "Do you do photography, video or printing?", a: "No, and it's important to be clear: we don't shoot photos but we do photo retouching (light, colors, cut-outs, staging, mockups); we don't film but we do the editing of your footage; we don't print but we design the print-ready files, which you then send to the printer of your choice." },
    ],
  },
  contact: {
    tag: "Contact",
    title: "Let's start your\nproject together.",
    subtitle: "Fill out the form and we'll reply within 24h. You can also message us directly on WhatsApp for a quick quote.",
    fullName: "Full name *",
    namePlaceholder: "Marie-Claire Dupont",
    email: "Email *",
    emailPlaceholder: "your@email.com",
    serviceWanted: "Services wanted",
    chooseService: "Choose one or more services…",
    servicesSelected: "{n} service(s) selected",
    budget: "Estimated budget",
    chooseBudget: "Choose a range…",
    projectDesc: "Project description *",
    msgPlaceholder: "Describe your project, your goals, your desired timeline…",
    send: "Send message",
    sending: "Sending…",
    successTitle: "Message sent!",
    successBody: "We've received your message and will reply within 24h.",
    sendAnother: "Send another message",
    errorMsg: "Sending failed. Please contact us directly via WhatsApp.",
    writeWhatsApp: "Message on WhatsApp →",
    serviceList: ["Branding & Identity", "Logo Design", "Logo Animation", "Video Editing", "Motion Design", "Packaging Design", "Online Promotion", "Digital Marketing", "Flyers & Posters", "Social Media Posts", "Other"],
  },
  about: {
    tag: "About Us",
    title: "The people behind {logo}",
    intro: "INOV Digital Services is a digital creative agency born in **Pétion-Ville, Haiti**, with one clear ambition: to give entrepreneurs a brand image worthy of their ideas, regardless of their country or nationality.",
    companyHeading: "About INOV",
    founderHeading: "About the founder",
    originTitle: "How INOV was born",
    originStory: "INOV was born from a choice. Ben-vino didn't want to confine his personal account, **Vino**, from Ben-vino, to a graphic-design audience alone, nor give his first name to an entrepreneurial venture. \"Vino\" is also a term dominated by wine brands, hard to rank for. He needed a name of his own, turned toward the future: a platform to help young entrepreneurs **innovate**. By rearranging the letters of V-I-N-O, he formed **I-N-O-V**. A detail he loves: in the logo, the orange shape alone contains every letter of the name INOV.",
    founderLabel: "Founder & Art Director",
    founderName: "Ben-vino Samson Bruny",
    founderBio: "Ben-vino first turned to online selling. One day, unable to afford a designer, he created the logo for the brand he was selling himself, and never looked back.\nTrained in the fundamentals at a professional school, then self-taught through real projects, he now sharpens his craft internationally. His belief: real projects are what make a real designer.\nA defining memory: in 2019, looking at our MLS laundry products, he instantly saw what they were missing. He reworked their whole look from top to bottom, see the [MLS Production album](album:mls-production). Because a brand that manages its appearance is a brand that sells.",
    quote: "A brand that manages its appearance is a brand that sells.",
    journeyTitle: "The path of a self-taught designer",
    journey: [
      { title: "The spark", desc: "Unable to afford a designer, he creates his brand's logo and label himself, imperfect at the time, with no experience or professional training. But that is probably what sparked the revelation." },
      { title: "The foundations", desc: "In 2022, his first professional graphic-design courses (Photoshop, Illustrator) at Procenter, a professional school in Delmas 33, then self-teaching on YouTube." },
      { title: "The practice", desc: "Real projects, logos, posters, labels, are what truly shaped him." },
      { title: "Always raising the bar", desc: "UX/UI studies and international certifications in branding and 2D/3D animation." },
    ],
    reachTitle: "A reach without borders",
    reachBody: "Based in Haiti, we serve clients here and abroad. Our work already reaches **Canada**, and indirectly **Venezuela** and the **United States**. Wherever you are in the world, your project is welcome.",
    teamNote: "As INOV's art director, Ben-vino brings in partners and collaborators based on each project's scope, to guarantee quality and delivery times.",
    regions: ["Haiti", "Canada", "Venezuela", "United States", "International"],
    addressLabel: "Our base",
    address: "Pétion-Ville, Haiti",
  },
  footer: {
    brandDesc: "Visual communication studio based in Haiti. Branding, logos, motion design and visual materials to give your brand a strong image.",
    navigation: "Navigation",
    contact: "Contact",
    location: "Pétion-Ville, Haiti\nClients in Haiti, Canada and worldwide",
    rights: "All rights reserved.",
    tagline: "Haiti · Caribbean · International",
  },
}

export type { Dict } from "./fr"

const ALL: Lang[] = ["fr", "en", "es", "ht", "pt", "it", "de", "ar"]

/** Type guard for a stored/URL language code. */
export function isLang(x: string | null | undefined): x is Lang {
  return !!x && (ALL as string[]).includes(x)
}

// The default dictionary and the French fallback are available immediately.
export const EAGER: Partial<Record<Lang, Dict>> = { fr, en }

const LAZY: Record<Exclude<Lang, "fr" | "en">, () => Promise<{ default: Dict }>> = {
  es: () => import("./es"),
  ht: () => import("./ht"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  de: () => import("./de"),
  ar: () => import("./ar"),
}

const loaded: Partial<Record<Lang, Dict>> = {}

/** The dict for a language if already available (eager or previously fetched). */
export function getDict(lang: Lang): Dict | undefined {
  return EAGER[lang] ?? loaded[lang]
}

/** Resolve a language dict, dynamically importing lazy languages once. */
export async function loadDict(lang: Lang): Promise<Dict> {
  const ready = getDict(lang)
  if (ready) return ready
  if (lang === "fr" || lang === "en") return EAGER[lang]!
  const mod = await LAZY[lang]()
  loaded[lang] = mod.default
  return mod.default
}
