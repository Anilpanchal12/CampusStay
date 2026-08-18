import EmptyState from './EmptyState';

export default function DataTable({ columns = [], data = [], loading = false, emptyMessage = 'No records found.', emptyIcon = '📋', renderActions }) {
  if (loading) {
    return (
      <div style={{ padding: '32px 0' }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 40, marginBottom: 8, animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return <EmptyState icon={emptyIcon} description={emptyMessage} />;
  }

  return (
    <div className="table-wrapper">
      <table className="table-custom">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} style={col.width ? { width: col.width } : {}}>
                {typeof col === 'string' ? col : col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i}>
              {columns.map((col, j) => {
                const key = typeof col === 'string' ? col : col.key;
                const render = typeof col === 'object' && col.render;
                return (
                  <td key={j}>
                    {render ? render(row[key], row) : (row[key] ?? '-')}
                  </td>
                );
              })}
              {renderActions && <td>{renderActions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
