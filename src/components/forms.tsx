"use client";
import { useEffect, useRef, useState } from "react";
import {
  useForm,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowLeft,
  LoaderCircle,
  ExternalLink,
} from "lucide-react";
import {
  contactSchema,
  consultationSchema,
  personalFields,
  fitnessFields,
  type ContactInput,
  type ConsultationInput,
} from "@/lib/validation";
import { goals, site } from "@/config/site";
import { track } from "./enhancements";
type Values = ContactInput | ConsultationInput;
type FieldName = keyof ConsultationInput | keyof ContactInput;
function Field({
  name,
  label,
  register,
  errors,
  type = "text",
  options,
  placeholder,
  min,
  max,
}: {
  name: FieldName;
  label: string;
  register: UseFormRegister<Values>;
  errors: FieldErrors<Values>;
  type?: string;
  options?: string[];
  placeholder?: string;
  min?: string;
  max?: string;
}) {
  const error = (errors as Record<string, { message?: string }>)[name];
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select
          id={name}
          required
          {...register(name as keyof Values)}
          aria-invalid={!!error}
          aria-describedby={error ? name + "-error" : undefined}
        >
          <option value="">Select an option</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          required
          type={type}
          min={min}
          max={max}
          step={type === "number" ? "any" : undefined}
          autoComplete={
            (
              {
                name: "name",
                email: "email",
                phone: "tel",
                country: "country-name",
              } as Record<string, string>
            )[name]
          }
          placeholder={placeholder}
          {...register(name as keyof Values)}
          aria-invalid={!!error}
          aria-describedby={error ? name + "-error" : undefined}
        />
      )}
      <span id={name + "-error"} className="field-error">
        {error?.message}
      </span>
    </div>
  );
}
export function LeadForm({
  kind,
  configured,
}: {
  kind: "contact" | "consultation";
  configured: boolean;
}) {
  const booking = kind === "consultation";
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const started = useRef(false);
  const inFlight = useRef(false);
  const id = useRef("");
  const form = useForm<Values>({
    resolver: zodResolver(
      booking ? consultationSchema : contactSchema,
    ) as never,
    defaultValues: {
      type: kind,
      website: "",
      consent: false,
      requestId: "",
      ...(booking
        ? {
            goals: [],
            targetWeight: "",
            challenges: "",
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }
        : {}),
    } as unknown as Values,
    shouldFocusError: true,
  });
  const {
    register,
    formState: { errors },
    trigger,
    handleSubmit,
    setValue,
  } = form;
  useEffect(() => {
    const key = "coaching-request-id:" + kind;
    try {
      id.current = sessionStorage.getItem(key) || crypto.randomUUID();
      sessionStorage.setItem(key, id.current);
    } catch {
      id.current = crypto.randomUUID();
    }
    setValue("requestId", id.current);
  }, [setValue, kind]);
  const reg = register as UseFormRegister<Values>;
  const f = (
    name: FieldName,
    label: string,
    type = "text",
    options?: string[],
    placeholder?: string,
  ) => (
    <Field
      name={name}
      label={label}
      register={reg}
      errors={errors}
      type={type}
      options={options}
      placeholder={placeholder}
    />
  );
  async function next() {
    const fields =
      step === 0
        ? personalFields
        : step === 1
          ? fitnessFields
          : ["goals", "challenges"];
    if (await trigger(fields as never, { shouldFocus: true })) {
      setStep((s) => s + 1);
      setError("");
      document.getElementById("form-step-title")?.focus();
    }
  }
  const submit = async (values: Values) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Lead-Delivery": "browser",
        },
        body: JSON.stringify({ ...values, requestId: id.current }),
      });
      let result = await response.json();
      if (!response.ok) {
        setError(result.error || "Unable to submit. Please try again.");
        return;
      }
      if (result.delivery === "formsubmit") {
        const endpoint = new URL(result.submission.endpoint);
        if (
          endpoint.origin !== "https://formsubmit.co" ||
          !endpoint.pathname.startsWith("/ajax/")
        )
          throw new Error("Invalid form endpoint");
        const delivery = await fetch(endpoint.href, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(result.submission.payload),
          credentials: "omit",
          signal: AbortSignal.timeout(30000),
        });
        const receipt = await delivery.json();
        if (
          !delivery.ok ||
          (receipt.success !== true && receipt.success !== "true")
        ) {
          setError(
            /activat/i.test(receipt.message || "")
              ? `Email delivery is waiting for inbox verification. Please email ${site.email} directly for now.`
              : `Your request could not be sent. Please try again or email ${site.email} directly.`,
          );
          return;
        }
        result = {
          ...result,
          delivery: "email",
          emailSent: false,
          ownerEmailAccepted: true,
        };
      }
      try {
        track(
          booking ? "consultation_form_submitted" : "contact_form_submitted",
        );
      } catch {
        // Optional analytics must not interrupt a completed submission.
      }
      try {
        sessionStorage.removeItem("coaching-request-id:" + kind);
      } catch {
        /* Storage may be unavailable in private browsing. */
      }
      router.push(
        `/thank-you?type=${kind}&email=${result.emailSent ? "sent" : "unavailable"}&delivery=${result.delivery === "email" ? "email" : "database"}`,
      );
    } catch {
      setError(
        "Connection interrupted. Please check your connection and try again. Your information is still in the form.",
      );
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };
  return (
    <form
      className="form-panel"
      noValidate
      onSubmit={(e) => {
        if (booking && step < 3) {
          e.preventDefault();
          void next();
        } else
          void handleSubmit(submit, () =>
            setError("Please review the highlighted fields."),
          )(e);
      }}
      onFocusCapture={() => {
        if (!started.current) {
          started.current = true;
          if (booking) track("consultation_form_started");
        }
      }}
    >
      {!configured && (
        <div className="dev-notice">
          <strong>Development mode</strong>
          <br />
          Database and email services are not connected. You can explore this
          form; submissions will not be saved or sent.
        </div>
      )}
      {booking && (
        <div className="steps-indicator" aria-label={`Step ${step + 1} of 4`}>
          {["About you", "Your fitness", "Your goals", "Your call"].map(
            (s, i) => (
              <div
                className={`step-indicator ${step === i ? "active" : step > i ? "complete" : ""}`}
                key={s}
                aria-current={step === i ? "step" : undefined}
              >
                0{i + 1}
                <strong>{s}</strong>
              </div>
            ),
          )}
        </div>
      )}
      <h2 id="form-step-title" tabIndex={-1}>
        {booking
          ? [
              "LET’S GET TO KNOW YOU.",
              "YOUR STARTING POINT.",
              "WHAT ARE YOU WORKING TOWARD?",
              "LET’S FIND A TIME.",
            ][step]
          : "SEND ME A MESSAGE."}
      </h2>
      <p className="form-info">
        All fields are required.
        {booking && " Select at least one goal."}
      </p>
      <input type="hidden" {...register("requestId")} />
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="website">Leave this blank</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>
      {!booking && (
        <div className="form-grid">
          {f("name", "Full name")}
          {f("email", "Email address", "email")}
          {f("phone", "Phone number", "tel")}
          {f("subject", "Subject")}
          <div className="field field-full">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              required
              {...register("message" as never)}
              aria-invalid={!!(errors as FieldErrors<ContactInput>).message}
              aria-describedby={
                (errors as FieldErrors<ContactInput>).message
                  ? "message-error"
                  : undefined
              }
            />
            <span id="message-error" className="field-error">
              {(errors as FieldErrors<ContactInput>).message?.message}
            </span>
          </div>
        </div>
      )}
      {booking && step === 0 && (
        <div className="form-grid">
          {f("name", "Full name")}
          {f("email", "Email address", "email")}
          {f("phone", "Phone or WhatsApp number", "tel")}
          {f("age", "Age (18+)", "number")}
          {f("country", "Country")}
        </div>
      )}
      {booking && step === 1 && (
        <div className="form-grid">
          {f("weight", "Current weight (kg)", "number")}
          {f("height", "Height (cm)", "number")}
          {f("targetWeight", "Target weight (kg)", "number")}
          {f("experience", "Training experience", "text", [
            "Beginner",
            "Some experience",
            "Intermediate",
            "Advanced",
          ])}
          {f("activity", "Current activity level", "text", [
            "Mostly sedentary",
            "Lightly active",
            "Moderately active",
            "Very active",
          ])}
          {f("equipment", "Equipment access", "text", [
            "Full gym",
            "Home equipment",
            "Bodyweight only",
          ])}
        </div>
      )}
      {booking && step === 2 && (
        <>
          <fieldset
            aria-describedby="goals-error"
            aria-invalid={!!(errors as FieldErrors<ConsultationInput>).goals}
          >
            <legend className="field-label">Select all goals that apply</legend>
            <div className="goal-options">
              {goals.map((g) => (
                <label className="goal-option" key={g}>
                  <input
                    type="checkbox"
                    value={g}
                    {...register("goals" as never)}
                  />
                  {g}
                </label>
              ))}
            </div>
            <span id="goals-error" className="field-error">
              {(errors as FieldErrors<ConsultationInput>).goals?.message}
            </span>
          </fieldset>
          <div className="field mt-6">
            <label htmlFor="challenges">Additional goals or challenges</label>
            <textarea
              id="challenges"
              required
              {...register("challenges" as never)}
              aria-invalid={
                !!(errors as FieldErrors<ConsultationInput>).challenges
              }
              aria-describedby={
                (errors as FieldErrors<ConsultationInput>).challenges
                  ? "challenges-error"
                  : undefined
              }
              placeholder="Tell me about your schedule, motivation or training challenges. If none, write None. Please don’t include medical information."
            />
            <span id="challenges-error" className="field-error">
              {(errors as FieldErrors<ConsultationInput>).challenges?.message}
            </span>
          </div>
        </>
      )}
      {booking && step === 3 && (
        <>
          <div className="dev-notice">
            This is a consultation request. Your preferred time is subject to
            availability and will be confirmed with you personally.
          </div>
          <div className="form-grid">
            {f("date", "Preferred date", "date")}
            {f("time", "Preferred time", "time")}
            {f(
              "timezone",
              "Your time zone",
              "text",
              undefined,
              "e.g. Asia/Kathmandu",
            )}
            {f("method", "Preferred communication method", "text", [
              "WhatsApp",
              "Phone call",
              "Google Meet",
              "Zoom",
            ])}
          </div>
          {site.bookingUrl && (
            <p className="form-info">
              After submitting your request, you can{" "}
              <a
                className="text-link"
                href={site.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                continue to the booking calendar <ExternalLink size={12} />
              </a>
              . Only the calendar provider can confirm an appointment.
            </p>
          )}
        </>
      )}
      {(!booking || step === 3) && (
        <div className="mt-6">
          <label className="checkbox-label">
            <input
              type="checkbox"
              required
              {...register("consent")}
              aria-invalid={!!errors.consent}
              aria-describedby={errors.consent ? "consent-error" : undefined}
            />{" "}
            <span>
              I agree to the{" "}
              <Link href="/privacy" target="_blank">
                Privacy Policy
              </Link>{" "}
              and consent to being contacted about this request.
            </span>
          </label>
          <span id="consent-error" className="field-error">
            {errors.consent?.message}
          </span>
        </div>
      )}
      {error && (
        <div className="form-error" role="alert">
          {error}
          {site.email && (
            <p>
              <a href={`mailto:${site.email}`} className="text-link">
                Email Shreejan directly
              </a>
            </p>
          )}
        </div>
      )}
      <div className="form-actions">
        {booking && step > 0 ? (
          <button
            className="button button-secondary"
            type="button"
            disabled={submitting}
            onClick={() => {
              setStep((s) => s - 1);
              setError("");
            }}
          >
            <ArrowLeft size={14} />
            Back
          </button>
        ) : (
          <span />
        )}
        {booking && step < 3 ? (
          <button className="button" type="submit">
            Continue
            <ArrowUpRight size={16} />
          </button>
        ) : (
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <LoaderCircle className="animate-spin" size={16} />
                Submitting…
              </>
            ) : (
              <>
                {booking ? "Request My Free Consultation" : "Send Message"}
                <ArrowUpRight size={16} />
              </>
            )}
          </button>
        )}
      </div>
      <p className="form-info">
        {booking
          ? "Your call and first workout and diet plan are free. No payment details needed. Ongoing coaching is optional."
          : "Your message is shared only with the coaching team. Please do not include sensitive medical information."}
      </p>
    </form>
  );
}
