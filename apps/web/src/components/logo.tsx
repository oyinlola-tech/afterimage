type LogoProps = { className?: string; markOnly?: boolean; invert?: boolean };

export function LogoMark({ size = 28, invert = false }: { size?: number; invert?: boolean }) {
  const solid = invert ? "#ffffff" : "#f25533";
  const ghost = invert ? "rgba(255,255,255,0.55)" : "rgba(242,85,51,0.35)";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="19.5" cy="16" r="9.5" fill="none" stroke={ghost} strokeWidth="2.5" />
      <circle cx="12.5" cy="16" r="9.5" fill={solid} />
      <circle cx="12.5" cy="16" r="3.2" fill={invert ? "#f25533" : "#ffffff"} />
    </svg>
  );
}

export function Logo({ className, markOnly = false, invert = false }: LogoProps) {
  return (
    <span className={`logo ${className ?? ""}`}>
      <LogoMark invert={invert} />
      {markOnly ? null : <span className="logo-word">afterimage</span>}
    </span>
  );
}
