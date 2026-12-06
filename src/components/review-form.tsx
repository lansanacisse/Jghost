"use client";

import { StarIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { CONTRACT_TYPES } from "@/lib/data";
import {
  DURATIONS,
  MAX_INTERVIEWS,
  MIN_COMMENT,
  OUTCOMES,
  TAGS,
  draftToSubmission,
  validateReview,
  type ReviewDraft,
  type ReviewField,
} from "@/lib/reviews";
import { getStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { todayIso } from "@/lib/validation";

const EMPTY: ReviewDraft = {
  company: "",
  title: "",
  contract: "",
  city: "",
  appliedMonth: "",
  interviews: "0",
  duration: "",
  outcome: "",
  salaryAnnounced: "",
  salaryOffered: "",
  rating: "",
  tags: [],
  comment: "",
  advice: "",
  email: "",
  accepted: false,
};

const RATING_LABELS = ["Très mauvais", "Mauvais", "Correct", "Bon", "Excellent"];

/** Formulaire « Laisser un avis » sur un processus de recrutement. */
export function ReviewForm() {
  const [d, setD] = useState<ReviewDraft>(EMPTY);
  const [errors, setErrors] = useState<{ field: ReviewField; message: string }[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sentId, setSentId] = useState<string | null>(null);
  const [thisMonth, setThisMonth] = useState("");

  const errorsRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);

  useEffect(() => setThisMonth(todayIso().slice(0, 7)), []);

  const set = <K extends keyof ReviewDraft>(key: K, value: ReviewDraft[K]) => setD((s) => ({ ...s, [key]: value }));
  const invalid = (field: ReviewField) => errors.some((e) => e.field === field) || undefined;
  const toggleTag = (code: string, on: boolean) =>
    setD((s) => ({ ...s, tags: on ? [...s.tags, code] : s.tags.filter((t) => t !== code) }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError("");
    const found = validateReview(d, thisMonth || todayIso().slice(0, 7));
    setErrors(found);
    if (found.length) {
      setTimeout(() => errorsRef.current?.focus(), 0);
      return;
    }
    setSending(true);
    try {
      const { id } = await getStore().submitReview(draftToSubmission(d));
      setSentId(id);
      setTimeout(() => doneRef.current?.focus(), 0);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "L'envoi a échoué. Réessayez dans quelques instants.");
    } finally {
      setSending(false);
    }
  };

  if (sentId) {
    return (
      <section aria-labelledby="done-title">
        <h2 ref={doneRef} id="done-title" tabIndex={-1} className="mb-3 text-[30px]">
          Merci pour votre avis
        </h2>
        <p className="mb-2 text-muted-foreground">
          Référence <span className="font-mono text-foreground">{sentId}</span>, statut : en attente de modération.
        </p>
        <p className="mb-6 text-muted-foreground">Il sera publié, sans votre e-mail, une fois relu par la modération.</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/avis/">Voir les avis publiés</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setD(EMPTY);
              setErrors([]);
              setSentId(null);
              setTimeout(() => companyRef.current?.focus(), 0);
            }}
          >
            Laisser un autre avis
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <Section title="Le poste">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="r-company" label="Entreprise">
            <Input ref={companyRef} id="r-company" aria-invalid={invalid("company")} value={d.company} onChange={(e) => set("company", e.target.value)} />
          </Field>
          <Field id="r-title" label="Intitulé du poste">
            <Input id="r-title" aria-invalid={invalid("title")} value={d.title} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field id="r-contract" label="Type de contrat">
            <NativeSelect id="r-contract" aria-invalid={invalid("contract")} value={d.contract} onChange={(e) => set("contract", e.target.value)}>
              <option value="">Choisir…</option>
              {CONTRACT_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="r-city" label="Localisation" optional>
            <Input id="r-city" value={d.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Le processus de recrutement">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="r-month" label="Mois de candidature" optional>
            <Input
              id="r-month"
              type="month"
              placeholder="AAAA-MM"
              max={thisMonth || undefined}
              aria-invalid={invalid("appliedMonth")}
              value={d.appliedMonth}
              onChange={(e) => set("appliedMonth", e.target.value)}
            />
          </Field>
          <Field id="r-interviews" label="Entretiens passés">
            <NativeSelect id="r-interviews" value={d.interviews} onChange={(e) => set("interviews", e.target.value)}>
              {Array.from({ length: MAX_INTERVIEWS + 1 }, (_, i) => (
                <option key={i} value={String(i)}>
                  {i === MAX_INTERVIEWS ? `${i} ou plus` : i}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="r-duration" label="Durée totale" optional>
            <NativeSelect id="r-duration" value={d.duration} onChange={(e) => set("duration", e.target.value)}>
              <option value="">Non précisée</option>
              {DURATIONS.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <fieldset className="mt-5 min-w-0">
          <legend className="mb-2 text-sm text-muted-foreground">Issue de la candidature</legend>
          <div className="flex flex-wrap gap-2">
            {OUTCOMES.map((o) => (
              <label
                key={o.code}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-input px-4 text-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                  d.outcome === o.code && "border-foreground bg-foreground text-background",
                  invalid("outcome") && d.outcome !== o.code && "border-contested",
                )}
              >
                <input
                  type="radio"
                  name="outcome"
                  value={o.code}
                  className="sr-only"
                  checked={d.outcome === o.code}
                  onChange={() => set("outcome", o.code)}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5 min-w-0">
          <legend className="mb-2 text-sm text-muted-foreground">
            Ce que vous avez constaté <span className="text-subtle">(facultatif)</span>
          </legend>
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {TAGS.map((t) => (
              <div key={t.code} className="flex min-h-11 items-center gap-3">
                <Checkbox id={`tag-${t.code}`} checked={d.tags.includes(t.code)} onCheckedChange={(v) => toggleTag(t.code, v === true)} />
                <label htmlFor={`tag-${t.code}`} className="cursor-pointer text-[15px]">
                  {t.label}
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="Le salaire">
        <p className="-mt-1 mb-4 text-sm text-muted-foreground">En euros bruts annuels. Laissez vide si le sujet n&apos;a pas été abordé.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="r-sal-ann" label="Salaire indiqué dans l'annonce" optional>
            <Input
              id="r-sal-ann"
              inputMode="numeric"
              placeholder="ex. 38 000"
              aria-invalid={invalid("salaryAnnounced")}
              value={d.salaryAnnounced}
              onChange={(e) => set("salaryAnnounced", e.target.value)}
            />
          </Field>
          <Field id="r-sal-off" label="Salaire proposé en entretien" optional>
            <Input
              id="r-sal-off"
              inputMode="numeric"
              placeholder="ex. 36 000"
              aria-invalid={invalid("salaryOffered")}
              value={d.salaryOffered}
              onChange={(e) => set("salaryOffered", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Votre avis">
        <fieldset className="mb-5 min-w-0">
          <legend className="mb-2 text-sm text-muted-foreground">Note globale du processus</legend>
          <div className="flex flex-wrap items-center gap-1">
            {RATING_LABELS.map((label, i) => {
              const value = String(i + 1);
              const filled = Number(d.rating) >= i + 1;
              return (
                <label
                  key={value}
                  title={label}
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
                >
                  <input
                    type="radio"
                    name="rating"
                    value={value}
                    className="sr-only"
                    checked={d.rating === value}
                    onChange={() => set("rating", value)}
                    aria-label={`${value} sur 5 : ${label}`}
                  />
                  <StarIcon
                    aria-hidden="true"
                    className={cn("size-7", filled ? "fill-foreground text-foreground" : invalid("rating") ? "text-contested" : "text-subtle")}
                  />
                </label>
              );
            })}
            <span className="ml-2 text-sm text-muted-foreground" aria-live="polite">
              {d.rating ? RATING_LABELS[Number(d.rating) - 1] : ""}
            </span>
          </div>
        </fieldset>

        <Field id="r-comment" label="Votre expérience">
          <Textarea
            id="r-comment"
            rows={5}
            aria-describedby="r-comment-help"
            aria-invalid={invalid("comment")}
            placeholder="Étapes, délais, qualité des échanges, réponse reçue…"
            value={d.comment}
            onChange={(e) => set("comment", e.target.value)}
          />
          <p id="r-comment-help" className="mt-1.5 text-[13px] text-muted-foreground">
            {d.comment.trim().length} / {MIN_COMMENT} caractères minimum. Décrivez des faits ; ne nommez pas les personnes rencontrées.
          </p>
        </Field>

        <Field id="r-advice" label="Un conseil pour les prochains candidats" optional className="mt-4">
          <Textarea id="r-advice" rows={2} value={d.advice} onChange={(e) => set("advice", e.target.value)} />
        </Field>

        <Field id="r-email" label="E-mail pour vous recontacter" optional="facultatif, jamais publié" className="mt-4">
          <Input id="r-email" type="email" autoComplete="email" aria-invalid={invalid("email")} value={d.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
      </Section>

      <div className="flex items-start gap-3 text-zinc-300">
        <Checkbox id="r-accept" checked={d.accepted} aria-invalid={invalid("accepted")} onCheckedChange={(v) => set("accepted", v === true)} />
        <label htmlFor="r-accept" className="cursor-pointer">
          J&apos;atteste avoir moi-même vécu ce processus de recrutement, que ces informations sont exactes à ma connaissance, et
          j&apos;accepte que cet avis soit publié de façon anonyme après relecture.
        </label>
      </div>

      {errors.length > 0 && (
        <Alert ref={errorsRef} variant="warning" role="alert" tabIndex={-1}>
          <p className="font-semibold">À compléter avant l&apos;envoi :</p>
          <ul className="mt-1 list-disc pl-5">
            {errors.map((e) => (
              <li key={e.field}>{e.message}</li>
            ))}
          </ul>
        </Alert>
      )}
      {sendError && (
        <p role="alert" className="text-[15px] text-contested">
          {sendError}
        </p>
      )}
      <div>
        <Button type="submit" disabled={sending}>
          {sending ? "Envoi en cours…" : "Envoyer mon avis"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-4 font-sans text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  optional,
  className,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean | string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <Label htmlFor={id}>
        {label} {optional && <span className="text-subtle">({optional === true ? "facultatif" : optional})</span>}
      </Label>
      {children}
    </div>
  );
}
