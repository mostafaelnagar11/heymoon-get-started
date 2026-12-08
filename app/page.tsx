"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Translate } from "@phosphor-icons/react";
import { OtpStep, ShowcasePanel } from "./components/AuthParts";

type Step = "details" | "otp";

/* Where a brand lands once the code is verified: the logged-in app. */
const AFTER_SIGN_IN_URL = process.env.NEXT_PUBLIC_AFTER_SIGN_IN_URL || "/dashboard";

/* "Let's Get Started": asks for the brand's website and an email, sends a
   six-digit code, then signs the brand straight in. Prototype only: nothing
   is sent anywhere. */
export default function GetStartedPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="flex min-h-screen">
      {/* ── Left panel — showcase ── */}
      <ShowcasePanel />

      {/* ── Right panel — form ── */}
      <div className="relative flex w-full flex-col bg-white lg:w-[48%] lg:min-w-[440px] xl:min-w-[520px]">
        {/* Language toggle */}
        <div className="absolute right-6 top-5 z-10">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 shadow-sm transition hover:bg-neutral-50"
          >
            <Translate size={15} />
            <span>العربية</span>
          </button>
        </div>

        {/* Centered form */}
        <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 sm:px-12">
          <div className="w-full max-w-[360px]">
            {/* Logo */}
            <div className="mb-7">
              <Image src="/heymoon-logo.svg" alt="HeyMoon.AI" width={197} height={28} priority className="h-7 w-auto" />
            </div>

            {step === "details" && (
              <DetailsStep
                website={website}
                setWebsite={setWebsite}
                email={email}
                setEmail={setEmail}
                onNext={() => setStep("otp")}
              />
            )}
            {step === "otp" && (
              <OtpStep
                email={email || "support@testbrand.com"}
                onBack={() => setStep("details")}
                onVerified={() => router.push(AFTER_SIGN_IN_URL)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 1 — Brand website + email                                      */
/* ------------------------------------------------------------------ */

const inputClass =
  "w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-800 placeholder:text-neutral-400 transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:outline-none";
const labelClass = "block text-[11px] font-semibold uppercase tracking-widest text-neutral-400";

function DetailsStep({
  website,
  setWebsite,
  email,
  setEmail,
  onNext,
}: {
  website: string;
  setWebsite: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  onNext: () => void;
}) {
  const websiteValid = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(website.trim());
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const valid = websiteValid && emailValid;

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valid) onNext(); }} className="animate-fade-in">
      <h1 className="text-[22px] font-bold tracking-tight text-[#1e1b4b]">Let&apos;s Get Started!</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Enter your brand&apos;s website and your email. We&apos;ll send you a six-digit code.
      </p>

      <div className="mt-6 space-y-1.5">
        <label htmlFor="brand-website" className={labelClass}>Brand website</label>
        <input
          id="brand-website"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoFocus
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="yourbrand.com"
          className={inputClass}
        />
        <p className="text-xs text-neutral-500">We use it to find your brand.</p>
      </div>

      <div className="mt-4 space-y-1.5">
        <label htmlFor="your-email" className={labelClass}>Your email</label>
        <input
          id="your-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@yourbrand.com"
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={!valid}
        className={`mt-5 flex w-full items-center justify-center rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
          valid
            ? "bg-gradient-to-r from-[#5538B9] to-[#472BA6] text-white shadow-lg shadow-[#4D2FB0]/25 hover:from-[#4A2FA8] hover:to-[#3E2494] active:scale-[0.98]"
            : "cursor-not-allowed bg-neutral-100 text-neutral-400"
        }`}
      >
        Send code
      </button>

      <p className="mt-5 text-center text-xs text-neutral-500">
        New to HeyMoon?{" "}
        <button
          type="button"
          className="font-semibold text-indigo-500 hover:underline"
        >
          Get started
        </button>
      </p>

      <p className="mt-3 text-center text-xs text-neutral-400">
        By continuing you agree to our{" "}
        <span className="cursor-pointer text-indigo-500 hover:underline">Terms</span>{" "}
        &amp; <span className="cursor-pointer text-indigo-500 hover:underline">Privacy Policy</span>
      </p>
    </form>
  );
}
