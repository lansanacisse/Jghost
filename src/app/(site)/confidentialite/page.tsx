import type { Metadata } from "next";

import { ContactEmail, LegalPage, LegalSection, Value } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";
import { SUPABASE_URL } from "@/lib/store";

/** Le texte suit la configuration du site publié : base Supabase branchée ou non (lue au build). */
const DATABASE = Boolean(SUPABASE_URL);

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Données personnelles traitées par LensUp Work, durées de conservation et droits des personnes (RGPD).",
};

const PLANNED = [
  {
    purpose: "Recevoir et modérer les signalements",
    data: "URL et informations de l'annonce, motif, description, dates",
    basis: "Intérêt légitime : informer le public sur les pratiques de publication des offres d'emploi",
    duration: "Durée de publication de la fiche, puis archivage limité",
  },
  {
    purpose: "Demander des compléments à l'auteur",
    data: "Adresse électronique (facultative)",
    basis: "Consentement, en fournissant l'adresse",
    duration: "Jusqu'à la décision de modération, puis suppression",
  },
  {
    purpose: "Examiner les justificatifs",
    data: "Captures d'écran, documents transmis",
    basis: "Intérêt légitime",
    duration: "Jusqu'à la décision ; conservés tant que la fiche est publiée s'ils fondent un fait vérifié",
  },
  {
    purpose: "Traiter les réponses, contestations et signalements de contenus",
    data: "Nom, qualité, adresse électronique, message",
    basis: "Obligation légale (droit de réponse, règlement sur les services numériques) et intérêt légitime",
    duration: "Durée nécessaire au traitement, puis délais de prescription applicables",
  },
  {
    purpose: "Tracer les décisions de modération",
    data: "Décision, motif, date, modérateur",
    basis: "Intérêt légitime et obligation de motiver les décisions",
    duration: "Durée de publication de la fiche, puis délais de prescription applicables",
  },
];

export default function ConfidentialitePage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      current="/confidentialite/"
      intro="Cette page indique quelles données personnelles sont traitées, pourquoi, combien de temps, et comment exercer vos droits, conformément aux articles 13 et 14 du règlement général sur la protection des données (RGPD)."
    >
      <LegalSection id="responsable" title="Responsable du traitement">
        <p>
          <Value value={LEGAL.editorName} />, éditeur du site. Contact pour toute question relative à vos données :{" "}
          <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection id="aujourdhui" title="Ce que fait le site aujourd'hui">
        {DATABASE ? (
          <p>
            Les signalements et les demandes des entreprises envoyés depuis le site sont enregistrés dans une base de données
            hébergée par Supabase, Inc. (sous-traitant), dans la région <Value value={LEGAL.databaseRegion} />. Seules les
            informations sur l&apos;annonce publiées après modération sont visibles ; l&apos;adresse électronique et
            l&apos;expérience de candidature ne sont accessibles qu&apos;à la modération. Le site :
          </p>
        ) : (
          <p>
            Les formulaires <strong>n&apos;envoient aucune donnée</strong> : vos saisies sont conservées uniquement dans le
            stockage local de votre navigateur, pour faire fonctionner le parcours, et s&apos;effacent quand vous supprimez les
            données du site dans votre navigateur. Le site :
          </p>
        )}
        <ul>
          <li>ne dépose aucun cookie et n&apos;utilise aucun traceur ni outil de mesure d&apos;audience ;</li>
          <li>sert ses polices de caractères lui-même, sans appel à un service tiers ;</li>
          <li>ne contient aucun script publicitaire ni bouton de réseau social.</li>
        </ul>
        <p>
          L&apos;hébergeur, GitHub, Inc., peut collecter des données techniques lors de la consultation des pages (notamment
          l&apos;adresse IP et la date de la requête), pour assurer le service et sa sécurité. Ce traitement relève de sa propre
          déclaration de confidentialité :{" "}
          <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement">
            déclaration de confidentialité de GitHub
          </a>
          . GitHub étant établi aux États-Unis, ces données peuvent y être transférées.
        </p>
      </LegalSection>

      <LegalSection id="ouverture" title="Traitements prévus à l'ouverture du service">
        <p className="text-sm text-muted-foreground">
          Ces traitements ne sont pas encore actifs. Les bases légales et durées indiquées sont des propositions, à
          valider avant la mise en service.
        </p>
        {/* Sur mobile, chaque traitement devient une fiche lisible sans défilement horizontal. */}
        <ul className="space-y-3 pl-0! list-none! sm:hidden">
          {PLANNED.map((t) => (
            <li key={t.purpose} className="rounded-xl bg-muted p-4">
              <p className="mb-2 font-semibold text-foreground">{t.purpose}</p>
              <dl className="m-0 space-y-2 text-[15px]">
                {(
                  [
                    ["Données", t.data],
                    ["Base légale", t.basis],
                    ["Conservation", t.duration],
                  ] as const
                ).map(([term, value]) => (
                  <div key={term}>
                    <dt className="text-sm text-muted-foreground">{term}</dt>
                    <dd className="m-0">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[640px] border-collapse text-[15px]">
            <thead>
              <tr className="text-left text-sm text-muted-foreground">
                <th scope="col" className="border-b border-input py-2 pr-4 font-medium">Finalité</th>
                <th scope="col" className="border-b border-input py-2 pr-4 font-medium">Données</th>
                <th scope="col" className="border-b border-input py-2 pr-4 font-medium">Base légale</th>
                <th scope="col" className="border-b border-input py-2 font-medium">Conservation</th>
              </tr>
            </thead>
            <tbody>
              {PLANNED.map((t) => (
                <tr key={t.purpose} className="align-top">
                  <th scope="row" className="border-b border-border py-3 pr-4 text-left font-medium text-foreground">
                    {t.purpose}
                  </th>
                  <td className="border-b border-border py-3 pr-4">{t.data}</td>
                  <td className="border-b border-border py-3 pr-4">{t.basis}</td>
                  <td className="border-b border-border py-3">{t.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Les données ne sont ni vendues ni utilisées à des fins publicitaires. Elles sont accessibles aux seuls
          modérateurs et aux prestataires techniques nécessaires au service. L&apos;expérience de candidature, l&apos;adresse
          électronique et les justificatifs ne sont jamais publiés.
        </p>
      </LegalSection>

      <LegalSection id="tiers" title="Personnes mentionnées dans un signalement">
        <p>
          Les signalements portent sur des offres et des entreprises, pas sur des personnes. Les noms ou coordonnées de
          recruteurs ou de salariés éventuellement transmis sont supprimés par la modération avant publication.
        </p>
      </LegalSection>

      <LegalSection id="droits" title="Vos droits">
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation et d&apos;opposition au traitement
          de vos données, ainsi que du droit à la portabilité lorsqu&apos;il s&apos;applique. Pour les exercer : <ContactEmail />.
        </p>
        <p>
          Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez adresser une
          réclamation à la CNIL : <a href="https://www.cnil.fr/fr/plaintes">cnil.fr/fr/plaintes</a>.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies">
        <p>
          Le site ne dépose aucun cookie ni traceur. C&apos;est pourquoi aucun bandeau de consentement n&apos;est affiché. Si
          cela devait changer, cette page et le site l&apos;indiqueraient avant tout dépôt.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
