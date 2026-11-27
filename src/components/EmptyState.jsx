export default function EmptyState({ title, children }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {children && <div className="text-muted">{children}</div>}
    </div>
  );
}
