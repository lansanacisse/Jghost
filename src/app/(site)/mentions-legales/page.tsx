import type { Metadata } from "next";
import Link from "next/link";

import { ContactEmail, LegalPage, LegalSection, Value } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, directeur de la publication et hébergeur du site LensUp Work.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      title="Mentions légales"
      current="/mentions-legales/"
      intro="Informations d'identification de l'éditeur et de l'hébergeur du site, prévues par l'article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN)."
    >
      <LegalSection id="editeur" title="Éditeur du site">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[200px_1fr]">
          <dt className="text-muted-foreground">Éditeur</dt>
          <dd className="m-0">
            <Value value={LEGAL.editorName} />
          </dd>
          <dt className="text-muted-foreground">Statut</dt>
          <dd className="m-0">{LEGAL.editorStatus}</dd>
          <dt className="text-muted-foreground">Adresse</dt>
          <dd className="m-0">
            <Value value={LEGAL.editorAddress} />
          </dd>
          <dt className="text-muted-foreground">Contact</dt>
          <dd className="m-0">
            <ContactEmail />
          </dd>
        </dl>
        <p className="text-sm text-muted-foreground">
          Une personne physique qui édite un site à titre non professionnel peut ne publier que les coordonnées de son
          hébergeur, à condition de lui avoir communiqué ses informations d&apos;identification. LensUp Work mettant en cause
          des entreprises nommément, l&apos;identification complète de l&apos;éditeur est recommandée.
        </p>
      </LegalSection>

      <LegalSection id="directeur" title="Directeur de la publication">
        <p>
          <Value value={LEGAL.publicationDirector} />. Les demandes de droit de réponse lui sont adressées selon les modalités
          décrites dans la <Link href="/politique-de-moderation/#droit-de-reponse">politique de modération</Link>.
        </p>
      </LegalSection>

      <LegalSection id="hebergeur" title="Hébergeur">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[200px_1fr]">
          <dt className="text-muted-foreground">Hébergeur</dt>
          <dd className="m-0">{LEGAL.host.name}</dd>
          <dt className="text-muted-foreground">Adresse</dt>
          <dd className="m-0">{LEGAL.host.address}</dd>
          <dt className="text-muted-foreground">Téléphone</dt>
          <dd className="m-0">{LEGAL.host.phone}</dd>
          <dt className="text-muted-foreground">Site</dt>
          <dd className="m-0">
            <a href={LEGAL.host.website}>{LEGAL.host.website.replace("https://", "")}</a>
          </dd>
        </dl>
      </LegalSection>

      <LegalSection id="contenus" title="Contenus et propriété intellectuelle">
        <p>
          Les textes, la présentation et la méthodologie du site sont protégés par le droit d&apos;auteur. Leur reproduction
          est soumise à l&apos;accord de l&apos;éditeur, sauf courte citation mentionnant la source.
        </p>
        <p>
          Les annonces d&apos;emploi ne sont pas reproduites intégralement : les fiches reprennent des informations factuelles
          (intitulé, lieu, plateforme, dates), l&apos;adresse de la source et des constats datés.
        </p>
      </LegalSection>

      <LegalSection id="credits" title="Crédits photos">
        <p>
          Photographies de Vitaly Gariev, publiées sur <a href="https://unsplash.com/@silverkblack">Unsplash</a> et utilisées
          selon la <a href="https://unsplash.com/license">licence Unsplash</a>. Elles sont hébergées avec le site, sans appel à
          un service tiers.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Signaler un contenu ou contacter l'éditeur">
        <p>
          Pour toute question, demande de rectification ou signalement d&apos;un contenu illicite : <ContactEmail />. La
          procédure et les informations à fournir sont détaillées dans la{" "}
          <Link href="/politique-de-moderation/#signaler-un-contenu">politique de modération</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
