import type { Metadata } from "next";

import { ReviewForm } from "@/components/review-form";

export const metadata: Metadata = {
  title: "Laisser un avis sur un recrutement",
  description: "Partagez votre expérience d'un processus de recrutement : étapes, délais, réponse et salaire proposé.",
};

export default function LeaveReviewPage() {
  return (
    <main id="contenu" className="mx-auto max-w-[720px] px-4 pt-12 pb-20 sm:px-6">
      <h1 className="mb-2 text-[clamp(32px,5vw,42px)] leading-tight">Laisser un avis</h1>
      <p className="mb-9 text-muted-foreground">
        Racontez comment s&apos;est passé votre processus de recrutement. Votre avis est relu avant publication et publié sans
        votre nom ni votre e-mail.
      </p>
      <ReviewForm />
    </main>
  );
}
