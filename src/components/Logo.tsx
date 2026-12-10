/** İç içe geçen üç daire: yetersizliklerin kesişimi ve birleşik etkisi */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false">
      <circle cx="15" cy="16" r="10" fill="#2f7de1" fillOpacity="0.9" />
      <circle cx="25" cy="16" r="10" fill="#8fc1f5" fillOpacity="0.75" style={{ mixBlendMode: "multiply" }} />
      <circle cx="20" cy="25" r="10" fill="#d7263d" fillOpacity="0.8" style={{ mixBlendMode: "multiply" }} />
      <circle cx="20" cy="19.5" r="2.6" fill="#fff" />
    </svg>
  );
}
