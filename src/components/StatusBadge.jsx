import { capitalize } from "../utils/format";

export default function StatusBadge({ status }) {
  return <span className={`status status-${status}`}>{capitalize(status)}</span>;
}
