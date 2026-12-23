"""Inspect decoded frames, alpha margins and temporal jumps. Does not edit any files."""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--partial", action="store_true", help="test just the frames rendered so far")
    args = p.parse_args()
    frames = sorted((Path(__file__).resolve().parent / "frames").glob("*.webp"))
    assert len(frames) == 90 or args.partial, f"Frame count {len(frames)}"
    prev = None
    bounds, shifts, brightness, changes = [], [], [], []
    for i, file in enumerate(frames):
        assert file.name == f"{i:02d}.webp", f"Gap before {file}"
        with Image.open(file) as image:
            assert image.mode == "RGBA" and image.size == (864, 864), file
            rgba = np.asarray(image)
        y, x = np.nonzero(rgba[..., 3])
        bounds.append(min(x.min(), y.min(), 863 - x.max(), 863 - y.max()))
        assert bounds[-1] >= 8, f"Edge too close in {file} ({bounds[-1]} px)"
        assert len(x) >= 0.2 * 864 * 864, f"Object area too small in {file}"
        shifts.append((x.mean(), y.mean()))
        # Avoid bias from colour in fully transparent pixels by premultiplying.
        thumb = rgba[::3, ::3].astype("float32")
        rgb = thumb[..., :3] * thumb[..., 3:4] / 255
        brightness.append(rgb.mean())
        if prev is not None:
            changes.append(np.abs(rgb - prev).mean())
        prev = rgb
    print(f"{len(frames)} frames. Smallest edge clearance {min(bounds)}px")
    if len(frames) >= 2:
        delta = np.linalg.norm(np.diff(shifts, axis=0), axis=1)
        print(f"Peak centroid movement {delta.max():.2f}px/frame, after {delta.argmax():02d}")
        print(f"Peak brightness delta {np.abs(np.diff(brightness)).max():.2f} / 255")
        print(f"Peak mean pixel delta {max(changes):.2f} / 255, after {np.argmax(changes):02d}")
        assert delta.max() < 6, "Centroid jump"
        assert max(changes) < 16, "Pixel jump"
