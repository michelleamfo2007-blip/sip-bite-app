import logo from "../../images/logo.jpg";
import sausageImg from "../../images/menu/sausage-kebab.jpg";
import chicken3Img from "../../images/menu/chicken-3.jpg";
import friesImg from "../../images/menu/fries.jpg";
import samosaImg from "../../images/menu/samosa-3.jpg";
import springRollImg from "../../images/menu/springroll-3.jpg";
import fries3ChickenDrinkImg from "../../images/menu/fries-3-chicken-drink.jpg";
import { FoldLabel } from "./FoldLabel";

const paper = "#F3EDE4";
const ink = "#1C140F";

/** Print size: 31.5 in × 81 in standing roll-up */
const bannerW = "31.5in";
const bannerH = "81in";

const plates = [
  { name: "Sausage kebab", src: sausageImg, back: "#E08A12", photo: "58% 42% 48% 52% / 46% 58% 42% 54%" },
  { name: "Chicken", src: chicken3Img, back: "#F6A31A", photo: "46% 54% 62% 38% / 58% 40% 52% 48%" },
  { name: "Fries", src: friesImg, back: "#C45A4A", photo: "62% 38% 44% 56% / 40% 60% 48% 52%" },
  { name: "Samosas", src: samosaImg, back: "#9E1B14", photo: "40% 60% 52% 48% / 62% 38% 56% 44%" },
  { name: "Spring rolls", src: springRollImg, back: "#F4D36A", photo: "54% 46% 38% 62% / 44% 56% 60% 40%" },
  { name: "Fries, chicken & drink", src: fries3ChickenDrinkImg, back: "#9E1B14", photo: "48% 52% 60% 40% / 56% 44% 38% 62%" },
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
        <header className="flex flex-col items-center px-[2.6in] pb-[0.65in] pt-[2.6in]">
          <img src={logo} alt="Sip & Bite" className="h-[15.5in] w-[15.5in] rounded-full object-cover" />
          <p className="mt-[2.1in] text-center font-display text-[2.45in] italic leading-none">Hot off the grill</p>
        </header>

        <div className="mt-[5.8in] grid grid-cols-3 gap-x-[0.35in] gap-y-[1.2in] px-[0.45in]">
          {plates.map((plate) => (
            <figure key={plate.name} className="relative">
              <div className="relative mx-auto h-[9.1in] w-full">
                <span
                  className="absolute inset-x-[0.35in] bottom-0 top-[0.5in]"
                  style={{ background: plate.back, borderRadius: plate.photo, transform: "rotate(8deg)" }}
                />
                <img
                  src={plate.src}
                  alt=""
                  className="absolute inset-[0.35in] h-[calc(100%-0.7in)] w-[calc(100%-0.7in)] object-cover object-center"
                  style={{ borderRadius: plate.photo }}
                />
              </div>
              <FoldLabel banner name={plate.name} className="text-[0.42in] font-medium uppercase leading-tight tracking-[0.03em]" />
            </figure>
          ))}
        </div>

        <section className="flex flex-1 flex-col items-center justify-center px-[2.6in] text-center">
          <p className="font-display text-[2.45in] leading-none">053 785 8896</p>
          <p className="mt-[1in] font-display text-[2.45in] leading-none">025 633 1397</p>
          <p className="mt-[1.5in] text-[0.38in] uppercase tracking-[0.36em]">Send a rider, or pick it up</p>
        </section>
      </article>
    </div>
  );
}