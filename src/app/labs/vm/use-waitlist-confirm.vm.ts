"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConfirmResult } from "@/feature/core/waitlist/domain/usecase/confirm-signup.usecase";
import { askWaitlist } from "./ask-waitlist";

export type ConfirmPhase = ConfirmResult | "working" | "unavailable";

/**
 * Confirms the signup of the link as soon as the page runs, so a mail filter that only downloads the
 * page confirms nothing. The data comes after the # of the address, and the browser never sends that
 * part to a server on its own.
 */
export function useWaitlistConfirm(): { phase: ConfirmPhase; retry: () => void } {
  const [phase, setPhase] = useState<ConfirmPhase>("working");
  const asked = useRef(false);

  const ask = useCallback(async () => {
    const result = await askWaitlist("/api/payments/waitlist/confirm", { token: window.location.hash.slice(1) });
    setPhase(result as ConfirmPhase);
  }, []);

  useEffect(() => {
    // One question per visit: React runs an effect twice in development, and two would race.
    if (asked.current) return;
    asked.current = true;
    void ask();
  }, [ask]);

  return {
    phase,
    retry: () => {
      setPhase("working");
      void ask();
    },
  };
}
