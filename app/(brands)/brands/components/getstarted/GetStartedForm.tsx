"use client";

/* The get-started form, built from HeyMoon's own sign-in (components/SignInSheet.tsx): the same wordmark, type,
 * field, pill button, six boxes under a countdown and demo code. What differs is the page around it and one field:
 * this screen also asks for the brand's website, because it is the first thing a brand does here rather than a
 * step inside the conversation, and HeyMoon needs the store to find the brand.
 *
 * As in the sheet, a WORK email: any company domain, personal providers refused with the reason. */
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, EnvelopeSimple } from "@phosphor-icons/react";
import { Wordmark } from "../Wordmark";
import { signIn } from "../../lib/store";
import { isPersonal, looksLikeEmail } from "../../lib/email";
import { hash } from "../../lib/agent/rng";

const LEN = 6;
const EXPIRES_IN = 60;

/* Same rule as the sheet: the code comes from the address, so the same email always gets the same six digits. */
const demoCodeFor = (email: string) =>
  String(Math.abs(hash(email.trim().toLowerCase())) % 1_000_000).padStart(LEN, "0");

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const looksLikeSite = (v: string) => /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v.trim());

export function GetStartedForm({ onVerified }: { onVerified: (email: string, website: string) => void }) {
  const [step, setStep] = useState<"details" | "code">("details");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(""));
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [left, setLeft] = useState(EXPIRES_IN);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const code = demoCodeFor(email);
  const typed = digits.join("");
  const expired = left <= 0;
  const shown = email.trim().toLowerCase();
  const personal = looksLikeEmail(email) && isPersonal(email);
  const ready = looksLikeSite(website) && looksLikeEmail(email) && !personal;

  useEffect(() => {
    if (step !== "code") return;
    setLeft(EXPIRES_IN);
    setDigits(Array(LEN).fill(""));
    setWrong(false);
    const t = setTimeout(() => boxes.current[0]?.focus(), 120);
    const id = setInterval(() => setLeft((n) => (n > 0 ? n - 1 : 0)), 1000);
    return () => { clearTimeout(t); clearInterval(id); };
  }, [step]);

  const sendCode = () => {
    setChecked(true);
    if (!ready || busy) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setStep("code"); }, 850);
  };

  const again = () => {
    setDigits(Array(LEN).fill(""));
    setWrong(false);
    setLeft(EXPIRES_IN);
    boxes.current[0]?.focus();
  };

  const verify = (entered: string) => {
    if (entered.length < LEN || busy || expired) return;
    setBusy(true);
    setTimeout(() => {
      if (entered !== code) {
        setBusy(false);
        setWrong(true);
        setDigits(Array(LEN).fill(""));
        boxes.current[0]?.focus();
        return;
      }
      signIn({ firstName: "", lastName: "", email: shown }, Date.now());
      onVerified(shown, website.trim());
    }, 700);
  };

  /* One path for a keystroke, a paste and a mail app's autofill, as in the sheet. */
  const fill = (from: number, raw: string) => {
    const d = raw.replace(/\D/g, "");
    const next = [...digits];
    setWrong(false);
    if (!d) { next[from] = ""; setDigits(next); return; }
    for (let k = 0; k < d.length && from + k < LEN; k++) next[from + k] = d[k];
    setDigits(next);
    boxes.current[Math.min(from + d.length, LEN - 1)]?.focus();
    const full = next.join("");
    if (full.length === LEN) verify(full);
  };

  const paste = (e: React.ClipboardEvent) => {
    const d = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!d) return;
    e.preventDefault();
    fill(0, d.slice(0, LEN));
  };

  const key = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = "";
      setDigits(next);
      boxes.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) boxes.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < LEN - 1) boxes.current[i + 1]?.focus();
  };

  const wide = "flex h-12 w-full items-center justify-center rounded-pill text-body font-semibold transition disabled:cursor-not-allowed";
  const field = "w-full rounded-control border bg-white px-4 py-3 text-body text-ink outline-none transition placeholder:text-ink-faint";
  const label = "mb-1.5 block text-meta font-medium text-ink-60";

  if (step === "details") {
    return (
      <div className="animate-fade-in">
        <Wordmark size="lg" />
        <h1 className="mt-6 text-[24px] font-semibold tracking-[-0.03em] text-ink">Sign in to your dashboard</h1>
        <p className="mt-1.5 text-body text-ink-soft">Your store and your work email. HeyMoon emails a code to confirm it is you.</p>

        <form onSubmit={(e) => { e.preventDefault(); sendCode(); }} noValidate className="mt-6">
          <label htmlFor="gs-website" className={label}>Store website</label>
          <input
            id="gs-website"
            type="text"
            dir="ltr"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            autoFocus
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="yourstore.com"
            aria-describedby="gs-website-note"
            className={`${field} border-black/[0.1] focus:border-ink/25`}
          />
          <p id="gs-website-note" className="mt-1.5 text-meta leading-4 text-ink-faint">HeyMoon reads it to find your brand.</p>

          <label htmlFor="gs-email" className={`${label} mt-4`}>Work email</label>
          <input
            id="gs-email"
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setChecked(true)}
            placeholder="you@yourcompany.com"
            aria-invalid={(checked && personal) || undefined}
            aria-describedby={checked && personal ? "gs-email-note" : undefined}
            className={`${field} ${checked && personal ? "border-danger" : "border-black/[0.1] focus:border-ink/25"}`}
          />
          {checked && personal && (
            <p id="gs-email-note" className="mt-1.5 text-meta font-semibold leading-4 text-danger" role="alert">
              Use your work email. Personal addresses like Gmail or Outlook can&apos;t open a brand account.
            </p>
          )}

          <button
            type="submit"
            disabled={!ready || busy}
            className={`${wide} g-button mt-5 border border-white/50 text-[#FBF8FE] disabled:opacity-40`}
          >
            {busy ? "Sending the code" : "Continue"}
          </button>
        </form>

        <p className="mt-5 text-center text-meta leading-4 text-ink-faint">
          By continuing you agree to the HeyMoon terms and privacy policy.
        </p>
        <p className="mt-4 text-center text-body text-ink-60">
          New to HeyMoon?{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLInputElement>("form input")?.focus(); }} className="font-semibold text-brand hover:underline">
            Get started
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <button
        type="button"
        onClick={() => setStep("details")}
        aria-label="Back to your details"
        className="grid h-9 w-9 place-items-center rounded-control border border-hairline bg-white text-ink-soft transition hover:bg-wash"
      >
        <ArrowLeft size={15} weight="bold" aria-hidden className="rtl:rotate-180" />
      </button>

      <span aria-hidden className="mt-5 grid h-11 w-11 place-items-center rounded-control bg-brand-100 text-brand">
        <EnvelopeSimple size={19} weight="fill" />
      </span>
      <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.03em] text-ink">Check your email</h1>
      <p className="mt-1.5 text-body text-ink-soft">
        HeyMoon sent a 6 digit code to <span dir="ltr" className="num font-semibold text-ink">{shown}</span>
      </p>

      <div dir="ltr" className="mt-5 flex gap-2" onPaste={paste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { boxes.current[i] = el; }}
            value={d}
            onChange={(e) => fill(i, e.target.value)}
            onKeyDown={(e) => key(i, e)}
            onFocus={(e) => e.currentTarget.select()}
            disabled={busy || expired}
            inputMode="numeric"
            maxLength={LEN}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1} of ${LEN}`}
            aria-invalid={wrong || undefined}
            className={`num h-14 w-full min-w-0 rounded-control border bg-white text-center text-[22px] font-semibold text-ink outline-none transition disabled:bg-wash ${
              wrong ? "border-danger" : "border-black/[0.12] focus:border-ink/30"
            }`}
          />
        ))}
      </div>

      <p className="mt-3 text-center text-meta text-ink-faint" role={wrong ? "alert" : undefined}>
        {wrong ? (
          <span className="font-semibold text-danger">That code is not right. Try again.</span>
        ) : expired ? (
          <span className="font-semibold text-danger">The code expired.</span>
        ) : (
          <>Code expires in <span className="num font-semibold text-ink-soft">{mmss(left)}</span></>
        )}
      </p>

      <button
        type="button"
        onClick={() => (expired ? again() : verify(typed))}
        disabled={busy || (!expired && typed.length < LEN)}
        className={`${wide} g-button mt-4 border border-white/50 text-[#FBF8FE] disabled:opacity-40`}
      >
        {busy ? "Checking" : expired ? "Send a new code" : "Verify code"}
      </button>

      <p className="mt-4 text-center text-meta text-ink-faint">
        Demo code: <span className="num font-semibold tracking-[0.08em] text-ink-soft">{code}</span>
      </p>
    </div>
  );
}
