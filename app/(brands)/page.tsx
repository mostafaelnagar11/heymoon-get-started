"use client";

import { useRouter } from "next/navigation";
import { Translate } from "@phosphor-icons/react";
import { ShowcasePanel } from "./brands/components/getstarted/Showcase";
import { GetStartedForm } from "./brands/components/getstarted/GetStartedForm";

/* Where a brand lands once the code is verified: the dashboard, on the running demo. */
const AFTER_SIGN_IN_URL = process.env.NEXT_PUBLIC_AFTER_SIGN_IN_URL || "/brands/dashboard?demo=running";

/* Get started: the dashboard on the left, HeyMoon's sign-in on the right. Prototype only: nothing is sent. */
export default function GetStartedPage() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen bg-white">
      <ShowcasePanel />
      <div className="relative flex w-full flex-col bg-white lg:w-[46%] lg:min-w-[440px] xl:min-w-[520px]">
        <div className="absolute end-6 top-5 z-10">
          <button
            type="button"
            className="btn-soft flex items-center gap-2 rounded-pill px-3.5 py-2 text-meta font-semibold text-ink-soft"
          >
            <Translate size={14} aria-hidden />
            <span>العربية</span>
          </button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 sm:px-12">
          <div className="w-full max-w-[380px]">
            <GetStartedForm onVerified={() => router.push(AFTER_SIGN_IN_URL)} />
          </div>
        </div>
      </div>
    </div>
  );
}
