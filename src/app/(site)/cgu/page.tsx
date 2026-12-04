import type { Metadata } from "next";
import Link from "next/link";

import { ContactEmail, LegalPage, LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Règles d'utilisation de LensUp Work : consultation, contribution, modération et responsabilités.",
};

export default function CguPage() {
  return (
    <LegalPage
      title="Conditions générales d'utilisation"
      current="/cgu/"
      intro="Ces conditions encadrent la consultation de LensUp Work et la contribution au service. En utilisant le site, vous les acceptez."
    >
      <LegalSection id="objet" title="1. Objet du service">
        <p>
          LensUp Work permet aux candidats de signaler des offres d&apos;emploi qui leur paraissent problématiques (offre restée
          en ligne malgré un recrutement terminé, republications répétées, écart entre l&apos;annonce et le poste, suspicion
          d&apos;arnaque) et de consulter les signalements publiés après modération.
        </p>
        <p>
          LensUp Work n&apos;est ni un site d&apos;avis sur les employeurs, ni un cabinet de recrutement, ni une instance chargée de
          juger les intentions des entreprises. Un signalement documente une observation ; il ne constitue pas une preuve
          d&apos;irrégularité.
        </p>
        <p className="text-sm text-muted-foreground">
          Prototype : aucun compte n&apos;est créé et aucun signalement n&apos;est réellement transmis ni enregistré.
        </p>
      </LegalSection>

      <LegalSection id="acces" title="2. Accès">
        <p>
          La consultation est libre et gratuite. La contribution pourra, à l&apos;ouverture du service, nécessiter une adresse
          électronique ou un compte afin que la modération puisse demander des compléments.
        </p>
      </LegalSection>

      <LegalSection id="contribution" title="3. Règles de contribution">
        <p>En soumettant un signalement, vous vous engagez à :</p>
        <ul>
          <li>décrire des faits que vous avez constatés, datés si possible, sans qualifier l&apos;intention de l&apos;employeur ;</li>
          <li>fournir des informations exactes à votre connaissance et ne pas signaler une offre dans le but de nuire ;</li>
          <li>ne pas inclure de données personnelles de tiers (nom d&apos;un recruteur, coordonnées, photo) ;</li>
          <li>ne pas tenir de propos injurieux, diffamatoires, discriminatoires ou menaçants ;</li>
          <li>ne pas reproduire intégralement une annonce ni joindre de document que vous n&apos;avez pas le droit de diffuser.</li>
        </ul>
        <p>
          Votre expérience de candidature, votre adresse électronique et vos justificatifs ne sont jamais publiés.
        </p>
      </LegalSection>

      <LegalSection id="moderation" title="4. Modération">
        <p>
          Aucun signalement n&apos;est publié sans examen par un modérateur. Le modérateur peut demander des justificatifs,
          rectifier une formulation, refuser ou retirer un contenu contraire à ces conditions ou à la loi. Des outils
          automatiques peuvent proposer des rapprochements entre annonces similaires ; ils ne prennent aucune décision.
        </p>
        <p>
          Les critères, les statuts, la procédure de signalement d&apos;un contenu illicite et les voies de contestation sont
          détaillés dans la <Link href="/politique-de-moderation/">politique de modération</Link>.
        </p>
      </LegalSection>

      <LegalSection id="entreprises" title="5. Droit de réponse des entreprises">
        <p>
          Une entreprise mentionnée peut apporter sa réponse, indiquer qu&apos;un poste est pourvu ou demander la
          rectification d&apos;une information. Sa réponse est publiée sur la fiche après vérification de l&apos;identité et de la
          qualité de son représentant. Le droit de réponse prévu par la loi est également ouvert, selon la procédure décrite
          dans la <Link href="/politique-de-moderation/#droit-de-reponse">politique de modération</Link>.
        </p>
      </LegalSection>

      <LegalSection id="responsabilite" title="6. Responsabilités">
        <p>
          L&apos;auteur d&apos;un signalement est responsable des informations qu&apos;il transmet. LensUp Work s&apos;efforce de vérifier les
          éléments publiés et distingue, sur chaque fiche, les faits vérifiés, les déclarations des utilisateurs et les
          informations contestées.
        </p>
        <p>
          Les fiches reflètent des observations à une date donnée. Une annonce longtemps en ligne peut correspondre à un
          besoin de recrutement réel et récurrent.
        </p>
      </LegalSection>

      <LegalSection id="licence" title="7. Contenus transmis">
        <p>
          En soumettant un signalement, vous autorisez LensUp Work à le publier, éventuellement reformulé par la modération,
          et à l&apos;utiliser sous forme agrégée et anonymisée pour des statistiques, pour la durée de publication de la fiche.
        </p>
      </LegalSection>

      <LegalSection id="abus" title="8. Usage abusif">
        <p>
          Les soumissions automatisées, les signalements de masse visant une même entreprise sans fondement et les
          tentatives de contournement de la modération peuvent entraîner le refus des contributions concernées.
        </p>
      </LegalSection>

      <LegalSection id="modification" title="9. Modification des conditions">
        <p>
          Ces conditions peuvent évoluer, notamment à l&apos;ouverture du service. La date de dernière mise à jour figure en haut
          de cette page ; les modifications importantes seront signalées sur le site.
        </p>
      </LegalSection>

      <LegalSection id="droit" title="10. Droit applicable et contact">
        <p>
          Ces conditions sont régies par le droit français. Pour toute question : <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
