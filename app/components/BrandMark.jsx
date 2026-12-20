export default function BrandMark({ compact = false }) {
  return (
    <span className={`brand-mark${compact ? " brand-mark-compact" : ""}`}>
      <span className="brand-glyph" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none">
          <path d="M5 19.5 11 8l5 8 3-4 4 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="5" cy="19.5" r="2" fill="currentColor" />
          <circle cx="11" cy="8" r="2" fill="currentColor" />
          <circle cx="19" cy="12" r="2" fill="currentColor" />
          <circle cx="23" cy="18.5" r="2" fill="currentColor" />
        </svg>
      </span>
      {!compact && <span>Knowmotion</span>}
    </span>
  );
}
