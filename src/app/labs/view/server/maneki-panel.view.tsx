import type { ReactNode } from "react";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import type { Lang } from "@/bootstrap/i18n/locale";
import { PanelCat } from "../client/maneki/panel-cat.client";

/** What the drawing shows, for those who do not see it. */
const LABEL: Record<Lang, string> = {
  es: "Pantalla de inicio del panel de un café de ejemplo: 1.117 interacciones en 7 días, un 18 % más que en los 7 anteriores. Las lecturas de la terraza bajaron un 22 % y el pico es el sábado, de 12 a 14 h.",
  en: "Home screen of the panel of an example café: 1,117 interactions in 7 days, 18% more than in the 7 before. The readings of the terrace fell 22%, and the peak is on Saturday, from 12 to 2 pm.",
  pt: "Tela de início do painel de um café de exemplo: 1.117 interações em 7 dias, 18% a mais que nos 7 anteriores. As leituras da varanda caíram 22%, e o pico é no sábado, das 12h às 14h.",
};

/* The figures of the example. */
const PERIODS = ["Hoje", "7 dias", "30 dias", "Sempre"];
const DAYS = ["Sex", "Sáb", "Dom", "Seg", "Ter", "Qua", "Qui"];
/** The interactions of those days: 148, 196, 231, 164, 122, 118 and 138. */
const CURVE =
  "M10 62.8C19.6 59.3 48.4 47.7 67.7 41.6C86.9 35.5 106.1 23.9 125.3 26.2C144.6 28.6 163.8 47.7 183 55.7C202.2 63.7 221.4 70.9 240.7 74.2C259.9 77.6 279.1 77.2 298.3 76C317.6 74.8 346.4 68.7 356 67.2";
const CHANNELS = [
  { name: "NFC", detail: "Celular aproximado da peça", count: 642, share: 57, color: "#89d4f0" },
  { name: "QR", detail: "Escaneios com a câmera", count: 318, share: 28, color: "#e0b65c" },
  { name: "Link", detail: "Visitas diretas à página", count: 157, share: 14, color: "#b359ff" },
];
const HOURS = ["8h", "10h", "12h", "14h", "16h", "18h", "20h", "22h"];
/** Readings of each day by hour, as a percentage of the busiest one. */
const WEEK = [
  { day: "Seg", levels: [27, 29, 67, 37, 24, 28, 42, 14] },
  { day: "Ter", levels: [37, 28, 65, 35, 23, 37, 41, 17] },
  { day: "Qua", levels: [35, 36, 60, 47, 22, 35, 38, 17] },
  { day: "Qui", levels: [35, 37, 61, 49, 30, 36, 56, 17] },
  { day: "Sex", levels: [55, 41, 78, 53, 33, 39, 61, 24] },
  { day: "Sáb", levels: [54, 39, 100, 75, 32, 54, 59, 23] },
  { day: "Dom", levels: [41, 43, 71, 56, 25, 41, 64, 19] },
];
const PIECES = [
  { name: "Placa grande", count: 170 },
  { name: "Caixa", count: 145 },
  { name: "Mesa 7", count: 95 },
  { name: "Mesa 4", count: 81 },
  { name: "Mesa 2", count: 79 },
];

/**
 * The panel of the business: its home screen in two phones, the top of it and further down. On a
 * phone the two parts join in one. It is a drawing, in Portuguese as the product.
 */
export function ManekiPanel({ lang }: { lang: Lang }) {
  return (
    <div role="img" aria-label={LABEL[lang]} className="lab-fade maneki-panel">
      <div lang="pt-BR">
        {/* below the round corner of the screen, which would cut the cat */}
        <div className="flex items-center gap-2 px-5 pt-9">
          <PanelCat />
          <div className="flex-1">
            <p className="font-headline text-[17px] leading-6 font-semibold">Café Jabuticaba</p>
            <p className="text-[12px] text-(--soft)">12 peças · 4 grupos</p>
          </div>
          <span className="grid size-11 place-items-center rounded-full bg-[#6b2d5c] font-headline font-bold inset-ring inset-ring-white/18">CJ</span>
        </div>

        <div className="mx-4 mt-2.5 rounded-[6px_18px_18px] bg-[#f4f3ef]/8 py-2.5 pr-3 pl-3.5">
          <Icon name="x" size={16} className="float-right mt-0.5 text-(--soft)" />
          <p className="text-pretty">
            Bom dia, João. As leituras da <strong>Varanda caíram 22%</strong> esta semana. As peças continuam à vista?
          </p>
          <span className="mt-2 inline-flex h-8 items-center rounded-full bg-(--ink) px-3.5 text-[13px] font-semibold text-[#17171b]">Ver grupo</span>
        </div>

        <div className="mx-4 mt-3.5 grid grid-cols-4 rounded-full bg-[#89d4f0]/6 p-1 text-center text-[13px] leading-9 font-semibold text-(--soft) inset-ring inset-ring-(--line)">
          {PERIODS.map((period) => (
            <span key={period} className={period === "7 dias" ? "rounded-full bg-(--ink) text-[#17171b]" : undefined}>{period}</span>
          ))}
        </div>

        <div className="px-4 pt-4.5 text-[12px] text-(--soft)">
          <p className="text-[13px]">Interações nos últimos 7 dias</p>
          <p className="mt-0.5 flex items-center gap-3">
            <span className="font-headline text-[54px] leading-[1.05] font-light tracking-[-.03em] text-(--ink) tabular-nums">1.117</span>
            <span className="rounded-full bg-[#4ade80]/12 px-2.5 py-1 text-[13px] font-semibold text-[#4ade80]">+18%</span>
          </p>
          <p>vs. os 7 dias anteriores</p>
        </div>

        <div className="lab-cue px-1.5 pt-2">
          <svg viewBox="0 0 366 142" className="block w-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="maneki-curve" x2="0" y2="1">
                <stop stopColor="#d4442e" stopOpacity="0.4" />
                <stop offset="1" stopColor="#d4442e" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M10 14h346M10 71h346M10 128h346" stroke="#f4f3ef" strokeOpacity="0.08" />
            <g className="maneki-curve">
              <path d={`${CURVE}V140H10Z`} fill="url(#maneki-curve)" />
              <path d={CURVE} stroke="#d4442e" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="356" cy="67.2" r="5" fill="#f4f3ef" stroke="#d4442e" strokeWidth="3" />
            </g>
          </svg>
          <p className="flex justify-between px-2.5 pt-1.5 text-[11px] text-(--soft)">
            {DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </p>
        </div>

        <Card title="Por canal" detail="NFC, QR e link" className="mt-4.5 max-rail:hidden">
          <div className="flex h-2.5 gap-[3px]">
            {CHANNELS.map(({ name, count, color }) => (
              <span key={name} className="basis-0 rounded-full" style={{ flexGrow: count, background: color }} />
            ))}
          </div>
          {CHANNELS.map(({ name, detail, count, share, color }) => (
            <div key={name} className="mt-3 flex items-center gap-3">
              <span className="size-2.5 rounded-[3px]" style={{ background: color }} />
              <div className="flex-1">
                <p className="font-semibold">{name}</p>
                <p className="text-[12px] text-(--soft)">{detail}</p>
              </div>
              <div className="text-right">
                <p className="font-headline text-[18px] leading-6 font-medium tabular-nums">{count}</p>
                <p className="text-[12px] text-(--soft)">{share}%</p>
              </div>
            </div>
          ))}
        </Card>
        <Tabs className="max-rail:hidden" />
      </div>

      <div lang="pt-BR">
        {/* the end of the card that is above */}
        <div className="maneki-panel-card -mt-5 max-rail:hidden">
          <p className="mt-5 flex text-[13px]">
            <span className="flex-1">Avaliar no Google</span>
            <strong>298</strong>
            <span className="ml-1 text-(--soft)">41%</span>
          </p>
          <div className="mt-1.5 h-6.5 rounded-[8px] bg-[#f4f3ef]/4">
            <div className="h-full w-[41%] rounded-[8px] bg-[#d4442e]" />
          </div>
        </div>

        <Card title="Horários de pico" subtitle="Pico no sábado, entre 12h e 14h" className="mt-3.5 max-rail:mt-4.5">
          <div className="grid grid-cols-[26px_repeat(8,1fr)] items-center gap-1 text-[11px] text-(--soft)">
            <span />
            {HOURS.map((hour) => (
              <span key={hour} className="text-center">{hour}</span>
            ))}
            {WEEK.map(({ day, levels }) => [
              <span key={day}>{day}</span>,
              ...levels.map((level, i) => (
                <span key={day + HOURS[i]} className="aspect-square rounded-[6px] bg-[#d4442e]" style={{ opacity: level / 100 }} />
              )),
            ])}
          </div>
        </Card>

        <Card title="Peças mais usadas" subtitle="Leituras por NFC e QR" className="mt-3.5 max-rail:hidden">
          {PIECES.map(({ name, count }, i) => (
            <div key={name} className="mt-3.5 flex items-center gap-3">
              <span className="w-3 text-[12px] text-(--soft) tabular-nums">{i + 1}</span>
              <div className="flex-1">
                <p className="flex justify-between"><strong>{name}</strong> <span className="tabular-nums">{count}</span></p>
                <div className="mt-1.5 h-1 rounded-full bg-[#f4f3ef]/7">
                  <div className="h-full rounded-full bg-(--ink)" style={{ width: `${(count / PIECES[0].count) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </Card>
        <Tabs />
      </div>
    </div>
  );
}

function Card({ title, detail, subtitle, className, children }: { title: string; detail?: string; subtitle?: string; className: string; children: ReactNode }) {
  return (
    <div className={`maneki-panel-card ${className}`}>
      <div className="mb-3">
        <p className="flex items-baseline justify-between font-headline text-[15px] font-semibold">
          {title} <span className="font-body text-[12px] font-normal text-(--soft)">{detail}</span>
        </p>
        <p className="text-[12px] text-(--soft)">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

/** The bar at the foot of the screen. The red button scans a piece. */
function Tabs({ className }: { className?: string }) {
  return (
    <div className={`maneki-panel-tabs ${className ?? ""}`}>
      <span data-current><Icon name="home-02" size={22} /> Início</span>
      <span><Icon name="cube" size={22} /> Peças</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/labs/maneki.svg" alt="" />
      <span><Icon name="folder" size={22} /> Grupos</span>
      <span><Icon name="user" size={22} /> Conta</span>
    </div>
  );
}
