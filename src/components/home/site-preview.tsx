import type { ReactNode } from "react";
import css from "./site-preview.module.css";

export const trades = [
  { id: "auto", label: "Service auto" },
  { id: "salon", label: "Salon" },
  { id: "dentist", label: "Cabinet dentar" },
  { id: "shop", label: "Magazin" },
] as const;

export type TradeId = (typeof trades)[number]["id"];

const slots = ["09:00", "11:30", "14:00"];
const looks = ["Tuns", "Vopsit", "Coafat"];
const treatments = ["Consultație", "Detartraj", "Tratament carii", "Albire"];
const products = ["Cafea", "Detergent", "Șampon", "Biscuiți"];
const weekdays = ["L", "M", "M", "J", "V"];

function Car() {
  return (
    <svg viewBox="0 0 220 84" className={css.car} aria-hidden="true">
      <path
        d="M8 60V46c0-5 4-9 9-10l33-5 24-20c4-3 8-5 13-5h48c6 0 11 2 15 6l22 20 28 5c7 1 12 7 12 14v9Z"
        className={css.fillAccent}
      />
      <path d="M66 31 83 16c2-2 5-3 8-3h15v18Zm48-18h19c4 0 7 1 10 4l15 14h-44Z" fill="#dce6ef" />
      <circle cx="54" cy="62" r="18" fill="#0f1822" />
      <circle cx="166" cy="62" r="18" fill="#0f1822" />
      <circle cx="54" cy="62" r="8" fill="#dce6ef" />
      <circle cx="166" cy="62" r="8" fill="#dce6ef" />
    </svg>
  );
}

function Tooth() {
  return (
    <svg viewBox="0 0 60 66" className={css.tooth} aria-hidden="true">
      <path
        d="M30 10C22 3 5 4 5 21c0 13 6 17 8 29 1 7 3 12 7 12 6 0 4-19 10-19s4 19 10 19c4 0 6-5 7-12 2-12 8-16 8-29C55 4 38 3 30 10Z"
        fill="#fff"
      />
    </svg>
  );
}

function Product({ index }: { index: number }) {
  const shapes = [
    "M16 10h28l5 44H11Z",
    "M22 8h14v8h8v38H16V22h6Z",
    "M24 6h12v10H24ZM18 16h24v38H18Z",
    "M8 20h44v28H8Z",
  ];
  return (
    <svg viewBox="0 0 60 60" className={css.product} aria-hidden="true">
      <path d={shapes[index]} className={css.fillAccent} />
      <path d="M22 30h16v10H22Z" fill="#fff" />
    </svg>
  );
}

function Auto() {
  return (
    <div className={css.auto}>
      <p className={css.title}>Mașina ta, gata când ai nevoie de ea</p>
      <Car />
      <div className={css.booking}>
        <p>Alege ora pentru revizie</p>
        <div className={css.slots}>
          {slots.map((slot) => (
            <span key={slot}>{slot}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Salon() {
  return (
    <div className={css.salon}>
      <p className={css.title}>O oră doar pentru tine</p>
      <span className={css.action}>Rezervă un loc</span>
      <div className={css.arches}>
        {looks.map((look) => (
          <span key={look}>{look}</span>
        ))}
      </div>
    </div>
  );
}

function Dentist() {
  return (
    <div className={css.dentist}>
      <div className={css.dentistIntro}>
        <Tooth />
        <p className={css.title}>Fără emoții la dentist</p>
        <span className={css.action}>Programează-te</span>
      </div>
      <ul className={css.treatments}>
        {treatments.map((treatment) => (
          <li key={treatment}>{treatment}</li>
        ))}
      </ul>
      <div className={css.week}>
        {weekdays.map((day, index) => (
          <span key={index} data-free={index === 1 || index === 3 || undefined}>
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}

function Shop() {
  return (
    <div className={css.shop}>
      <div className={css.search}>Caută un produs</div>
      <p className={css.title}>Comanzi acum, ridici azi</p>
      <ul className={css.products}>
        {products.map((product, index) => (
          <li key={product}>
            <Product index={index} />
            {product}
            <span>În stoc</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const layouts: Record<TradeId, { menu: string[]; page: ReactNode }> = {
  auto: { menu: ["Revizii", "Frâne", "Contact"], page: <Auto /> },
  salon: { menu: ["Servicii", "Echipă", "Contact"], page: <Salon /> },
  dentist: { menu: ["Tratamente", "Medici", "Contact"], page: <Dentist /> },
  shop: { menu: ["Produse", "Oferte", "Coș"], page: <Shop /> },
};

function addressFor(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  return `${slug || "firma-ta"}.ro`;
}

function Screen({ trade, name }: { trade: TradeId; name: string }) {
  const { menu, page } = layouts[trade];
  return (
    <div className={css.screen}>
      <div className={css.site} data-trade={trade}>
        <div className={css.head}>
          <span className={css.name}>{name}</span>
          <span className={css.menu}>
            {menu.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </span>
        </div>
        {page}
      </div>
    </div>
  );
}

export function SitePreview({ trade, name }: { trade: TradeId; name: string }) {
  const label = trades.find((item) => item.id === trade)?.label;
  return (
    <div
      role="img"
      aria-label={`Exemplu de site pentru „${name}”, ${label}, pe calculator și pe telefon`}
      className={css.stage}
    >
      <div className={css.browser}>
        <div className={css.bar}>
          <span className={css.address}>{addressFor(name)}</span>
          <span className={css.tag}>Exemplu</span>
        </div>
        <Screen key={trade} trade={trade} name={name} />
      </div>
      <div className={css.phone}>
        <Screen key={trade} trade={trade} name={name} />
      </div>
    </div>
  );
}
