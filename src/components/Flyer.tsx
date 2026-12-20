import type { ReactNode } from "react";
import { useEffect } from "react";
import { menuData } from "@/data/menu";
import rolandQr from "../../images/momo-roland-qr.png";
import michelleQr from "../../images/momo-michelle-qr.png";
import { FoldLabel } from "./FoldLabel";

const paper = "#F3EDE4";
const ink = "#1C140F";
const orange = "#F6A31A";
const red = "#9E1B14";

const a5Landscape = { width: "210mm", height: "148mm" };
const a3Portrait = { width: "297mm", height: "420mm" };

function printPrice(item: { id: string; price: number }) {
  return item.id === "r3" ? 20 : item.price;
}

const combos = menuData.packages;
const plates = [...menuData.kebab, ...menuData.fries, ...menuData.chicken, ...menuData.snacks];
const drinks = menuData.drinks;

function Sheet({
  kicker,
  children,
  size = "a5",
  dense = false,
}: {
  kicker: string;
  children: ReactNode;
  size?: "a5" | "a3";
  dense?: boolean;
}) {
  const page = size === "a5" ? a5Landscape : a3Portrait;
  const a5 = size === "a5";
  return (
    <article
      className="mx-auto flex max-w-full flex-col overflow-hidden break-after-page print:max-w-none"
      style={{ background: paper, color: ink, width: page.width, height: page.height }}
    >
      <header
        className={
          a5
            ? dense
              ? "shrink-0 px-3 py-1"
              : "shrink-0 px-4 py-2"
            : "shrink-0 px-8 py-5"
        }
        style={{ background: orange, color: red }}
      >
        <p className={a5 ? (dense ? "text-[7px] uppercase tracking-[0.24em]" : "text-[8px] uppercase tracking-[0.28em]") : "text-xs uppercase tracking-[0.32em]"}>Ghud Park · Accra Mall</p>
        <h1 className={a5 ? (dense ? "mt-px font-display text-2xl font-medium leading-none" : "mt-0.5 font-display text-3xl font-medium leading-none") : "mt-1 font-display text-6xl font-medium leading-none"}>Sip &amp; Bite</h1>
        <p className={a5 ? (dense ? "mt-0.5 text-[7px] leading-tight" : "mt-1 text-[10px] leading-snug") : "mt-2 text-base"} style={{ color: ink }}>{kicker}</p>
      </header>
      <div className={a5 ? (dense ? "min-h-0 flex-1 overflow-hidden px-2 py-0.5" : "min-h-0 flex-1 overflow-hidden px-3 py-2") : "min-h-0 flex-1 px-6 py-4"}>{children}</div>
      <footer className={a5 ? (dense ? "shrink-0 px-3 py-1" : "shrink-0 px-4 py-2") : "shrink-0 px-8 py-5"} style={{ background: ink, color: paper }}>
        <p className={a5 ? (dense ? "font-display text-sm leading-tight" : "font-display text-lg leading-tight") : "font-display text-4xl leading-tight"}>053 785 8896 · 025 633 1397</p>
        <p className={a5 ? (dense ? "mt-px text-[7px]" : "mt-0.5 text-[8px]") : "mt-2 text-sm"} style={{ color: orange }}>Daily, 10am – 11pm · sipandbite.site</p>
      </footer>
    </article>
  );
}

function MomoPerson({
  name,
  number,
  qr,
  compact,
}: {
  name: string;
  number: string;
  qr: string;
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center text-center ${compact ? "px-3" : "px-8"}`}>
      <h2 className={compact ? "font-display text-2xl font-medium leading-none" : "font-display text-5xl font-medium leading-none"}>{name}</h2>
      <p className={compact ? "mt-1 font-display text-4xl font-medium leading-none" : "mt-3 font-display text-7xl font-medium leading-none"}>{number}</p>
      <img src={qr} alt={`Scan to open ${name}, ${number}`} className={compact ? "mt-2 h-[46mm] w-[46mm]" : "mt-4 h-[62mm] w-[62mm]"} />
    </div>
  );
}

function MomoSheet() {
  return (
    <article className="mx-auto flex h-[148mm] w-[210mm] max-w-full flex-col overflow-hidden print:max-w-none" style={{ background: paper, color: ink }}>
      <header className="shrink-0 px-3 py-2 text-center" style={{ background: orange, color: red }}>
        <p className="text-[7px] uppercase tracking-[0.24em]">Ghud Park · Accra Mall</p>
        <h1 className="mt-0.5 font-display text-3xl font-medium leading-none">Sip &amp; Bite</h1>
        <p className="mt-0.5 font-display text-base font-medium uppercase tracking-[0.08em]" style={{ color: ink }}>Mobile money</p>
      </header>
      <section className="grid min-h-0 flex-1 grid-cols-2 content-center items-center">
        <MomoPerson compact name="Roland Agyemang Appiah" number="055 764 7110" qr={rolandQr} />
        <MomoPerson compact name="Michelle Amfo" number="054 978 9315" qr={michelleQr} />
      </section>
      <footer className="shrink-0 px-3 py-1.5 text-center" style={{ background: ink, color: paper }}>
        <p className="text-[9px] leading-snug">Scan, then send the total in MoMo.</p>
      </footer>
    </article>
  );
}

function Price({ item, small }: { item: { id: string; price: number }; small?: boolean }) {
  return <p className={small ? "text-[11px] font-bold" : "text-lg font-bold"} style={{ color: red }}>GH₵{printPrice(item)}</p>;
}

function A5Fill({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-evenly">
      <p className="text-[7px] uppercase tracking-[0.2em]" style={{ color: red }}>
        {label}
      </p>
      {children}
    </div>
  );
}

function ComboGrid({ items, small, fill }: { items: typeof combos; small?: boolean; fill?: boolean }) {
  const imgClass = fill ? "h-[42mm]" : small ? "h-[30mm]" : "h-[78mm]";
  return (
    <div className={`grid grid-cols-3 ${fill ? "gap-x-1.5 gap-y-2" : small ? "gap-1.5" : "gap-4"}`}>
      {items.map((item) => (
        <figure key={item.id}>
          <img src={item.image} alt={item.name} className={`${imgClass} w-full object-cover`} />
          <figcaption className={fill ? "pt-0.5" : small ? "pt-1" : "px-1 pt-2"}>
            <FoldLabel
              name={item.name}
              tight={fill}
              compact={!fill && small}
              className={
                fill
                  ? "text-[6.5px] font-medium uppercase leading-tight tracking-[0.02em]"
                  : small
                    ? "text-[7px] font-medium uppercase leading-tight tracking-[0.02em]"
                    : "text-sm font-medium uppercase leading-tight tracking-[0.03em]"
              }
            />
            {fill ? (
              <p className="text-[10px] font-bold leading-none" style={{ color: red }}>
                GH₵{printPrice(item)}
              </p>
            ) : (
              <Price small={small} item={item} />
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function Flyer() {
  const params = new URLSearchParams(window.location.search);
  const clean = params.has("image");
  const only = params.get("sheet");
  const legacyA3 = params.get("size") === "a3";

  const showCombos1 = !only || only === "combos" || only === "combos1";
  const showCombos2 = !only || only === "combos" || only === "combos2";
  const showPlates = !only || only === "singles" || only === "plates";
  const showDrinks = !only || only === "singles" || only === "drinks";
  const showSingles = showPlates || showDrinks;
  const showMomo = only === "momo";

  const menuSize = legacyA3 ? "a3" : "a5";
  const pageRule = legacyA3 ? "A3 portrait" : "A5 landscape";

  useEffect(() => {
    if (!clean || legacyA3) return;
    const html = document.documentElement;
    const body = document.body;
    const root = document.getElementById("root");
    const prevHtml = html.style.cssText;
    const prevBody = body.style.cssText;
    const prevRoot = root?.style.cssText ?? "";
    html.style.margin = "0";
    html.style.padding = "0";
    html.style.background = paper;
    body.style.margin = "0";
    body.style.padding = "0";
    body.style.background = paper;
    if (root) {
      root.style.margin = "0";
      root.style.padding = "0";
      root.style.background = paper;
      root.style.width = a5Landscape.width;
    }
    return () => {
      html.style.cssText = prevHtml;
      body.style.cssText = prevBody;
      if (root) root.style.cssText = prevRoot;
    };
  }, [clean, legacyA3]);

  return (
    <div
      className={clean ? "m-0 p-0" : "space-y-8 px-4 py-8 print:space-y-0 print:p-0"}
      style={{ background: clean ? paper : "#E7E1D6", margin: 0, padding: clean ? 0 : undefined, width: clean && !legacyA3 ? a5Landscape.width : undefined }}
    >
      <style>{`
        @page { size: ${pageRule}; margin: 0; }
        @media print { html, body { margin: 0 !important; background: ${paper} !important; } }
      `}</style>
      {!clean && (
        <p className="mx-auto w-[210mm] max-w-full text-center text-xs print:hidden" style={{ color: ink }}>
          {showMomo
            ? "A5 landscape for mobile money. Print at 100%, no margins."
            : legacyA3
            ? "A3 portrait menus. Print at 100%, no margins."
            : "A5 landscape: combos 1, combos 2, plates, drinks — four sheets, print each at 100%."}
        </p>
      )}
      {legacyA3 && (!only || only === "combos") && (
        <Sheet size="a3" kicker="The combos. Collected at Ghud Park.">
          <p className="text-xs uppercase tracking-[0.28em]" style={{ color: red }}>Combos</p>
          <div className="mt-3 grid grid-cols-2 gap-4">
            {combos.map((item) => (
              <figure key={item.id}>
                <img src={item.image} alt={item.name} className="h-[78mm] w-full object-cover" />
                <figcaption className="px-1 pt-2">
                  <FoldLabel name={item.name} compact className="text-sm font-medium uppercase leading-tight tracking-[0.03em]" />
                  <Price item={item} />
                </figcaption>
              </figure>
            ))}
          </div>
        </Sheet>
      )}
      {!legacyA3 && showCombos1 && (
        <Sheet size="a5" dense kicker="Combos, part 1. Ghud Park.">
          <A5Fill label="Combos">
            <ComboGrid fill items={combos.slice(0, 3)} />
          </A5Fill>
        </Sheet>
      )}
      {!legacyA3 && showCombos2 && (
        <Sheet size="a5" dense kicker="Combos, part 2. Ghud Park.">
          <A5Fill label="Combos">
            <ComboGrid fill items={combos.slice(3, 6)} />
          </A5Fill>
        </Sheet>
      )}
      {showMomo && <MomoSheet />}
      {showSingles && legacyA3 && (
        <Sheet size="a3" kicker="Plates and drinks on their own. Collected at Ghud Park.">
          <p className="text-xs uppercase tracking-[0.28em]" style={{ color: red }}>On their own</p>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {plates.map((item) => (
              <figure key={item.id}>
                <img src={item.image} alt={item.name} className="h-[52mm] w-full object-cover" />
                <figcaption className="px-0.5 pt-2">
                  <FoldLabel name={item.name} compact className="text-xs font-medium uppercase leading-tight" />
                  <Price item={item} />
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-5 text-xs uppercase tracking-[0.28em]" style={{ color: red }}>Drinks</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {drinks.map((item) => (
              <figure key={item.id} className="text-center">
                <img src={item.image} alt={item.name} className="mx-auto h-[42mm] w-full object-contain" />
                <FoldLabel name={item.name} compact className="text-xs font-medium uppercase leading-tight" />
                <Price item={item} />
              </figure>
            ))}
          </div>
        </Sheet>
      )}
      {!legacyA3 && showPlates && (
        <Sheet size="a5" dense kicker="Plates on their own. Ghud Park.">
          <A5Fill label="Plates">
            <div className="grid grid-cols-3 gap-x-1.5 gap-y-2.5">
              {plates.map((item) => (
                <figure key={item.id}>
                  <img src={item.image} alt={item.name} className="h-[34mm] w-full object-cover" />
                  <figcaption className="pt-0.5">
                    <FoldLabel name={item.name} tight className="text-[6.5px] font-medium uppercase leading-tight" />
                    <p className="text-[10px] font-bold leading-none" style={{ color: red }}>
                      GH₵{printPrice(item)}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </A5Fill>
        </Sheet>
      )}
      {!legacyA3 && showDrinks && (
        <Sheet size="a5" dense kicker="Juice 200 ml GH₵10 · Sobolo 350 ml GH₵25. Ghud Park.">
          <A5Fill label="Drinks">
          <div className="grid grid-cols-4 gap-x-1.5 gap-y-2.5">
            {drinks.map((item) => (
              <figure key={item.id} className="flex min-w-0 flex-col">
                <div className="flex h-[30mm] items-end justify-center bg-white">
                  <img src={item.image} alt={item.name} className="max-h-[30mm] w-full object-contain object-bottom" />
                </div>
                <figcaption className="pt-0.5">
                  <FoldLabel name={item.name} tight className="text-[6.5px] font-medium uppercase leading-tight tracking-[0.02em]" />
                  <p className="text-[10px] font-bold leading-none" style={{ color: red }}>
                    GH₵{printPrice(item)}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
          </A5Fill>
        </Sheet>
      )}
    </div>
  );
}