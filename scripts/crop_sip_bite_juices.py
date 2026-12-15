"""One full bottle per file from images/menu/drink-juice.jpg (Sip & Bite trio)."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images" / "menu" / "drink-juice.jpg"
OUT = ROOT / "images" / "menu" / "juices"
PEAKS = [316, 586, 858]
NAMES = ["sip-bite-pineapple.jpg", "sip-bite-orange.jpg", "sip-bite-berry.jpg"]


def bottle_bounds(im: Image.Image, peak: int) -> tuple[int, int]:
    def col(x: int) -> int:
        return sum(1 for y in range(150, 670, 2) if im.getpixel((x, y)) != (255, 255, 255))

    left = peak
    while left > 50 and col(left) > 35:
        left -= 1
    while left < peak and col(left) <= 35:
        left += 1
    right = peak
    while right < im.size[0] - 10 and col(right) > 35:
        right += 1
    while right > peak and col(right) <= 35:
        right -= 1
    return max(0, left - 8), min(im.size[0], right + 8)


def trim_vertical(im: Image.Image, pad: int = 5) -> Image.Image:
    px = im.load()
    w, h = im.size
    miny, maxy = h, 0
    for y in range(h):
        for x in range(w):
            if px[x, y] != (255, 255, 255):
                miny, maxy = min(miny, y), max(maxy, y)
    return im.crop((0, max(0, miny - pad), w, min(h, maxy + pad)))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    src = Image.open(SRC).convert("RGB")
    for peak, name in zip(PEAKS, NAMES):
        x0, x1 = bottle_bounds(src, peak)
        trim_vertical(src.crop((x0, 0, x1, src.size[1]))).save(OUT / name, quality=92)
        print("wrote", name)


if __name__ == "__main__":
    main()