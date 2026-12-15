"""Menu sobolo from reference — crop + single official logo sticker."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
REF = Path(
    r"C:\Users\miche\.cursor\projects\c-Users-miche-Downloads-sip-bite\assets\image-feb15fc9-2728-4661-b393-dfc8ec3b11cf.png"
)
LOGO = ROOT / "images" / "logo.jpg"
OUT = ROOT / "images" / "menu" / "sobolo.jpg"


def main() -> None:
    src = Image.open(REF).convert("RGBA")
    w, h = src.size
    src = src.crop((int(w * 0.12), int(h * 0.02), int(w * 0.98), int(h * 0.98)))
    w, h = src.size

    cx, cy = int(w * 0.52), int(h * 0.46)
    size = int(w * 0.36)
    pad = int(size * 0.12)
    x, y = cx - size // 2, cy - size // 2

    cover = Image.new("L", (w, h), 0)
    ImageDraw.Draw(cover).ellipse((x - pad, y - pad, x + size + pad, y + size + pad), fill=255)
    src = Image.composite(src.filter(ImageFilter.GaussianBlur(8)), src, cover)

    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.resize((size, size), Image.Resampling.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    src.paste(logo, (x, y), mask)

    src.convert("RGB").save(OUT, quality=92)
    print("wrote", OUT)


if __name__ == "__main__":
    main()