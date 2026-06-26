import type { Metadata } from "next";
import { RocketDebug } from "./rocket-debug.client";

export const metadata: Metadata = {
  title: "Debug · Rocket",
  robots: { index: false, follow: false },
};

/** /debug/rocket — 3D rocket tuning sandbox. */
export default function RocketDebugPage() {
  return <RocketDebug />;
}
