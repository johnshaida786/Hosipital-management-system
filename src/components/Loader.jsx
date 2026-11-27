export default function Loader({ text = "Loading..." }) {
  return (
    <div className="d-flex align-items-center gap-2 text-muted py-4" role="status" aria-live="polite">
      <div className="spinner-border spinner-border-sm" aria-hidden="true"></div>
      <span>{text}</span>
    </div>
  );
}
