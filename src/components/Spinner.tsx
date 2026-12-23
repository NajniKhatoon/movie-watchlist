interface SpinnerProps {
  label?: string;
}

export default function Spinner({ label = 'Loading' }: SpinnerProps) {
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}
