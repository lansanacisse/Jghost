"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, CONTRACT_TYPES, reportHref, type CategoryCode, type ContractType } from "@/lib/data";
import { getStore } from "@/lib/store";
import { findDuplicates } from "@/lib/store/mapping";
import { cn } from "@/lib/utils";
import { KNOWN_PLATFORMS, MIN_DESC, hostOf, todayIso, validateDetails, type DetailsField } from "@/lib/validation";

type Step = 1 | 2 | 3;
const STEPS = ["Lien", "Détails", "Envoi"] as const;
const EXTRACT_DELAY = 900; // simule l'appel au service d'extraction
const URL_HELP =
  "Nous pré-remplissons le titre, l'entreprise et la plateforme quand la page le permet. Aucune protection d'accès n'est contournée.";

const EMPTY = { title: "", company: "", contract: "", city: "", platform: "", pub: "", last: "", motif: "", desc: "", exp: "", email: "", accepted: false };

export function ReportForm() {
  const [step, setStep] = useState<Step>(1);
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [matched, setMatched] = useState(false);
  const [host, setHost] = useState("");
  const [d, setD] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [result, setResult] = useState<{ id: string; duplicate: string | null } | null>(null);
  const [errors, setErrors] = useState<{ field: DetailsField; message: string }[]>([]);
  const [today, setToday] = useState("");

  const urlRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const errorsRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setToday(todayIso()); // calculé côté client pour refléter la date de l'utilisateur
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) => setD((s) => ({ ...s, [key]: value }));
  const invalid = (field: DetailsField) => errors.some((e) => e.field === field) || undefined;

  const extract = (e: React.FormEvent) => {
    e.preventDefault();
    const h = hostOf(url);
    if (!h) {
      setUrlError(true);
      urlRef.current?.focus();
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      const platform = KNOWN_PLATFORMS[h];
      setLoading(false);
      setHost(h);
      setMatched(Boolean(platform));
      setD((s) => ({
        ...s,
        title: platform ? "Data Analyst confirmé (H/F)" : "",
        company: platform ? "Altamira Conseil" : "",
        contract: platform ? "CDI" : "",
        city: platform ? "Lyon (69)" : "",
        platform: platform ?? h,
      }));
      setStep(2);
      setTimeout(() => titleRef.current?.focus(), 0);
    }, EXTRACT_DELAY);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError("");
    const found = validateDetails(d, today || todayIso());
    setErrors(found);
    if (found.length) {
      setTimeout(() => errorsRef.current?.focus(), 0);
      return;
    }
    setSending(true);
    try {
      const store = getStore();
      const { id } = await store.submitReport({
        url,
        title: d.title,
        company: d.company,
        contract: d.contract as ContractType,
        city: d.city,
        platform: d.platform,
        pub: d.pub,
        last: d.last,
        motif: d.motif as CategoryCode,
        desc: d.desc,
        exp: d.exp,
        email: d.email,
      });
      // Une annonce déjà publiée qui semble correspondre : la modération vérifiera le rapprochement.
      const published = await store.listPublished().catch(() => []);
      const duplicate = findDuplicates({ id, company: d.company, title: d.title }, published)[0]?.id ?? null;
      setResult({ id, duplicate });
      setStep(3);
      setTimeout(() => doneRef.current?.focus(), 0);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "L'envoi a échoué. Réessayez dans quelques instants.");
    } finally {
      setSending(false);
    }
  };

  const restart = () => {
    setUrl("");
    setD(EMPTY);
    setErrors([]);
    setMatched(false);
    setResult(null);
    setStep(1);
    setTimeout(() => urlRef.current?.focus(), 0);
  };

  return (
    <>
      <ol aria-label="Étapes" className="mb-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-subtle">
        {STEPS.map((label, i) => {
          const n = (i + 1) as Step;
          return (
            <li key={label} aria-current={n === step ? "step" : undefined} className={cn(n < step && "text-brand", n === step && "text-foreground")}>
              {label}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <form noValidate onSubmit={extract} className="flex flex-col gap-3">
          <div>
            <Label htmlFor="url">URL de l&apos;annonce</Label>
            <Input
              ref={urlRef}
              id="url"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              aria-describedby="url-help"
              aria-invalid={urlError || undefined}
              disabled={loading}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setUrlError(false);
              }}
            />
            <p id="url-help" className={cn("mt-1.5 text-[13px]", urlError ? "text-contested" : "text-muted-foreground")}>
              {urlError ? "Cette adresse n'est pas valide. Copiez le lien complet de l'annonce, commençant par https://." : URL_HELP}
            </p>
          </div>
          <div>
            <Button type="submit" disabled={loading}>
              {loading ? "Analyse en cours…" : "Continuer"}
            </Button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <Alert role="status">
            {matched
              ? `Informations récupérées depuis ${host}. Vérifiez-les avant l'envoi.`
              : `Impossible de lire automatiquement ${host}. Complétez les champs vous-même.`}
          </Alert>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="title" label="Intitulé du poste" className="sm:col-span-2">
              <Input ref={titleRef} id="title" aria-invalid={invalid("title")} value={d.title} onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field id="company" label="Entreprise">
              <Input id="company" aria-invalid={invalid("company")} value={d.company} onChange={(e) => set("company", e.target.value)} />
            </Field>
            <Field id="contract" label="Type de contrat">
              <NativeSelect id="contract" aria-invalid={invalid("contract")} value={d.contract} onChange={(e) => set("contract", e.target.value)}>
                <option value="">Choisir…</option>
                {CONTRACT_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field id="city" label="Localisation" optional>
              <Input id="city" value={d.city} onChange={(e) => set("city", e.target.value)} />
            </Field>
            <Field id="platform" label="Plateforme" optional>
              <Input id="platform" value={d.platform} onChange={(e) => set("platform", e.target.value)} />
            </Field>
            <Field id="d-pub" label="Date de publication connue" optional>
              <Input id="d-pub" type="date" max={today || undefined} aria-invalid={invalid("pub")} value={d.pub} onChange={(e) => set("pub", e.target.value)} />
            </Field>
            <Field id="d-last" label="Dernière observation" optional>
              <Input id="d-last" type="date" max={today || undefined} aria-invalid={invalid("last")} value={d.last} onChange={(e) => set("last", e.target.value)} />
            </Field>
          </div>

          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm text-muted-foreground">Motif du signalement</legend>
            <RadioGroup
              value={d.motif}
              onValueChange={(v) => set("motif", v)}
              aria-invalid={invalid("motif")}
              className="grid-cols-1 sm:grid-cols-2"
            >
              {CATEGORIES.map((c) => (
                <label
                  key={c.code}
                  htmlFor={`motif-${c.code}`}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-md border border-input p-3",
                    d.motif === c.code && "border-brand",
                    invalid("motif") && "border-contested",
                  )}
                >
                  <RadioGroupItem id={`motif-${c.code}`} value={c.code} />
                  <span>
                    {c.label}
                    <small className="block text-[13px] text-muted-foreground">{c.desc}</small>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </fieldset>

          <Field id="desc" label="Faits observés">
            <Textarea
              id="desc"
              rows={5}
              aria-describedby="desc-help"
              aria-invalid={invalid("desc")}
              placeholder="Ce que vous avez constaté, avec des dates si possible."
              value={d.desc}
              onChange={(e) => set("desc", e.target.value)}
            />
            <p id="desc-help" className="mt-1.5 text-[13px] text-muted-foreground">
              {d.desc.trim().length} / {MIN_DESC} caractères minimum. Décrivez des faits, sans qualifier l&apos;intention de l&apos;employeur.
            </p>
          </Field>

          <Field id="exp" label="Votre expérience de candidature" optional="facultatif, privée">
            <Textarea id="exp" rows={3} placeholder="Date de candidature, réponse reçue ou non" value={d.exp} onChange={(e) => set("exp", e.target.value)} />
          </Field>

          <Field id="email" label="E-mail pour vous recontacter" optional="facultatif, jamais publié">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-describedby="email-help"
              aria-invalid={invalid("email")}
              value={d.email}
              onChange={(e) => set("email", e.target.value)}
            />
            <p id="email-help" className="mt-1.5 text-[13px] text-muted-foreground">
              Utile si la modération a besoin d&apos;un justificatif (capture datée, échange d&apos;e-mails).
            </p>
          </Field>

          <div className="flex items-start gap-3 text-zinc-300">
            <Checkbox id="accept" checked={d.accepted} aria-invalid={invalid("accepted")} onCheckedChange={(v) => set("accepted", v === true)} />
            <label htmlFor="accept" className="cursor-pointer">
              J&apos;atteste que ces informations sont exactes à ma connaissance et j&apos;accepte les conditions de signalement. Un
              signalement n&apos;est pas une preuve d&apos;irrégularité.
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
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={sending}>
              {sending ? "Envoi en cours…" : "Envoyer à la modération"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setErrors([]);
                setStep(1);
                setTimeout(() => urlRef.current?.focus(), 0);
              }}
            >
              Modifier l&apos;URL
            </Button>
          </div>
        </form>
      )}

      {step === 3 && (
        <section aria-labelledby="done-title">
          <h2 ref={doneRef} id="done-title" tabIndex={-1} className="mb-3 text-[30px]">
            Signalement reçu
          </h2>
          <p className="mb-2 text-muted-foreground">
            Référence <span className="font-mono text-foreground">{result?.id}</span>, statut : en attente de modération.
          </p>
          <p className="mb-6 text-muted-foreground">
            {result?.duplicate
              ? `Une annonce déjà signalée semble correspondre (${result.duplicate}). La modération vérifiera le rapprochement.`
              : d.email.trim()
                ? "Un modérateur peut vous demander des justificatifs par e-mail."
                : "Il sera publié s'il est validé par la modération."}
          </p>
          <div className="flex flex-wrap gap-3">
            {result?.duplicate && (
              <Button asChild>
                <Link href={reportHref(result.duplicate)}>Voir l&apos;annonce déjà signalée</Link>
              </Button>
            )}
            <Button type="button" variant="outline" onClick={restart}>
              Faire un autre signalement
            </Button>
          </div>
        </section>
      )}
    </>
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
        {label}{" "}
        {optional && <span className="text-subtle">({optional === true ? "facultatif" : optional})</span>}
      </Label>
      {children}
    </div>
  );
}
