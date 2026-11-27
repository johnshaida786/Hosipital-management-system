export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-head d-flex flex-wrap justify-content-between align-items-end gap-2">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
