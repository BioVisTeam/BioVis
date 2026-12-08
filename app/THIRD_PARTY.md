# Third-party code

## Componentry

Source: https://github.com/harshjdhv/componentry (registry https://componentry.dev)
Licence: MIT. Copyright (c) 2026 Harsh Jadhav.

Files used (installed with the shadcn CLI into `src/components/ui/`):

- `silk-aurora.jsx` and `webgl-error-boundary.jsx` (SilkAurora)
- `kinetic-text-reveal.jsx` (KineticTextReveal)
- `scroll-choreography.jsx` (ScrollChoreography), adapted for this project (tile captions, overlay,
  completion callback, rounded tiles)

MIT License

Copyright (c) 2026 Harsh Jadhav

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Further Componentry files, adapted (types stripped, `motion/react` mapped to `framer-motion`, themed):

- `spiral-3d-slider.jsx` (Spiral3DSlider): no wheel or page-scroll handling, no auto-rotate, reports the active slide

## KokonutUI

Source: https://github.com/kokonut-labs/kokonutui (registry https://kokonutui.com)
Licence: MIT. Copyright (c) 2025 kokonutUI.

Files used, adapted (types stripped, `motion/react` mapped to `framer-motion`, themed, sample content removed):

- `smooth-tab.jsx` (SmoothTab): the sliding indicator only, without panels; radio-group semantics
- `topo-background.jsx` (TopoBackground): no cursor hill, ripples or labels; DPR and frame-rate capped
- `liquid-slider.jsx` (LiquidSlider)
- `scroll-index.jsx` (ScrollIndex): window scroller only, fixed rail, opens a closed `<details>` before scrolling

MIT License

Copyright (c) 2025 kokonutUI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Fonts

Fraunces, Geist and Geist Mono are bundled with the app through the `@fontsource-variable/*` npm packages
(SIL Open Font License 1.1), so the dashboard makes no request to Google Fonts.
