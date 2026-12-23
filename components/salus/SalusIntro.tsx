export default function SalusIntro({ onSkip, onEnded, onError }: {
  onSkip: () => void;
  onEnded: () => void;
  onError: () => void;
}) {
  return (
    <div className="salus-intro" role="dialog" aria-modal="true" aria-hidden="true"
      aria-label="SALUS LAW intro" tabIndex={-1}
      onKeyDown={event => {
        if (event.key === "Escape") {
          event.preventDefault();
          onSkip();
        }
        if (event.key === "Tab") event.preventDefault();
      }}>
      <video className="salus-intro-video" aria-hidden="true" autoPlay muted playsInline preload="auto"
        disablePictureInPicture disableRemotePlayback
        onPlaying={event => { event.currentTarget.dataset.playing = "true"; }}
        onEnded={onEnded} onError={onError} />
      <canvas className="salus-intro-canvas" aria-hidden="true" />
    </div>
  );
}
