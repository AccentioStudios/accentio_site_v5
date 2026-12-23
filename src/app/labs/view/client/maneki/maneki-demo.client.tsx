"use client";

import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from "react";
import { Button } from "@accentiostudios/excelsior/react/button";
import { Field } from "@accentiostudios/excelsior/react/field";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { Input } from "@accentiostudios/excelsior/react/input";
import { SegmentedControl } from "@accentiostudios/excelsior/react/segmented-control";
import type { Lang } from "@/bootstrap/i18n/locale";
import { useManekiDemo, type Channel, type Destination, type Phase } from "../../../vm/use-maneki-demo.vm";
import { QrCode } from "../../maneki-qr.view";
import { MANEKI_DEMO_COPY } from "./maneki-demo.copy";

const DESTINATIONS: Destination[] = ["review", "page", "whatsapp"];
/** Part of the stage on screen that starts the loop. */
const IN_VIEW = 0.35;

/**
 * One piece on a counter and a phone that reads it in a loop, by NFC and by QR. The visitor puts
 * the name of their business on it and picks where it leads, and the loop starts again with that
 * destination. The code never changes. The controls and the stage are two items of the grid of the section.
 */
export function ManekiDemo({ lang, pageUrl }: { lang: Lang; pageUrl: string }) {
  const copy = MANEKI_DEMO_COPY[lang];
  const demo = useManekiDemo();
  const stage = useRef<HTMLDivElement>(null);
  const url = useCurrentUrl(pageUrl);
  const showStage = useEffectEvent((visible: boolean) => demo.showStage(visible));

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => showStage(entry.intersectionRatio >= IN_VIEW), { threshold: IN_VIEW });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="lab-fade flex max-w-[400px] flex-col gap-6">
        <Field label={copy.nameLabel}>
          {/* the name stays in this page: nothing sends or keeps it */}
          <Input
            size="lg"
            value={demo.name}
            onChange={(event) => demo.setName(event.target.value)}
            placeholder="Café Jabuticaba"
            maxLength={28}
            autoComplete="organization"
          />
        </Field>
        {/* the control says nothing about a touch on the destination already chosen: this box hears it */}
        <div onClick={demo.play}>
          <SegmentedControl
            label={copy.destinationLabel}
            fullWidth
            // on a small phone the longest name needs the room of the padding
            className="max-[374px]:[&_[data-slot=segmented-control-item]]:px-1"
            items={DESTINATIONS.map((value) => ({ value, label: copy.destinations[value] }))}
            value={demo.destination}
            onValueChange={(value) => demo.chooseDestination(value as Destination)}
          />
          {/* only the visitor's choice speaks: the loop stays silent for a screen reader */}
          <p className="sr-only" aria-live="polite">{demo.choice && copy.opened[demo.choice]}</p>
        </div>
      </div>

      <div ref={stage} className="lab-fade maneki-stage wide:col-start-2 wide:row-span-3 wide:row-start-1" data-phase={demo.phase} data-channel={demo.channel}>
        <div className="maneki-piece">
          <p className="maneki-piece-name" lang="pt-BR">{demo.business}</p>
          <div className="maneki-tap" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/labs/maneki.svg" alt="" draggable={false} />
          </div>
          <p className="maneki-piece-hint" lang="pt-BR">Aproxime o celular ou escaneie</p>
          <div className="maneki-qr">
            <QrCode value={url} label={copy.qrLabel} />
          </div>
          <p className="maneki-piece-foot">powered by Maneki</p>
        </div>
        <div className="maneki-phone" lang="pt-BR" aria-hidden="true">
          <div className="maneki-screen">
            <PhoneScreen phase={demo.phase} channel={demo.channel} destination={demo.destination} business={demo.business} url={url} />
          </div>
        </div>
        {demo.canMove && (
          <Button
            variant="ghost"
            size="icon-lg"
            shape="pill"
            className="maneki-pause"
            aria-label={demo.paused ? copy.play : copy.pause}
            onClick={demo.paused ? demo.play : demo.pause}
          >
            {/* Excelsior has no pause icon, so the pair is drawn here */}
            <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d={demo.paused ? "M6 4v12l10-6z" : "M5.5 4H9v12H5.5zM11 4h3.5v12H11z"} />
            </svg>
          </Button>
        )}
      </div>
    </>
  );
}

/** What the phone shows, as the product would: in Brazilian Portuguese. */
function PhoneScreen({ phase, channel, destination, business, url }: { phase: Phase; channel: Channel; destination: Destination; business: string; url: string }) {
  if (phase === "reading") return channel === "qr" ? <CameraScreen url={url} /> : <LockScreen />;
  if (destination === "review") return <ReviewScreen business={business} />;
  if (destination === "page") return <LinksScreen business={business} />;
  return <ChatScreen business={business} />;
}

function CameraScreen({ url }: { url: string }) {
  return (
    <div className="maneki-camera">
      <div className="maneki-qr"><QrCode value={url} /></div>
    </div>
  );
}

function LockScreen() {
  return <div className="maneki-lock">{useClock()}</div>;
}

function ReviewScreen({ business }: { business: string }) {
  return (
    <div className="maneki-app">
      <p className="maneki-app-bar">Avaliação no Google</p>
      <p className="maneki-app-title">{business}</p>
      <div className="maneki-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <Icon key={n} name="star" size={26} />
        ))}
      </div>
      <p className="maneki-field">Conte como foi a sua experiência</p>
      <span className="maneki-publish">Publicar</span>
    </div>
  );
}

function LinksScreen({ business }: { business: string }) {
  return (
    <div className="maneki-app maneki-links">
      <span className="maneki-avatar">{initialsOf(business)}</span>
      <p className="maneki-app-title">{business}</p>
      <span className="maneki-link" data-main>Avaliar no Google</span>
      <span className="maneki-link">Falar no WhatsApp</span>
      <span className="maneki-link">Como chegar</span>
      <span className="maneki-link">Instagram</span>
      <p className="maneki-app-foot">powered by <strong>Maneki</strong></p>
    </div>
  );
}

function ChatScreen({ business }: { business: string }) {
  return (
    <div className="maneki-app maneki-chat">
      <p className="maneki-app-bar"><span className="maneki-avatar">{initialsOf(business)}</span> {business}</p>
      <p className="maneki-message">Olá! Quero saber mais. <Icon name="send" size={16} /></p>
    </div>
  );
}

/** The first letters of the first two words. */
function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

const subscribeToNothing = () => () => {};

/** The address of this page as the browser knows it, and the public one while the server renders. */
function useCurrentUrl(publicUrl: string): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin + window.location.pathname,
    () => publicUrl,
  );
}

function subscribeToMinutes(onChange: () => void) {
  const timer = window.setInterval(onChange, 5000);
  return () => window.clearInterval(timer);
}

/** The visitor's time, empty while the server renders. */
function useClock(): string {
  return useSyncExternalStore(
    subscribeToMinutes,
    () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    () => "",
  );
}
