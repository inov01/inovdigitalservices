import { cleanSiteContent } from "../functions/make-server-df4bb120/siteContent.ts";

const media = "https://example.supabase.co/storage/v1/object/public/site-media/";
const ok = (value: unknown) => { if (!value) throw new Error("Expected valid content"); };
const rejected = (value: unknown) => { if (value !== null) throw new Error("Expected rejection"); };

Deno.test("accepts texts and own-hosted images", () => {
  ok(cleanSiteContent({ texts: { fr: { "hero.cta": "Démarrer" } }, images: { logoLight: `${media}site/a.png`, founderPhoto: "/imports/x.webp" } }, media));
});

Deno.test("rejects unknown languages, odd paths, long text and external or script images", () => {
  rejected(cleanSiteContent({ texts: { xx: { a: "b" } } }, media));
  rejected(cleanSiteContent({ texts: { fr: { "a b": "x" } } }, media));
  rejected(cleanSiteContent({ texts: { fr: { a: "x".repeat(4001) } } }, media));
  rejected(cleanSiteContent({ images: { logoLight: "https://evil.example/x.png" } }, media));
  rejected(cleanSiteContent({ images: { logoLight: "javascript:alert(1)" } }, media));
  rejected(cleanSiteContent({ images: { logoLight: "/../secret" } }, media));
  rejected(cleanSiteContent({ images: { "bad key": `${media}a.png` } }, media));
});
