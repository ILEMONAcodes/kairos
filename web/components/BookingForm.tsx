"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { isApiError, lagosToday, type BookingField, type BookingInput } from "@/lib/booking";
import { ArrowDot, Icon } from "./Icon";

export type EstateOption = { slug: string; name: string };

const FIELDS: BookingField[] = ["full_name", "phone", "estate", "preferred_date"];
const GENERIC_ERROR = "Your request was not sent. Please try again in a moment.";
const NETWORK_ERROR = "We could not reach our booking service. Check your connection and try again.";

/*
 * The Zod checks load the first time someone focuses or submits the form, so
 * Zod is not part of the homepage's first load. If that load fails (a flaky
 * connection), the form posts anyway and shows the server's field errors:
 * the Route Handler repeats every check.
 */
let schemaResolver: Promise<Resolver<BookingInput> | null> | undefined;
function loadResolver() {
  schemaResolver ??= import("@/lib/booking-schema").then(
    ({ BookingSchema }) => zodResolver(BookingSchema),
    () => {
      schemaResolver = undefined; // Try again next time.
      return null;
    },
  );
  return schemaResolver;
}
const lazyResolver: Resolver<BookingInput> = async (values, context, options) => {
  const resolve = await loadResolver();
  return resolve ? resolve(values, context, options) : { values, errors: {} };
};

export function BookingForm({ estates }: { estates: EstateOption[] }) {
  // Next keeps recently visited pages in the document, hidden, so every id here
  // is unique to this form: a label must not point at another page's field.
  const uid = useId();
  const fid = (f: BookingField | "website") => `${uid}-${f}`;
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const restoreFocus = useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput>({
    resolver: lazyResolver,
    defaultValues: {
      full_name: "",
      phone: "",
      estate: estates[0]?.slug ?? "",
      preferred_date: "",
      website: "",
    },
    shouldFocusError: true,
  });

  // The earliest day depends on the visitor's clock, so set it in the browser.
  useEffect(() => {
    const id = requestAnimationFrame(() => setMinDate(lagosToday()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (serverError) errorRef.current?.focus();
  }, [serverError]);

  useEffect(() => {
    if (sent) successRef.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      setFocus("full_name");
    }
  }, [sent, setFocus]);

  const onSubmit = async (values: BookingInput) => {
    setServerError(null);
    let res: Response;
    try {
      res = await fetch("/api/v1/inspections", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
    } catch {
      setServerError(NETWORK_ERROR);
      return;
    }
    const body: unknown = await res.json().catch(() => null);

    // Only a confirmed save shows "Inspection requested".
    if (res.status === 201 && typeof (body as { id?: unknown })?.id === "string") {
      reset();
      setSent(true);
      return;
    }

    if (isApiError(body)) {
      const fields = body.error.fields ?? {};
      const known = FIELDS.filter((f) => fields[f]);
      known.forEach((f, i) =>
        setError(f, { type: "server", message: fields[f] }, { shouldFocus: i === 0 }),
      );
      if (known.length > 0) return;
      setServerError(body.error.message || GENERIC_ERROR);
      return;
    }
    setServerError(GENERIC_ERROR);
  };

  if (sent) {
    return (
      <div role="status" className="grid justify-items-start gap-3.5 text-ink">
        <span className="flex size-[72px] flex-none items-center justify-center rounded-full bg-gold-pale text-gold-deep">
          <Icon name="key" size={33} />
        </span>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="display mt-1.5 mb-0 text-[36px] leading-[1.1] text-navy focus:outline-none focus-visible:outline-[3px]"
        >
          Inspection requested
        </h3>
        <p className="m-0 mb-2.5">We will call you to confirm the time and meeting point.</p>
        <button
          type="button"
          className="btn border-0 bg-navy px-7 text-white"
          onClick={() => {
            restoreFocus.current = true;
            setSent(false);
          }}
        >
          Book another visit
        </button>
      </div>
    );
  }

  const describe = (f: BookingField) => (errors[f] ? `${fid(f)}-error` : undefined);
  const fieldError = (f: BookingField) =>
    errors[f]?.message ? (
      <p id={`${fid(f)}-error`} className="m-0 text-[15px] leading-[1.4] font-semibold text-error">
        {errors[f]?.message}
      </p>
    ) : null;

  return (
    <form
      noValidate
      // Without JavaScript the browser posts the form to the Route Handler, which answers with a plain page.
      method="post"
      action="/api/v1/inspections"
      onSubmit={handleSubmit(onSubmit)}
      onFocus={() => void loadResolver()}
      aria-busy={isSubmitting}
      className="relative grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-5"
    >
      <div className="grid content-start gap-2">
        <label htmlFor={fid("full_name")} className="font-semibold text-navy">
          Full name
        </label>
        <input
          id={fid("full_name")}
          autoComplete="name"
          className="field"
          aria-invalid={errors.full_name ? true : undefined}
          aria-describedby={describe("full_name")}
          {...register("full_name")}
        />
        {fieldError("full_name")}
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor={fid("phone")} className="font-semibold text-navy">
          Phone number
        </label>
        <input
          id={fid("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="field"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={describe("phone")}
          {...register("phone")}
        />
        {fieldError("phone")}
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor={fid("estate")} className="font-semibold text-navy">
          Estate
        </label>
        <select
          id={fid("estate")}
          className="field"
          aria-invalid={errors.estate ? true : undefined}
          aria-describedby={describe("estate")}
          {...register("estate")}
        >
          {estates.map((e) => (
            <option key={e.slug} value={e.slug}>
              {e.name}
            </option>
          ))}
          {estates.length > 1 && <option value="">Show me both</option>}
        </select>
        {fieldError("estate")}
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor={fid("preferred_date")} className="font-semibold text-navy">
          Preferred day
        </label>
        <input
          id={fid("preferred_date")}
          type="date"
          min={minDate}
          className="field"
          aria-invalid={errors.preferred_date ? true : undefined}
          aria-describedby={describe("preferred_date")}
          {...register("preferred_date")}
        />
        {fieldError("preferred_date")}
      </div>

      {/* Honeypot: hidden from people and screen readers, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={fid("website")}>Website</label>
        <input id={fid("website")} tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {serverError && (
        <p
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="col-span-full m-0 rounded-field bg-pale px-[18px] py-3.5 leading-[1.45] font-semibold text-error"
        >
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn col-span-full min-h-[62px] border-0 bg-navy text-[18px] text-white disabled:cursor-wait"
      >
        {isSubmitting ? "Sending your request…" : "Book an inspection"}
        <ArrowDot size={46} icon={22} className="bg-gold text-navy" />
      </button>
    </form>
  );
}
