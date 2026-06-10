import React, { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { logisticsData } from '../data/logistics';

const STATUS_CONFIG = {
  Delivered:  { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  icon: '✓' },
  'In Transit': { color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)', icon: '→' },
  Delayed:    { color: '#f05252', bg: 'rgba(240,82,82,0.1)',  icon: '!' },
};

export default function Logistics() {
  const { logisticsFilters, setLogisticsFilters } = useDashboard();
  const [carrierFilter, setCarrierFilter] = useState('all');

  const summary = useMemo(() => ({
    total: logisticsData.length,
    delivered: logisticsData.filter(s => s.status === 'Delivered').length,
    inTransit: logisticsData.filter(s => s.status === 'In Transit').length,
    delayed: logisticsData.filter(s => s.status === 'Delayed').length,
  }), []);

  const carriers = useMemo(() => ['all', ...new Set(logisticsData.map(s => s.carrier))], []);

  const filtered = useMemo(() => {
    let data = logisticsData;
    if (logisticsFilters.status !== 'all') data = data.filter(s => s.status === logisticsFilters.status);
    if (carrierFilter !== 'all') data = data.filter(s => s.carrier === carrierFilter);
    return data;
  }, [logisticsFilters, carrierFilter]);

  const handleStatusFilter = (status) => {
    setLogisticsFilters(f => ({ ...f, status: f.status === status ? 'all' : status }));
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div><h1 style={styles.title}>Logistics</h1><p style={styles.sub}>Shipment tracking and carrier management</p></div>
      </div>

      <div style={styles.summaryRow}>
        <SumCard label="Total Shipments" value={summary.total} color="#4f8ef7" active={logisticsFilters.status === 'all'} onClick={() => setLogisticsFilters(f => ({ ...f, status: 'all' }))} />
        <SumCard label="Delivered" value={summary.delivered} color="#22c55e" active={logisticsFilters.status === 'Delivered'} onClick={() => handleStatusFilter('Delivered')} />
        <SumCard label="In Transit" value={summary.inTransit} color="#4f8ef7" active={logisticsFilters.status === 'In Transit'} onClick={() => handleStatusFilter('In Transit')} />
        <SumCard label="Delayed Shipments" value={summary.delayed} color="#f05252" active={logisticsFilters.status === 'Delayed'} onClick={() => handleStatusFilter('Delayed')} highlight />
      </div>

      {logisticsFilters.status !== 'all' && (
        <div style={styles.filterBanner}>
          <span>Filtering by: <strong style={{ color: STATUS_CONFIG[logisticsFilters.status]?.color }}>{logisticsFilters.status}</strong> — showing {filtered.length} shipments</span>
          <button onClick={() => setLogisticsFilters(f => ({ ...f, status: 'all' }))} style={styles.clearFilter}>Clear Filter ✕</button>
        </div>
      )}

      <div style={styles.controls}>
        <div style={styles.carrierFilter}>
          {carriers.map(c => (
            <button key={c} onClick={() => setCarrierFilter(c)} style={{ ...styles.filterBtn, ...(carrierFilter === c ? styles.filterBtnActive : {}) }}>
              {c === 'all' ? 'All Carriers' : c}
            </button>
          ))}
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{filtered.length} of {logisticsData.length} shipments</span>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>{['Shipment ID','Order ID','Customer','Destination','Carrier','Status','ETA','Weight','Tracking'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const sc = STATUS_CONFIG[s.status];
                return (
                  <tr key={s.id} style={styles.tr}>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-primary)' }}>{s.id}</td>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', fontSize: 12 }}>{s.orderId}</td>
                    <td style={{ ...styles.td, fontWeight: 500 }}>{s.customer}</td>
                    <td style={{ ...styles.td, color: 'var(--text-secondary)' }}>{s.destination}</td>
                    <td style={styles.td}><span style={styles.carrierBadge}>{s.carrier}</span></td>
                    <td style={styles.td}>
                      <span style={{ ...styles.statusBadge, background: sc.bg, color: sc.color }}>
                        {sc.icon} {s.status}
                      </span>
                    </td>
                    <td style={{ ...styles.td, color: 'var(--text-muted)', fontSize: 12 }}>{s.eta}</td>
                    <td style={{ ...styles.td, color: 'var(--text-muted)', fontSize: 12 }}>{s.weight}</td>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{s.tracking}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div style={styles.empty}>No shipments match the current filters.</div>}
      </div>
    </div>
  );
}

function SumCard({ label, value, color, active, onClick, highlight }) {
  return (
    <button onClick={onClick} style={{ ...styles.sumCard, borderTop: `3px solid ${color}`, outline: active ? `2px solid ${color}` : 'none', cursor: 'pointer', width: '100%', textAlign: 'left', ...(highlight ? { background: 'rgba(240,82,82,0.05)' } : {}) }}>
      <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-mono)', color }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
      {active && <div style={{ fontSize: 10, color, marginTop: 6, fontWeight: 600 }}>● ACTIVE FILTER</div>}
    </button>
  );
}

const styles = {
  page: { padding: '28px 32px', maxWidth: 1400, margin: '0 auto' },
  header: { marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  sub: { color: 'var(--text-secondary)', fontSize: 13 },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 },
  sumCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '18px 20px', border: '1px solid var(--border)', transition: 'all var(--transition)' },
  filterBanner: { background: 'rgba(79,142,247,0.07)', border: '1px solid rgba(79,142,247,0.25)', borderRadius: 8, padding: '10px 16px', marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  clearFilter: { background: 'none', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 10px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 11 },
  controls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  carrierFilter: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  filterBtn: { padding: '5px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer', transition: 'all var(--transition)' },
  filterBtnActive: { background: 'rgba(79,142,247,0.12)', color: 'var(--accent-primary)', border: '1px solid rgba(79,142,247,0.3)' },
  tableCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '10px 14px', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid rgba(35,44,64,0.5)', transition: 'background var(--transition)' },
  td: { padding: '12px 14px', fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'nowrap' },
  statusBadge: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600 },
  carrierBadge: { display: 'inline-block', background: 'var(--bg-elevated)', borderRadius: 4, padding: '2px 8px', fontSize: 11, color: 'var(--text-secondary)' },
  empty: { textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 14 },
};
