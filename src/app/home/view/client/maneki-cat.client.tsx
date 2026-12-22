"use client";

import { useEffect } from "react";
import { RuntimeLoader, useRive, useViewModelInstanceEnum } from "@rive-app/react-canvas-lite";
import type { ManekiCatState } from "../../vm/use-maneki-cat.vm";

// Served from this site: by default the runtime downloads it from a public CDN.
RuntimeLoader.setWasmUrl(new URL("@rive-app/canvas-lite/rive.wasm", import.meta.url).href);
RuntimeLoader.setWasmFallbackUrl(new URL("@rive-app/canvas-lite/rive_fallback.wasm", import.meta.url).href);

/**
 * Maneki Cat, the animated isotype. The artboard, state machine and state names
 * are the contract in Maneki's `brand/README.md`.
 */
export default function ManekiCat({ state, onReady }: { state: ManekiCatState; onReady: () => void }) {
  const { rive, RiveComponent } = useRive({
    src: "/labs/maneki-cat.riv",
    artboard: "Maneki Cat",
    stateMachine: "Main",
    autoplay: true,
    autoBind: true,
    shouldDisableRiveListeners: true,
    onLoad: onReady,
  });
  const { setValue } = useViewModelInstanceEnum("state", rive?.viewModelInstance);

  useEffect(() => setValue(state), [setValue, state]);

  return <RiveComponent />;
}
