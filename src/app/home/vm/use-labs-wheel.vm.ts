"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

/** A press that moves less than this (px) is a click, not a drag. */
const DRAG_THRESHOLD = 6;
/** Share of a card the finger must travel to turn the wheel. */
const TURN_THRESHOLD = 0.15;

/**
 * Labs wheel viewmodel. `step` is the slot in front and grows without limit, so
 * the wheel never rewinds. `drag` is how far the finger has turned it, in cards.
 */
export function useLabsWheel() {
  const [step, setStep] = useState(0);
  const [drag, setDrag] = useState(0);
  const press = useRef({ active: false, moved: false, x: 0, cardWidth: 1 });

  const endDrag = () => {
    if (press.current.active && press.current.moved) {
      const cards = Math.abs(drag) < TURN_THRESHOLD ? 0 : Math.sign(drag) * Math.max(1, Math.round(Math.abs(drag)));
      setStep((s) => s - cards);
      setDrag(0);
    }
    press.current.active = false;
  };

  return {
    step,
    drag,
    turnTo: setStep,
    turnBy: (cards: number) => setStep((s) => s + cards),
    dragHandlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        const card = e.currentTarget.firstElementChild as HTMLElement;
        press.current = { active: true, moved: false, x: e.clientX, cardWidth: card.offsetWidth };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const p = press.current;
        if (!p.active) return;
        const dx = e.clientX - p.x;
        if (!p.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
        if (!p.moved) e.currentTarget.setPointerCapture(e.pointerId);
        p.moved = true;
        setDrag(Math.max(-2, Math.min(2, dx / p.cardWidth)));
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      // the click that ends a drag must not open a link or pick a card
      onClickCapture: (e: MouseEvent<HTMLElement>) => {
        if (!press.current.moved) return;
        e.preventDefault();
        e.stopPropagation();
        press.current.moved = false;
      },
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowRight") setStep((s) => s + 1);
      if (e.key === "ArrowLeft") setStep((s) => s - 1);
    },
  };
}
