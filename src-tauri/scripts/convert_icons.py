#!/usr/bin/env python3
"""
Convert PNG icons in src-tauri/icons to RGBA (in-place) using Pillow.
Usage: python3 convert_icons.py
"""
from pathlib import Path
from PIL import Image

ICON_DIR = Path(__file__).parents[1] / "icons"

if not ICON_DIR.exists():
    print(f"icons dir not found: {ICON_DIR}")
    raise SystemExit(1)

pngs = sorted(ICON_DIR.glob("*.png"))
if not pngs:
    print("No PNG icons found")
    raise SystemExit(0)

converted = []
for p in pngs:
    try:
        with Image.open(p) as im:
            print(f"Checking: {p.name} mode={im.mode}")
            if im.mode != "RGBA":
                rgba = im.convert("RGBA")
                rgba.save(p)
                converted.append(p.name)
                print(f" Converted -> {p.name}")
            else:
                print(f" Already RGBA: {p.name}")
    except Exception as e:
        print(f"Failed to process {p}: {e}")

print("")
if converted:
    print("Converted files:")
    for c in converted:
        print(" - ", c)
else:
    print("No files needed conversion.")
