export function Dots({ count, active }: { count: number; active: number }) {
  return (
    <div className="onboarding-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={index === active ? "is-active" : ""} />
      ))}
    </div>
  );
}
