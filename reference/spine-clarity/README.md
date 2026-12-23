# Spine clarity verification

The only application change in this follow-up is `components/BookshelfScene.tsx`: DPR `[1, 2]` becomes `[1.5, 2.5]`. The earlier source-aware texture processing in `useBookImageTexture.ts` is retained. `HardcoverBody.tsx`, geometry, camera, lighting, animation, original images, and JSON data were not edited.

## Browser comparison

Actual Chrome screenshots were captured before and after at matching viewport sizes and 22 books. `before.json` and `after.json` record identical settled book layouts in all three cases. A capture taken before artwork measurement completed was discarded and replaced.

| Viewport | Display DPR | Before drawing buffer | After drawing buffer |
| --- | --- | --- | --- |
| 1440 × 900 | 1 | 820 × 344 | 1231 × 516 |
| 1440 × 900 | 2 | 1641 × 688 | 1641 × 688 |
| 390 × 844 | 3 | 748 × 457 | 935 × 572 |

Visual inspection: DPR 1 desktop lettering and gold decoration are better defined, including Constitution of India, Criminal Manual, New Criminal Laws, BNS, BNSS, and BSA. Upright, slanted, and stacked books retain their arrangement. Mobile improves modestly; very fine ornament still cannot resolve at the available display size. Desktop DPR 2 is effectively unchanged, as expected from its unchanged drawing buffer. No claim is made that all lettering becomes readable, or that subpixel source detail is recovered.

## Pipeline findings

Images are fetched directly and decoded with `createImageBitmap` without a requested decode resize. The 128 × 192 bounds canvas and 64 × 128 color-sampling canvas analyze margins and backing color only; their pixels are not used as the artwork texture. The fitted artwork canvas draws from the original bitmap, with proportional cover cropping. Narrow output widths reflect the existing spine aspect and cropping, not stretching. There is no JPEG re-encoding or compressed GPU texture stage.

Textures retain sRGB, clamp-to-edge wrapping, hardware-limited anisotropy up to 16, trilinear mipmapped minification, linear magnification, and generated mipmaps. These avoid aliasing and shimmering during motion. MSAA remains enabled; no postprocessing blur was found. Source-aware canvases remain capped at 4096 per edge, hardware limits, and 4M base texels per face. Resource disposal and demand rendering remain intact.

The remaining rendering bottleneck was drawing-buffer density, especially at display DPR 1. Raising the minimum provides supersampling there; raising the maximum improves high-density mobile rendering. At the tested sizes, the largest new buffer is about 1.13M pixels (unchanged desktop DPR 2). DPR 1 fill cost grows 2.25× and DPR 3 fill cost grows about 1.56×. Real-device GPU timing and thermal performance were not benchmarked.

## Source and processed dimensions

`audit.json` associates actual `drawImage` processing with each source URL. During that later audit, local book data had changed to 13 entries externally; it was left untouched. Therefore these dimensions describe the current 13-book layout; processed widths can differ from the 22-book captures because artwork aspect comes from the existing book dimensions. All values are width × height, in pixels.

| Source in public/images/practice-books/ | Original | Fitted canvas |
| --- | --- | --- |
| ipc-spine.png | 1024 × 1536 | 215 × 1520 |
| bns-spine.png | 1024 × 1536 | 221 × 1504 |
| bnss-spine.png | 270 × 1523 | 207 × 1507 |
| bsa-spine.png | 1024 × 1536 | 218 × 1520 |
| crpc-spine.png | 1024 × 1536 | 215 × 1504 |
| cpc-spine.png | 1024 × 1536 | 222 × 1512 |
| c1-spine.png | 724 × 2172 | 289 × 2092 |
| c3-spine.png | 1024 × 1536 | 185 × 1480 |
| sebi-spine.png | 1024 × 1536 | 185 × 1512 |
| c2-spine.png | 1024 × 1536 | 178 × 1512 |
| criminal-spine.png | 941 × 1672 | 213 × 1480 |
| criminal1-spine.png | 941 × 1672 | 221 × 1480 |
| constitute-spine.png | 941 × 1672 | 253 × 1637 |

No higher-resolution replacement was identified as necessary at current display sizes. Increasing source dimensions would not solve insufficient on-screen pixels. No artificial sharpening was added.

TypeScript and ESLint checks on the three inspected components passed. The supplementary script `scripts/check-spine-clarity.mjs` captures screenshots and processing diagnostics without editing application data.
