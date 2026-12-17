import logo from "../../images/logo.jpg";
import sausageImg from "../../images/menu/sausage-kebab.jpg";
import chicken3Img from "../../images/menu/chicken-3.jpg";
import friesImg from "../../images/menu/fries.jpg";
import samosaImg from "../../images/menu/samosa-3.jpg";
import springRollImg from "../../images/menu/springroll-3.jpg";
import juiceTrioImg from "../../images/menu/drink-juice.jpg";
import { FoldLabel } from "./FoldLabel";

const paper = "#F3EDE4";
const ink = "#1C140F";

/** Print size: 31.5 in × 81 in standing roll-up */
const bannerW = "31.5in";
const bannerH = "81in";

const plates = [
  { name: "Sausage kebab", src: sausageImg, back: "#E08A12" },
  { name: "Chicken", src: chicken3Img, back: "#F6A31A" },
  { name: "Fries", src: friesImg, back: "#C45A4A" },
  { name: "Samosas", src: samosaImg, back: "#9E1B14" },
  { name: "Spring rolls", src: springRollImg, back: "#F4D36A" },
  { name: "Juice", src: juiceTrioImg, back: "#F6A31A", contain: true },
];

export default function Banner() {
  const clean = new URLSearchParams(window.location.search).has("image");
  return (
    <div className={clean ? "" : "bg-neutral-200 px-4 py-8"} style={clean ? { background: paper } : undefined}>
      <style>{`@page { size: ${bannerW} ${bannerH}; margin: 0; }`}</style>
      {!clean && (
        <p className="mx-auto mb-4 max-w-full text-center text-xs text-neutral-500" style={{ width: bannerW }}>
          Standing roll-up, 31.5 in wide × 81 in tall. Print at 100%.
        </p>
      )}
      <article
        className="mx-auto flex max-w-full flex-col overflow-hidden print:max-w-none"
        style={{ background: paper, color: ink, width: bannerW, height: bannerH }}
      >
        <header className="flex shrink-0 flex-col items-center px-[2.2in] pt-[2.4in]">
          <img src={logo} alt="Sip & Bite" className="h-[14in] w-[14in] rounded-full object-cover shadow-md" />
          <p className="mt-[1.35in] text-center font-display text-[2.2in] italic leading-none">Hot off the grill</p>
          <p className="mt-[0.55in] text-center text-[0.42in] font-medium uppercase tracking-[0.42em]">Achimota · Accra</p>
        </header>

        <div className="mt-[2.4in] grid shrink-0 grid-cols-3 gap-x-[0.4in] gap-y-[1.35in] px-[0.55in]">
          {plates.map((plate) => (
            <figure key={plate.name} className="relative">
              <div className="relative mx-auto aspect-square w-full max-w-[8.6in]">
                <span
                  className="absolute inset-[0.15in] rounded-full opacity-90"
                  style={{ background: plate.back, transform: "rotate(6deg)" }}
                />
                <img
                  src={plate.src}
                  alt=""
                  className={`absolute inset-[0.35in] h-[calc(100%-0.7in)] w-[calc(100%-0.7in)] rounded-full shadow-sm ${
                    plate.contain ? "bg-white object-contain p-[0.12in]" : "object-cover object-center"
                  }`}
                />
              </div>
              <FoldLabel banner name={plate.name} className="text-[0.4in] font-medium uppercase leading-tight tracking-[0.03em]" />
            </figure>
          ))}
        </div>

        <section className="mt-auto flex flex-col items-center px-[2.2in] pb-[3.2in] pt-[2in] text-center">
          <p className="font-display text-[2.35in] leading-none">053 785 8896</p>
          <p className="mt-[0.85in] font-display text-[2.35in] leading-none">025 633 1397</p>
          <p className="mt-[1.1in] text-[0.34in] uppercase tracking-[0.36em]">Send a rider, or pick it up</p>
        </section>
      </article>
    </div>
  );
}