import type { ReactNode } from "react";
import type { LabForm } from "@/feature/core/labs/domain/entity/lab-project.entity";
import { QrCode } from "../maneki-qr.view";

const INK = "#17171b";
const LIGHT = "#f4f3ef";
const LIGHT_SHADE = "#d5d0c4";
/** Where another shape covers the light. */
const LIGHT_DEEP = "#bdb6a6";
const RED = "#d4442e";
const RED_SHADE = "#a93020";

/** The size of each drawing. They share one scale, and all of them stand at y 0. */
const SIZES: Record<LabForm["id"], { width: number; height: number }> = {
  figure: { width: 330, height: 358 },
  plate: { width: 250, height: 264 },
  stand: { width: 230, height: 286 },
  custom: { width: 330, height: 224 },
};

/**
 * The pieces of Maneki on one counter: the face of the cat, the plate, the stand and a custom
 * one. The cat leads: it is the largest, and on a phone it has a row of its own.
 */
export function ManekiForms({ items, url }: { items: LabForm[]; url: string }) {
  const art: Record<LabForm["id"], ReactNode> = {
    figure: <Figure url={url} />,
    plate: <Plate url={url} />,
    stand: <Stand url={url} />,
    custom: <Dog url={url} />,
  };
  return (
    <ul className="maneki-forms">
      {items.map(({ id, title, text }) => {
        const { width, height } = SIZES[id];
        return (
          <li key={id} data-form={id}>
            <div className="lab-fade maneki-form-art">
              <svg viewBox={`${-width / 2} ${-height} ${width} ${height}`} style={{ width: `calc(${width} * var(--u))` }} aria-hidden="true">
                {art[id]}
              </svg>
            </div>
            <h3 className="lab-fade mt-7 font-headline text-[20px] leading-7 font-semibold">{title}</h3>
            <p className="lab-fade mt-1 max-w-[34ch] text-site-body text-pretty text-muted-foreground">{text}</p>
          </li>
        );
      })}
    </ul>
  );
}

const EAR = "M-76 -307Q-80 -385 -64 -401Q-26 -387 -4 -369Z";

/** The face of the logo in volume with its paw up, on its base. It has no body. */
function Figure({ url }: { url: string }) {
  return (
    // the paw comes out at the right: this puts the whole drawing in the middle
    <g transform="translate(-36)">
      <defs>
        <clipPath id="maneki-figure-face">
          <circle cy="-285" r="90" />
          <path d={EAR} transform="scale(-1 1)" />
        </clipPath>
      </defs>
      <g transform="translate(0 187) scale(1.32)">
        <g stroke={LIGHT} strokeWidth="10" strokeLinejoin="round" fill={LIGHT}>
          <path d={EAR} />
          <path d={EAR} transform="scale(-1 1)" />
        </g>
        <path d="M66 -406Q85 -386 81 -300H60Q70 -372 66 -406Z" fill={LIGHT_SHADE} />
        <circle cy="-285" r="90" fill={LIGHT} />
        <path d="M19.9 -372.8A90 90 0 1 1 -32.9 -201.2A90 90 0 0 0 19.9 -372.8Z" fill={LIGHT_SHADE} />
        {/* the shadow of the paw on the face */}
        <g clipPath="url(#maneki-figure-face)">
          <g transform="translate(93 -304) rotate(20)">
            <rect className="maneki-paw" x="-27" y="-57" width="54" height="114" rx="27" fill={LIGHT_DEEP} />
          </g>
        </g>
        <g fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round">
          <path d="M-52 -293Q-33 -272 -14 -293" />
          <path d="M14 -293Q33 -272 52 -293" />
        </g>
        <g transform="translate(103 -312) rotate(20)">
          <g className="maneki-paw">
            <rect x="-27" y="-57" width="54" height="114" rx="27" fill={LIGHT} />
            <path d="M0 -57A27 27 0 0 1 27 -30V30A27 27 0 0 1 0 57Q17 52 17 30V-30Q17 -52 0 -57Z" fill={LIGHT_SHADE} />
            <path d="M-13 -41V-29M-2 -44V-30M9 -41V-29" stroke={LIGHT_DEEP} strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <Base width={250} height={78} color={RED} shade={RED_SHADE} name={["Café", "Jabuticaba"]} url={url} />
    </g>
  );
}

/** A plate on the glass of the counter. */
function Plate({ url }: { url: string }) {
  return (
    <>
      <defs>
        <clipPath id="maneki-plate-glass">
          <rect x="-118" y="-262" width="236" height="256" rx="10" />
        </clipPath>
      </defs>
      <g clipPath="url(#maneki-plate-glass)">
        <rect x="-118" y="-262" width="236" height="256" fill="#89d4f0" fillOpacity="0.13" />
        <path d="M-118 -120L24 -262H76L-118 -68ZM-118 -46L98 -262H114L-118 -30Z" fill="#fff" fillOpacity="0.07" />
      </g>
      <rect x="-117" y="-261" width="234" height="254" rx="9" fill="none" stroke="#89d4f0" strokeOpacity="0.4" strokeWidth="2" />
      {/* the two feet that hold the glass */}
      <path d="M-88 -16H-48V0H-88ZM48 -16H88V0H48Z" fill="#7f8796" />
      <path d="M-88 -5H-48V0H-88ZM48 -5H88V0H48Z" fill="#565d6b" />
      <rect x="-91" y="-228" width="182" height="184" rx="20" fill="#431a39" />
      <rect x="-91" y="-228" width="182" height="176" rx="20" fill="#6b2d5c" />
      <text x="0" y="-187" textAnchor="middle" fill="#fff" className="maneki-form-name" style={{ fontSize: 18 }}>Café Jabuticaba</text>
      <Tap x={-40} y={-116} r={34} />
      <Code x={6} y={-150} size={68} url={url} />
    </>
  );
}

/** The stand of the demo, in small. */
function Stand({ url }: { url: string }) {
  return (
    <>
      <path d="M-92 -26H92L104 0H-104Z" fill={RED_SHADE} />
      <path d="M-92 -26V-262Q-92 -284 -70 -284H70Q92 -284 92 -262V-26Z" fill={RED} />
      <text x="0" y="-251" textAnchor="middle" fill="#fff" className="maneki-form-name" style={{ fontSize: 18 }}>Café Jabuticaba</text>
      <Tap x={0} y={-194} r={39} />
      <Code x={-48} y={-142} size={96} url={url} />
    </>
  );
}

const FUR = "#d99a52";
const FUR_SHADE = "#b3763a";
const FUR_DARK = "#7c4a26";
const DOG_BODY = "M-60 -58C-62 -150 -10 -190 56 -186C118 -182 146 -138 140 -58Z";
const DOG_HEAD = "M-144 -98C-150 -146 -112 -170 -72 -168C-30 -166 -8 -138 -14 -104C-18 -80 -50 -76 -90 -76C-122 -76 -142 -80 -144 -98Z";

/** A custom piece: a dog asleep on its base. */
function Dog({ url }: { url: string }) {
  return (
    <>
      <defs>
        <clipPath id="maneki-dog-body">
          <path d={DOG_BODY} />
        </clipPath>
      </defs>
      {/* the tail, around the body */}
      <path d="M134 -92C164 -96 160 -138 138 -136" fill="none" stroke={FUR_SHADE} strokeWidth="19" strokeLinecap="round" />
      <path d={DOG_BODY} fill={FUR_SHADE} />
      <path d={DOG_BODY} fill={FUR} clipPath="url(#maneki-dog-body)" transform="translate(-14 -5)" />
      <path d="M64 -72C52 -122 98 -140 120 -108" fill="none" stroke={FUR_SHADE} strokeWidth="7" strokeLinecap="round" />
      <rect x="31" y="-99" width="90" height="40" rx="17" fill={FUR_SHADE} />
      <rect x="38" y="-94" width="84" height="29" rx="14.5" fill={FUR} />
      {/* the head rests on the front paws */}
      <rect x="-154" y="-88" width="112" height="28" rx="14" fill={FUR_SHADE} />
      <rect x="-154" y="-91" width="112" height="25" rx="12.5" fill={FUR} />
      <path d={DOG_HEAD} fill={FUR_SHADE} transform="translate(5 7)" />
      <path d={DOG_HEAD} fill={FUR} />
      <path d="M-144 -98C-146 -116 -128 -124 -108 -120C-84 -116 -80 -96 -88 -76C-122 -76 -142 -80 -144 -98Z" fill="#f2dcb8" />
      <ellipse cx="-136" cy="-113" rx="12" ry="9" fill={INK} />
      <path d="M-107 -133Q-95 -120 -82 -133" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M-58 -164C-22 -172 4 -142 -2 -104C-5 -86 -26 -84 -34 -102C-40 -120 -40 -138 -58 -164Z" fill={FUR_DARK} />
      <circle cx="46" cy="-134" r="31" fill={LIGHT} />
      <Waves x={46} y={-134} scale={0.86} />
      <Base width={316} height={66} color="#1f6b45" shade="#144a2f" name={["Caju Petshop"]} url={url} />
    </>
  );
}

/** The base of a figure, with the name of the business and the code. */
function Base({ width, height, color, shade, name, url }: { width: number; height: number; color: string; shade: string; name: string[]; url: string }) {
  const size = height - 22;
  return (
    <>
      <rect x={-width / 2} y={-height} width={width} height={height} rx="14" fill={shade} />
      <rect x={-width / 2} y={-height} width={width} height={height - 8} rx="14" fill={color} />
      <text fill="#fff" className="maneki-form-name">
        {name.map((line, i) => (
          <tspan key={line} x={-width / 2 + 20} y={-height / 2 + 2 + (i - (name.length - 1) / 2) * 23}>{line}</tspan>
        ))}
      </text>
      <Code x={width / 2 - size - 8} y={-height + 7} size={size} url={url} />
    </>
  );
}

/** The mark that says where to tap: the cat of the logo. */
function Tap({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={INK} />
      <image href="/labs/maneki.svg" x={x - r * 0.64} y={y - r * 0.64} width={r * 1.28} height={r * 1.28} />
    </>
  );
}

/** The mark of the NFC signal. */
function Waves({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      d="M-14 -7Q-9 0 -14 7M-3 -14Q7 0 -3 14M9 -21Q23 0 9 21"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke={INK}
      strokeWidth="6.5"
      strokeLinecap="round"
    />
  );
}

function Code({ x, y, size, url }: { x: number; y: number; size: number; url: string }) {
  const edge = size * 0.09;
  return (
    <g color={INK}>
      <rect x={x} y={y} width={size} height={size} rx={size * 0.1} fill="#fff" />
      <QrCode value={url} x={x + edge} y={y + edge} width={size - 2 * edge} height={size - 2 * edge} />
    </g>
  );
}
