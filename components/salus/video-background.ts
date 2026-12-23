/** Render the contained video and extend its own edge pixels into the letterbox. */
export function attachVideoBackground(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return () => {};

  const requestFrame = typeof video.requestVideoFrameCallback === "function"
    ? video.requestVideoFrameCallback.bind(video)
    : window.requestAnimationFrame.bind(window);
  const cancelFrame = typeof video.cancelVideoFrameCallback === "function"
    ? video.cancelVideoFrameCallback.bind(video)
    : window.cancelAnimationFrame.bind(window);
  let frame: number | null = null;
  let started = false;

  const draw = () => {
    if (!started || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || context.isContextLost?.()) return;
    const { width: cssWidth, height: cssHeight } = canvas.getBoundingClientRect();
    const width = Math.round(cssWidth * window.devicePixelRatio);
    const height = Math.round(cssHeight * window.devicePixelRatio);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const aspect = video.videoWidth / video.videoHeight;
    const frameWidth = Math.min(width, height * aspect);
    const frameHeight = Math.min(height, width / aspect);
    const left = (width - frameWidth) / 2;
    const top = (height - frameHeight) / 2;

    context.imageSmoothingEnabled = true;
    context.drawImage(video, left, top, frameWidth, frameHeight);

    // Copy the first fully covered pixel at each edge from the same rendered frame.
    // The video and its extensions share one colour conversion and one composited layer.
    context.imageSmoothingEnabled = false;
    if (left > 0) {
      const start = Math.ceil(left);
      const end = width - start;
      context.drawImage(canvas, start, 0, 1, height, 0, 0, start, height);
      context.drawImage(canvas, end - 1, 0, 1, height, end, 0, start, height);
    } else if (top > 0) {
      const start = Math.ceil(top);
      const end = height - start;
      context.drawImage(canvas, 0, start, width, 1, 0, 0, width, start);
      context.drawImage(canvas, 0, end - 1, width, 1, 0, end, width, start);
    }

    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  };

  const nextFrame = () => {
    frame = null;
    draw();
    if (!video.paused && !video.ended) frame = requestFrame(nextFrame);
  };
  const start = () => {
    started = true;
    if (frame === null) nextFrame();
  };
  const stop = () => {
    if (frame !== null) cancelFrame(frame);
    frame = null;
  };
  const onContextLost = () => { delete canvas.dataset.ready; };

  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  video.addEventListener("playing", start);
  video.addEventListener("pause", stop);
  video.addEventListener("seeked", draw);
  video.addEventListener("ended", draw);
  canvas.addEventListener("contextlost", onContextLost);
  canvas.addEventListener("contextrestored", draw);

  return () => {
    stop();
    resize.disconnect();
    video.removeEventListener("playing", start);
    video.removeEventListener("pause", stop);
    video.removeEventListener("seeked", draw);
    video.removeEventListener("ended", draw);
    canvas.removeEventListener("contextlost", onContextLost);
    canvas.removeEventListener("contextrestored", draw);
    delete canvas.dataset.ready;
  };
}
