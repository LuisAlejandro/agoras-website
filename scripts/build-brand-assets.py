#!/usr/bin/env python3
"""Copy Agoras brand files and derive the logo PNG, favicon, touch icon, and OG card.

Source of truth is ``docs/_static/`` in the Agoras repository (a sibling
checkout, or ``AGORAS_REPO``). Outputs are written to ``public/assets/agoras/``
and are meant to be committed, so the site build does not need that checkout.

Raster sizes go through sharp (already a devDependency). Sharp keeps SVG
text crisp; if its SVG loader is missing, macOS Quick Look renders a PNG and
sharp resizes that. The ``.ico`` is wrapped by hand, the same way
``mash-website/scripts/build-brand-assets.py`` does it. No Pillow.
"""

from __future__ import annotations

import json
import os
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "agoras"
SOURCE_FILES = (
    "logo.svg",
    "banner.svg",
    "social-card.svg",
    "title.svg",
)
ICO_SIZES = (16, 32, 48)
APPLE_SIZE = 180
OG_SIZE = (1200, 630)
PAPER = "#fdfcfa"

NODE_SCRIPT = r"""
const fs = require("fs");
const sharp = require(process.env.SHARP_PATH);

async function main() {
  const jobs = JSON.parse(fs.readFileSync(0, "utf8"));
  for (const job of jobs) {
    const background = job.background || "#ffffff";
    let image = sharp(job.input, {
      density: job.density || 300,
      unlimited: true,
      limitInputPixels: false,
    });
    image = image.resize(job.width, job.height, {
      fit: job.fit || "cover",
      position: "centre",
      background,
    });
    if (job.flatten !== false) {
      image = image.flatten({ background });
    }
    await image.png({ compressionLevel: 9 }).toFile(job.output);
  }
}

main().catch((error) => {
  console.error(error && error.message ? error.message : error);
  process.exit(1);
});
"""


def find_static() -> Path:
    candidates: list[Path] = []
    override = os.environ.get("AGORAS_REPO")
    if override:
        candidates.append(Path(override) / "docs" / "_static")
    for parent in (ROOT, *ROOT.parents):
        candidates.append(parent / "agoras" / "docs" / "_static")

    seen: set[Path] = set()
    for candidate in candidates:
        if candidate in seen:
            continue
        seen.add(candidate)
        if (candidate / "logo.svg").is_file():
            return candidate

    raise SystemExit(
        "Could not find agoras/docs/_static (logo.svg). Set AGORAS_REPO to the Agoras checkout."
    )


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{path.name} is not a PNG")
    return struct.unpack(">II", data[16:24])


def assert_png(path: Path, width: int, height: int) -> None:
    actual = png_size(path)
    if actual != (width, height):
        raise SystemExit(
            f"{path.name} is {actual[0]}x{actual[1]}, expected {width}x{height}"
        )


def write_ico(target: Path, pngs: list[bytes], sizes: tuple[int, ...]) -> None:
    header = struct.pack("<HHH", 0, 1, len(pngs))
    offset = 6 + 16 * len(pngs)
    entries = b""
    for png, size in zip(pngs, sizes, strict=True):
        entries += struct.pack(
            "<BBBBHHII",
            size if size < 256 else 0,
            size if size < 256 else 0,
            0,
            0,
            1,
            32,
            len(png),
            offset,
        )
        offset += len(png)
    target.write_bytes(header + entries + b"".join(pngs))


def run_sharp(jobs: list[dict[str, object]]) -> None:
    sharp_path = ROOT / "node_modules" / "sharp"
    if not sharp_path.is_dir():
        raise SystemExit("sharp is not installed. Run npm ci before this script.")

    with tempfile.NamedTemporaryFile("w", suffix=".cjs", delete=False) as handle:
        handle.write(NODE_SCRIPT)
        script = Path(handle.name)

    env = os.environ.copy()
    env["SHARP_PATH"] = str(sharp_path)
    try:
        completed = subprocess.run(
            ["node", str(script)],
            input=json.dumps(jobs),
            text=True,
            cwd=ROOT,
            env=env,
            capture_output=True,
            check=False,
        )
    finally:
        script.unlink(missing_ok=True)

    if completed.returncode != 0:
        message = (completed.stderr or completed.stdout or "sharp failed").strip()
        raise RuntimeError(message)


def quicklook_png(source: Path, longest: int) -> Path:
    if shutil.which("qlmanage") is None:
        raise SystemExit("sharp could not render SVG, and qlmanage is not available")
    tmp = Path(tempfile.mkdtemp(prefix="agoras-brand-"))
    subprocess.run(
        ["qlmanage", "-t", "-s", str(longest), "-o", str(tmp), str(source)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    pngs = sorted(tmp.glob("*.png"))
    if len(pngs) != 1:
        raise SystemExit(f"qlmanage did not render {source.name}")
    return pngs[0]


def logo_png_job(source: Path, density: int) -> dict[str, object]:
    return {
        "input": str(source),
        "output": str(OUT_DIR / "logo.png"),
        "width": 1024,
        "height": 1024,
        "density": density,
        "fit": "cover",
        "background": PAPER,
        "flatten": False,
    }


def square_jobs(source: Path, outputs: list[tuple[Path, int]], density: int) -> list[dict[str, object]]:
    return [
        {
            "input": str(source),
            "output": str(target),
            "width": size,
            "height": size,
            "density": density,
            "fit": "cover",
            "background": PAPER,
            "flatten": True,
        }
        for target, size in outputs
    ]


def og_job(source: Path, density: int) -> dict[str, object]:
    width, height = OG_SIZE
    return {
        "input": str(source),
        "output": str(OUT_DIR / "og-card.png"),
        "width": width,
        "height": height,
        "density": density,
        "fit": "cover",
        "background": PAPER,
        "flatten": True,
    }


def render(static: Path) -> None:
    logo = static / "logo.svg"
    card = static / "social-card.svg"
    part_dir = OUT_DIR / ".ico-parts"
    part_dir.mkdir(parents=True, exist_ok=True)
    icon_outputs = [(part_dir / f"{size}.png", size) for size in ICO_SIZES]
    icon_outputs.append((OUT_DIR / "apple-touch-icon.png", APPLE_SIZE))

    try:
        try:
            run_sharp(
                [
                    logo_png_job(logo, 432),
                    *square_jobs(logo, icon_outputs, 432),
                    og_job(card, 216),
                ]
            )
        except RuntimeError as error:
            print(f"sharp SVG render failed ({error}); trying Quick Look", file=sys.stderr)
            logo_png = quicklook_png(logo, 1024)
            card_png = quicklook_png(card, 2400)
            try:
                run_sharp(
                    [
                        logo_png_job(logo_png, 72),
                        *square_jobs(logo_png, icon_outputs, 72),
                        og_job(card_png, 72),
                    ]
                )
            finally:
                shutil.rmtree(logo_png.parent, ignore_errors=True)
                if card_png.parent != logo_png.parent:
                    shutil.rmtree(card_png.parent, ignore_errors=True)

        pngs = [(part_dir / f"{size}.png").read_bytes() for size in ICO_SIZES]
        write_ico(OUT_DIR / "favicon.ico", pngs, ICO_SIZES)
        assert_png(OUT_DIR / "logo.png", 1024, 1024)
        assert_png(OUT_DIR / "apple-touch-icon.png", APPLE_SIZE, APPLE_SIZE)
        assert_png(OUT_DIR / "og-card.png", *OG_SIZE)
        for size in ICO_SIZES:
            assert_png(part_dir / f"{size}.png", size, size)
    finally:
        shutil.rmtree(part_dir, ignore_errors=True)


def main() -> int:
    static = find_static()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for name in SOURCE_FILES:
        source = static / name
        if not source.is_file():
            print(f"missing source artwork: {source}", file=sys.stderr)
            return 1
        shutil.copyfile(source, OUT_DIR / name)
        print(f"copied public/assets/agoras/{name}")

    shutil.copyfile(static / "logo.svg", OUT_DIR / "icon.svg")
    print("copied public/assets/agoras/icon.svg")

    render(static)
    print(
        "wrote public/assets/agoras/favicon.ico "
        f"({', '.join(f'{size}x{size}' for size in ICO_SIZES)})"
    )
    print("wrote public/assets/agoras/logo.png (1024x1024)")
    print(f"wrote public/assets/agoras/apple-touch-icon.png ({APPLE_SIZE}x{APPLE_SIZE})")
    print(f"wrote public/assets/agoras/og-card.png ({OG_SIZE[0]}x{OG_SIZE[1]})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
