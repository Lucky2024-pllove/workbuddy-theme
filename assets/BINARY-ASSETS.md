# Binary assets notice

The files listed below are theme artwork (PNG). They are loaded at runtime by `theme.json`'s `art` field. The runtime reads them, base64-encodes them, and embeds them as a `data:image/png;base64,...` URL into the CSS -- so the installed theme has no external image dependency.

## Why this file exists

Some channels that distribute the Skill (chat uploads, certain marketplaces, text-only file hosts) forbid binary files. When the Skill is shared through those channels, the PNGs below will be silently dropped. This file tells whoever is reading the package which files are missing and how to recover them.

## List of binary assets

| File | Theme | Purpose | Approx size |
|---|---|---|---|
| `frozen/frozen.webp` | 冰雪奇缘 | 冰雪宫殿背景 | ~1.7 MB |
| `honor-of-kings/honor-of-kings-bg.webp` | 王者荣耀 | 五英雄夜景背景 | ~209 KB |
| `kungfu-panda/kungfu-panda.webp` | 功夫熊猫 | 阿宝竹林背景 | ~776 KB |
| `sherlock-holmes/sherlock-holmes.webp` | 福尔摩斯 | 贝克街风格背景 | ~994 KB |
| `tom-and-jerry/tom-and-jerry.webp` | 猫和老鼠 | 经典卡通背景 | ~764 KB |
| `wizard-of-oz/wizard-of-oz.webp` | 绿野仙踪 | 翡翠城/黄砖路 | ~296 KB |
| `zootopia/zootopia.webp` | 疯狂动物城 | 动物城背景 | ~157 KB |

All images compressed to WebP via `scripts/compress-artwork.mjs` (quality 85, effort 6).

> `honor-of-kings-frost` (冰雪之域) is CSS-only -- no bitmap artwork required.

Compressed by `scripts/compress-artwork.mjs` (uses `sharp` with palette quantization, level 9 compression, effort 10).

## How to recover if missing

**Option 1 -- Skip them.** The 10 built-in `template-*` themes do not use any artwork and are fully self-contained. Their `theme.json` has no `art` field and they work immediately.

**Option 2 -- Re-run the compressor on a fresh checkout.** If the PNGs were lost, but you still have a similar source image, drop it in and run:

```bash
node scripts/compress-artwork.mjs
```

**Option 3 -- Regenerate from the design prompt.** `honor-of-kings/IMAGEGEN-PROMPT.md` contains the exact prompt used to generate the artwork. Re-run it through an image model and save the output to the path declared in `theme.json`.

**Option 4 -- Replace with your own image.** Any PNG/JPEG/WebP under 2 MB works. Declare it in `theme.json` under the `art` field. Use the `__WORKBUDDY_THEME_ART__` placeholder in `theme.css`:

```css
background-image: url("__WORKBUDDY_THEME_ART__");
```

## What still works without PNGs

- All 10 `template-*` themes (no artwork required)
- The validation script
- The interactive switcher
- Theme injection for any `template-*` theme
- The CDP probe / status / restore commands

## What does not work without PNGs

- 7 themes with artwork will fail: honor-of-kings, frozen, zootopia, tom-and-jerry, kungfu-panda, sherlock-holmes, wizard-of-oz. Only `template-minimal-light` (极简白) does not require artwork.
