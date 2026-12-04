import type { Metadata } from "next";
import Link from "next/link";

import { ContactEmail, LegalPage, LegalSection } from "@/components/legal-page";
import { CATEGORIES, STATUS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Politique de modération",
  description:
    "Comment LensUp Work examine et publie les signalements, signaler un contenu illicite, contester une décision et exercer le droit de réponse.",
};

const STATUS_HELP: Record<keyof typeof STATUS, string> = {
  PENDING: "Reçu, en attente d'examen. Non visible du public.",
  NEEDS_INFO: "Le modérateur a demandé des justificatifs à l'auteur. Non visible du public.",
  PUBLISHED: "Relu par la modération et visible publiquement.",
  CONTESTED: "Une information est contestée ; la fiche reste visible pendant l'examen, sauf masquage motivé.",
  REJECTED: "Non publié, pour un motif communiqué à l'auteur.",
};

const STEPS = [
  "Réception du signalement, avec la date et l'adresse de l'annonce.",
  "Contrôle automatique des champs et recherche d'annonces similaires déjà signalées.",
  "Mise en attente : le signalement n'est pas visible du public.",
  "Examen par un modérateur : description, justificatifs, rapprochements proposés.",
  "Demande de compléments à l'auteur si nécessaire.",
  "Décision motivée : publication ou rejet.",
  "Publication de la fiche ; seuls les justificatifs jugés publiables sont affichés.",
  "Traitement des contestations et des réponses, à tout moment après publication.",
];

export default function PolitiqueModerationPage() {
  return (
    <LegalPage
      title="Politique de modération"
      current="/politique-de-moderation/"
      intro="Ce document décrit comment les signalements sont examinés, ce qui est publié ou refusé, et les recours ouverts aux auteurs, aux entreprises et à toute personne concernée."
    >
      <LegalSection id="principes" title="Principes">
        <ul>
          <li>Aucun signalement n&apos;est publié sans l&apos;examen d&apos;un modérateur.</li>
          <li>Une suspicion n&apos;est jamais présentée comme un fait établi.</li>
          <li>
            Chaque fiche distingue les <strong>faits vérifiés</strong> par la modération, les <strong>déclarations</strong>{" "}
            des utilisateurs et les <strong>informations contestées</strong>.
          </li>
          <li>
            Les outils automatiques (détection d&apos;annonces similaires, suggestion de classement) assistent la modération ;
            ils ne prennent aucune décision et ne qualifient jamais une entreprise.
          </li>
          <li>Les confirmations d&apos;autres candidats documentent une observation ; elles ne valent pas vote.</li>
        </ul>
      </LegalSection>

      <LegalSection id="motifs" title="Motifs de signalement">
        <dl className="m-0">
          {CATEGORIES.map((c) => (
            <div key={c.code} className="border-b border-border py-2.5">
              <dt className="font-medium text-foreground">{c.label}</dt>
              <dd className="m-0 text-[15px] text-muted-foreground">{c.desc}</dd>
            </div>
          ))}
        </dl>
      </LegalSection>

      <LegalSection id="circuit" title="Circuit d'examen">
        <ol className="list-decimal space-y-1.5 pl-5">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </LegalSection>

      <LegalSection id="criteres" title="Ce qui est publié, ce qui est refusé">
        <p>Un signalement est publié lorsqu&apos;il décrit des faits datés et vérifiables concernant une offre identifiable.</p>
        <p>Il est refusé, ou publié après reformulation, lorsqu&apos;il :</p>
        <ul>
          <li>ne contient aucun fait vérifiable ou repose uniquement sur une impression ;</li>
          <li>impute une intention ou un comportement illégal à une entreprise sans élément à l&apos;appui ;</li>
          <li>contient des propos injurieux, diffamatoires ou discriminatoires ;</li>
          <li>mentionne des personnes physiques (recruteurs, salariés) ou leurs coordonnées ;</li>
          <li>fait double emploi avec un signalement existant (il est alors rattaché à la fiche existante) ;</li>
          <li>sort du périmètre du service (avis général sur un employeur, litige individuel de travail).</li>
        </ul>
      </LegalSection>

      <LegalSection id="statuts" title="Statuts">
        <dl className="m-0">
          {(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((k) => (
            <div key={k} className="grid gap-x-6 border-b border-border py-2.5 sm:grid-cols-[200px_1fr]">
              <dt className="font-medium text-foreground">{STATUS[k].label}</dt>
              <dd className="m-0 text-[15px] text-muted-foreground">{STATUS_HELP[k]}</dd>
            </div>
          ))}
        </dl>
      </LegalSection>

      <LegalSection id="signaler-un-contenu" title="Signaler un contenu illicite">
        <p>
          Toute personne peut signaler un contenu publié sur LensUp Work qu&apos;elle estime illicite, par voie électronique à
          l&apos;adresse <ContactEmail />. Pour être traité, le signalement indique :
        </p>
        <ul>
          <li>les raisons pour lesquelles le contenu est considéré comme illicite, de manière suffisamment étayée ;</li>
          <li>l&apos;adresse exacte (URL) de la fiche concernée et le passage en cause ;</li>
          <li>votre nom et votre adresse électronique ;</li>
          <li>une déclaration confirmant que vous estimez de bonne foi que les informations fournies sont exactes et complètes.</li>
        </ul>
        <p>
          Ces éléments correspondent au mécanisme de notification prévu par l&apos;article 16 du règlement (UE) 2022/2065 sur
          les services numériques. Un accusé de réception est envoyé, puis la décision et ses motifs sont communiqués à
          l&apos;auteur du signalement et à l&apos;auteur du contenu.
        </p>
      </LegalSection>

      <LegalSection id="contestation" title="Contester une décision">
        <p>
          L&apos;auteur d&apos;un signalement refusé ou modifié, comme l&apos;entreprise concernée par une fiche, peut contester la
          décision en écrivant à <ContactEmail /> dans un délai de six mois, en indiquant la fiche et les éléments
          nouveaux. La contestation est réexaminée, si possible par un autre modérateur, et la réponse est motivée.
        </p>
        <p>
          La modération distingue une demande de rectification fondée d&apos;une demande visant à faire disparaître une
          observation défavorable mais exacte. Chaque demande et chaque décision sont conservées dans le journal de
          modération.
        </p>
        <p>
          Les entreprises peuvent aussi répondre directement depuis la fiche, rubrique « Vous représentez cette entreprise ?
          Répondre ». Voir aussi les <Link href="/cgu/#entreprises">conditions d&apos;utilisation</Link>.
        </p>
      </LegalSection>

      <LegalSection id="droit-de-reponse" title="Droit de réponse">
        <p>
          Toute personne nommée ou désignée sur le site dispose d&apos;un droit de réponse, prévu par la loi pour la confiance
          dans l&apos;économie numérique et précisé par le décret n° 2007-1527 du 24 octobre 2007.
        </p>
        <ul>
          <li>
            La demande est adressée au directeur de la publication (voir les{" "}
            <Link href="/mentions-legales/#directeur">mentions légales</Link>) dans les trois mois suivant la mise en ligne du
            contenu en cause.
          </li>
          <li>Elle précise la fiche concernée, les passages contestés et le texte de la réponse souhaitée.</li>
          <li>La réponse est limitée à la longueur du message qui l&apos;a provoquée.</li>
          <li>Le directeur de la publication insère la réponse dans les trois jours suivant la réception de la demande.</li>
        </ul>
      </LegalSection>

      <LegalSection id="transparence" title="Transparence">
        <p>
          À l&apos;ouverture du service, LensUp Work publiera périodiquement le nombre de signalements reçus, publiés et refusés, de
          contestations et de rectifications, ainsi que les délais moyens de traitement.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
