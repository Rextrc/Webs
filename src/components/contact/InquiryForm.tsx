"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { site } from "@/content/site";
import { LIMITS, validateInquiry, type Inquiry } from "@/lib/inquiry";
import { EASE_OUT_EXPO } from "@/lib/motion";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: ReactNode };

const EMPTY: Inquiry = { name: "", email: "", shootType: "", location: "", budget: "", message: "" };

export function InquiryForm({ shootTypes, budgets }: { shootTypes: string[]; budgets: string[] }) {
  const id = useId();
  const [values, setValues] = useState<Inquiry>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Inquiry, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (key: keyof Inquiry) => (e: { target: { value: string } }) => {
    if (!startedAt.current) startedAt.current = Date.now();
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const instagram = (
    <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
      @{site.instagram.handle}
    </a>
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const check = validateInquiry(values);
    if (!check.valid) {
      setErrors(check.errors);
      const first = Object.keys(check.errors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    const company = (formRef.current?.elements.namedItem("company") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch(`${site.basePath}/api/inquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...check.data, company, startedAt: startedAt.current || Date.now() - 10_000 }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: typeof errors };
      if (res.ok && json.ok) {
        setStatus({ kind: "sent" });
        setValues(EMPTY);
        return;
      }
      if (json.error === "validation" && json.errors) {
        setErrors(json.errors);
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({
        kind: "error",
        message:
          json.error === "not_configured" ? (
            <>The inquiry form is not connected to email yet, so nothing was sent. Please message {instagram} on Instagram for now.</>
          ) : (
            <>Your inquiry could not be delivered. Nothing was sent. Please try again in a moment, or message {instagram} on Instagram.</>
          ),
      });
    } catch {
      setStatus({
        kind: "error",
        message: <>The connection failed and nothing was sent. Check your connection and try again, or message {instagram}.</>,
      });
    }
  }

  const field = (key: keyof Inquiry) => ({
    id: `${id}-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${id}-${key}-error` : undefined,
  });

  const label = (key: keyof Inquiry, text: string, n: string, optional = false) => (
    <label htmlFor={`${id}-${key}`} className="eyebrow flex items-baseline gap-3 text-stone">
      <span className="text-stone-2">{n}</span>
      {text}
      {optional && <span className="normal-case tracking-normal text-stone-2">(optional)</span>}
    </label>
  );

  const error = (key: keyof Inquiry) =>
    errors[key] ? (
      <p id={`${id}-${key}-error`} className="mt-2 text-[0.8125rem] text-accent">
        {errors[key]}
      </p>
    ) : null;

  if (status.kind === "sent") {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE_OUT_EXPO }}
        className="border-t border-line pt-10"
      >
        <p className="display text-[clamp(2.5rem,5vw,4.5rem)]">
          Received<span className="serif-accent text-stone">.</span>
        </p>
        <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-paper/75">
          Thank you. Your inquiry has been delivered.
        </p>
        <button type="button" className="eyebrow link-line mt-10" onClick={() => setStatus({ kind: "idle" })}>
          Send another inquiry
        </button>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid grid-cols-2 gap-x-8 gap-y-12">
      <div className="col-span-2 sm:col-span-1">
        {label("name", "Name", "01")}
        <input {...field("name")} type="text" autoComplete="name" maxLength={LIMITS.name} className="field" placeholder="Your name" required />
        {error("name")}
      </div>
      <div className="col-span-2 sm:col-span-1">
        {label("email", "Email", "02")}
        <input {...field("email")} type="email" autoComplete="email" maxLength={LIMITS.email} className="field" placeholder="you@domain.com" required />
        {error("email")}
      </div>
      <div className="col-span-2 sm:col-span-1">
        {label("shootType", "Type of shoot", "03")}
        <div className="relative">
          <select {...field("shootType")} className="field cursor-pointer pr-8" required>
            <option value="" disabled>
              Choose one
            </option>
            {shootTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stone" aria-hidden>↓</span>
        </div>
        {error("shootType")}
      </div>
      <div className="col-span-2 sm:col-span-1">
        {label("location", "Location", "04", true)}
        <input {...field("location")} type="text" autoComplete="address-level2" maxLength={LIMITS.location} className="field" placeholder="City or region" />
        {error("location")}
      </div>
      <div className="col-span-2">
        {label("budget", "Estimated budget", "05", true)}
        <div role="radiogroup" aria-labelledby={`${id}-budget-legend`} className="mt-5 flex flex-wrap gap-3">
          <span id={`${id}-budget-legend`} className="sr-only">Estimated budget</span>
          {budgets.map((b) => {
            const active = values.budget === b;
            return (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setValues((v) => ({ ...v, budget: active ? "" : b }))}
                className={`rounded-full border px-4 py-2.5 text-[0.875rem] tracking-[-0.005em] transition-colors duration-500 ${
                  active ? "border-accent bg-accent/15 text-paper" : "border-line text-paper/80 hover:border-paper/60"
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>
        <input type="hidden" name="budget" value={values.budget} />
      </div>
      <div className="col-span-2">
        {label("message", "Project description", "06")}
        <textarea
          {...field("message")}
          rows={5}
          maxLength={LIMITS.message}
          className="field resize-none leading-snug"
          placeholder="What you have in mind, timing, where it will be used."
          data-lenis-prevent
          required
        />
        {error("message")}
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="col-span-2 flex flex-col-reverse items-start justify-between gap-8 sm:flex-row sm:items-center">
        <div aria-live="polite" className="min-h-[1.5rem] max-w-md text-[0.9375rem] leading-relaxed text-accent">
          <AnimatePresence mode="wait">
            {status.kind === "error" && (
              <motion.p key="error" role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {status.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="group inline-flex shrink-0 items-center gap-5 rounded-full bg-accent px-7 py-4 text-[0.9375rem] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status.kind === "sending" ? "Sending" : "Send inquiry"}
          <span className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5" aria-hidden>
            →
          </span>
        </button>
      </div>
    </form>
  );
}
