"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import { Button, Icon } from "@/excelsior";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProduct } from "@/feature/core/home/domain/entity/home.entity";
import { useLabsWheel } from "../../vm/use-labs-wheel.vm";
import { useManekiCat } from "../../vm/use-maneki-cat.vm";
import { ManekiArt } from "./maneki-art.client";
import { SlideLink } from "./slide-link.client";

/** Cards drawn on each side of the front one. Enough to leave and enter off screen. */
const SIDE_CARDS = 5;

/**
 * The Labs products on a wheel that turns without end: each slot shows the
 * product `slot mod n`. The whole card is its link, also on the sides. Only the
 * front card can be reached by keyboard or read aloud.
 */
export function LabsWheel({ products, lang, previous, next }: { products: LabProduct[]; lang: Lang; previous: string; next: string }) {
  const { step, drag, turnTo, turnBy, dragHandlers, onKeyDown } = useLabsWheel();
  // the art of this card grows into the page it opens (labs-opening.css): one card, as the wheel repeats its products
  const [openingSlot, setOpeningSlot] = useState<number>();
  const productAt = (slot: number) => products[((slot % products.length) + products.length) % products.length];
  const slots = Array.from({ length: SIDE_CARDS * 2 + 1 }, (_, i) => step - SIDE_CARDS + i);

  return (
    <div className="sb-labs-wheel" onKeyDown={onKeyDown}>
      <ul className="sb-labs-cards" data-dragging={drag !== 0 || undefined} {...dragHandlers}>
        {slots.map((slot) => {
          const isFront = slot === step;
          const product = productAt(slot);
          const hasLink = product.page !== undefined || product.href !== undefined || product.target !== undefined;
          return (
            <li
              key={slot}
              className="sb-labs-card"
              data-front={isFront || undefined}
              aria-hidden={!isFront}
              style={{ "--offset": slot - step + drag } as CSSProperties}
              // a side card is hidden from screen readers, so a press must not focus it
              onMouseDown={isFront ? undefined : (e) => e.preventDefault()}
              onClick={isFront || hasLink ? undefined : () => turnTo(slot)}
            >
              <LabCard
                product={product}
                lang={lang}
                isFront={isFront}
                isOpening={slot === openingSlot}
                onOpening={() => setOpeningSlot(slot)}
              />
            </li>
          );
        })}
      </ul>
      <div className="sb-labs-controls">
        <Button variant="outline" size="lg" pill aria-label={previous} onClick={() => turnBy(-1)}>
          <Icon name="chevron-left" />
        </Button>
        <Button variant="outline" size="lg" pill aria-label={next} onClick={() => turnBy(1)}>
          <Icon name="chevron-right" />
        </Button>
      </div>
      <p className="sr-only" aria-live="polite">{productAt(step).name}</p>
    </div>
  );
}

function LabCard({ product, lang, isFront, isOpening, onOpening }: {
  product: LabProduct;
  lang: Lang;
  isFront: boolean;
  isOpening: boolean;
  onOpening: () => void;
}) {
  // it stays asleep on the cards without the cat
  const cat = useManekiCat();
  return (
    <div className="sb-lab" data-opening={isOpening || undefined} onMouseEnter={() => cat.setHovered(true)} onMouseLeave={() => cat.setHovered(false)}>
      <div className="sb-lab-art" style={{ background: product.background }}>
        {product.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.photo} alt="" draggable={false} className="sb-lab-photo" />
        )}
        {product.logo && (
          <div className="sb-lab-logo" style={{ width: product.logoWidth }}>
            {product.animation === "maneki-cat" ? (
              <ManekiArt still={product.logo} cat={cat} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.logo} alt="" draggable={false} />
            )}
          </div>
        )}
      </div>
      <h3 className="sb-lab-name">{product.name}</h3>
      <p className="sb-lab-description">{product.description}</p>
      <LabAction
        product={product}
        lang={lang}
        tabIndex={isFront ? undefined : -1}
        beforeOpening={(open) =>
          cat.celebrate(() => {
            onOpening();
            open();
          })
        }
      />
    </div>
  );
}

/** The link of the card. Its `::after` covers the whole card. */
function LabAction({ product, lang, tabIndex, beforeOpening }: {
  product: LabProduct;
  lang: Lang;
  tabIndex?: number;
  beforeOpening: (open: () => void) => void;
}) {
  if (product.page) {
    const page = `/${lang}${product.page}`;
    const open = (e: MouseEvent) => {
      // a new tab or window opens at once
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      beforeOpening(() => {
        // so that Back returns to this section
        window.history.replaceState(null, "", "#labs");
        window.location.assign(page);
      });
    };
    return (
      <a href={page} onClick={open} draggable={false} tabIndex={tabIndex} className="sb-lab-action">
        {product.action} <Icon name="chevron-right" size={14} />
      </a>
    );
  }
  if (product.href) {
    return (
      <a href={product.href} target="_blank" rel="noopener noreferrer" draggable={false} tabIndex={tabIndex} className="sb-lab-action">
        {product.action} <Icon name="chevron-right" size={14} />
      </a>
    );
  }
  if (product.target !== undefined) {
    return (
      <SlideLink target={product.target} tabIndex={tabIndex} className="sb-lab-action">
        {product.action} <Icon name="chevron-right" size={14} />
      </SlideLink>
    );
  }
  return <p className="sb-lab-note">{product.action}</p>;
}
