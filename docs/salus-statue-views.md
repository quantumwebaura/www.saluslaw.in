# Genuine Salus viewpoint assets

The repository currently contains only the front PNG. There is no matching 3D
model or genuine side imagery. The front PNG now runs a restrained automatic
perspective loop: center → left → center → right → center. This is a 3D-style
image effect, not genuine side views. It uses 30% of capped safe horizontal
clearance with perspective rotation and depth, without brightness animation.
It pauses offscreen; reduced motion keeps it stationary. Mobile motion is smaller
and slower. Supplying genuine views replaces this effect with multi-view playback.

Provide these images in the public directory:

- `public/images/salus/salus-center.png`: front view.
- `public/images/salus/salus-left.png`: genuine approximately 30° left view.
- `public/images/salus/salus-right.png`: genuine approximately 30° right view.

Use the same sculpture, lighting, camera distance, canvas dimensions and scale.
Match the current 1536 × 1024 canvas, with head, bowl, serpents, cherub and full
pedestal visible. Register the pedestal to the same location in every image.
Use transparency or the existing dark background; do not include white backgrounds.

Once the images exist, replace the empty array in `data/salus-statue-views.ts`
with the example sequence documented there, then rebuild the site.
The explicit manifest avoids requesting nonexistent images or producing 404s.

For smoother apparent rotation, supply genuine intermediate views (e.g. 10° and
20° each side) and insert them in order, including the return path to center.
Three images alone produce crossfades between genuine views, not continuous
model rotation. This player does not claim to reconstruct a 3D model.

The full sequence must decode successfully before playback starts. Mounted image
layers remain in place throughout a 12-second loop; the front fallback never
unmounts. Failed preloads leave the front visible. Playback pauses offscreen and
in hidden tabs; reduced motion shows the center view without playback.
