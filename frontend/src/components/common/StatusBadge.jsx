import { getStatusBadgeClass } from '../../utils/helpers';

export default function StatusBadge({ status }) {
  if (!status) return null;
  const cls = getStatusBadgeClass(status);
  return <span className={`badge-status ${cls}`}>{status}</span>;
}
