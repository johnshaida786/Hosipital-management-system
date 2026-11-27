// A label + input + error text, so forms stay short.
export default function FormField({ label, name, error, as = "input", children, hint, ...props }) {
  const id = `field-${name}`;
  const className = `form-control${error ? " is-invalid" : ""}`;
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      {as === "select" ? (
        <select id={id} name={name} className={`form-select${error ? " is-invalid" : ""}`} {...props}>{children}</select>
      ) : as === "textarea" ? (
        <textarea id={id} name={name} className={className} rows={3} {...props} />
      ) : (
        <input id={id} name={name} className={className} {...props} />
      )}
      {hint && !error && <div className="form-text">{hint}</div>}
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
