# Présentation des e-mails INOV

Dans l’administration : **Marketing → Aperçus e-mail**. Les aperçus affichent des données fictives, sans envoi. Ils couvrent les notifications internes, le statut de candidature, la newsletter, les relances existantes et la présentation des documents par e-mail. Le compte Supabase Auth gère séparément ses éventuels e-mails de sécurité ; la demande de guide enregistre une inscription et ne déclenche pas d’envoi sur cette route.

## Ajouter un futur message

Dans `functions/make-server-df4bb120`, utiliser `renderEmail` de `emailTemplates.ts` et transmettre le résultat au canal d’envoi existant :

```ts
const html = renderEmail({ siteUrl: SITE_URL, theme: "dark" }, {
  label: "Suivi de projet",
  title: "Votre projet a franchi une étape",
  preview: "La première étape est terminée.",
  paragraphs: ["Notre équipe reviendra vers vous avec la suite."],
  action: { label: "Consulter mon espace", href: `${SITE_URL}/compte` },
});
```

Le modèle échappe les champs texte. Le thème `dark` utilise le logo blanc transparent, `light` le logo noir transparent. Garder un objet et un texte brut utiles, puis ajouter un exemple fictif à `src/pages/admin/EmailPreviews.tsx`. Pour un document HTML déjà généré, utiliser `addDocumentEmailHeader` sans modifier le document ni ses pièces jointes.

Publier les deux PNG `public/email-wordmark-on-*.png` sur le site avant d’activer la nouvelle version de l’Edge Function `make-server-df4bb120`, afin que les messages puissent charger les images depuis `SITE_URL`.
