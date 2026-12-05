// Informations d'identification utilisées par les pages légales.
// Les champs à null s'affichent « à compléter » : ils doivent être renseignés avant l'ouverture publique.

export interface LegalInfo {
  /** Nom et prénom de l'éditeur (personne physique) ou dénomination sociale. */
  editorName: string | null;
  editorStatus: string;
  /** Domicile ou siège social. Une personne physique non professionnelle peut le transmettre à l'hébergeur seulement (LCEN, art. 1-1, II). */
  editorAddress: string | null;
  /** Adresse électronique de contact, qui sert aussi de point de contact au sens des articles 11 et 12 du DSA. */
  contactEmail: string | null;
  publicationDirector: string | null;
  host: { name: string; address: string; phone: string; website: string };
  /** Date de dernière mise à jour des documents (ISO). */
  updatedAt: string;
  /** Région d'hébergement de la base Supabase (ex. « Union européenne (Francfort) »), à renseigner au branchement. */
  databaseRegion: string | null;
}

export const LEGAL: LegalInfo = {
  editorName: null,
  editorStatus: "Personne physique, à titre non professionnel",
  editorAddress: null,
  contactEmail: null,
  publicationDirector: null,
  host: {
    name: "GitHub, Inc. (service GitHub Pages)",
    address: "88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis",
    phone: "+1 877 448 4820",
    website: "https://pages.github.com",
  },
  updatedAt: "2026-12-04",
  databaseRegion: "Union européenne (Irlande)",
};

export const LEGAL_PAGES = [
  { href: "/mentions-legales/", label: "Mentions légales" },
  { href: "/cgu/", label: "Conditions d'utilisation" },
  { href: "/confidentialite/", label: "Confidentialité" },
  { href: "/politique-de-moderation/", label: "Politique de modération" },
] as const;
