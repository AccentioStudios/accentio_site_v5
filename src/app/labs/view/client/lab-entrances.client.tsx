"use client";

import { useEntrances } from "../../vm/use-entrances.vm";

/** Brings in the parts of the page as the visitor gets to them. It draws nothing. */
export function LabEntrances() {
  useEntrances();
  return null;
}
