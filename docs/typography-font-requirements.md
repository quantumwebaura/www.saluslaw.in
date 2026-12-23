# SALUS LAW font integration

Source Sans 3 is self-hosted through `next/font/google`, with normal and italic
styles, variable weights, swap loading, and the Arial fallback.

Brillante Var is **not yet installed**. The only file found is
`tmp/pdfs/RDLLUV+BrillanteVar-Regular.otf` (7,640 bytes), a PDF font subset.
It is not a complete webfont and is not used by the site.

Provide the licensed complete Brillante Var upright and italic WOFF2 files
(or the complete variable file if it includes both styles), with the supported
weight range. Integrate these using `next/font/local` in `app/layout.tsx`, expose
its CSS variable, and use it first in `--font-display` in `app/brand-system.css`.
Keep `adjustFontFallback` and swap loading enabled. Do not infer supported
weights or ship the extracted PDF subset.

Until supplied, `--font-display` explicitly falls back to Georgia. This is a
temporary limitation; full official typography compliance remains incomplete.
