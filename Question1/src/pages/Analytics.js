import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDashboard } from '../context/DashboardContext';
import KPICard from '../components/KPICard';

const TIME_RANGES = ['12 months', '30 days', '7 days', '24 hours'];

const statusColor = { Completed: '#22c55e', Pending: '#f5a623', Cancelled: '#f05252', Shipped: '#4f8ef7' };

export default function Analytics() {
  const { timeRange, updateTimeRange, chartData, kpis, productList, updateProductList, setSelectedProductId } = useDashboard();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (productList.length > 0) {
      setOrders(productList.slice(0, 7).map(p => ({
        ...p, orderStatus: ['Completed', 'Pending', 'Shipped', 'Cancelled'][Math.floor(Math.random() * 4)],
        orderDate: new Date(Date.now() - Math.random() * 30 * 86400000).toLocaleDateString(),
        qty: Math.floor(1 + Math.random() * 5),
      })));
      setOrdersLoading(false);
      return;
    }
    fetch('https://dummyjson.com/products?limit=7')
      .then(r => r.json()).then(d => {
        const prods = d.products;
        updateProductList(prods);
        setOrders(prods.map(p => ({ ...p, orderStatus: ['Completed', 'Pending', 'Shipped', 'Cancelled'][Math.floor(Math.random() * 4)], orderDate: new Date(Date.now() - Math.random() * 30 * 86400000).toLocaleDateString(), qty: Math.floor(1 + Math.random() * 5) })));
        setOrdersLoading(false);
      }).catch(() => setOrdersLoading(false));
  }, []);

  const handleProductClick = (id) => {
    setSelectedProductId(id);
    navigate('/products');
  };

  const kpiCards = [
    { title: 'Unique Visitors', value: (kpis.uniqueVisitors / 1000).toFixed(1), unit: 'k', change: '+12.4', color: '#4f8ef7', icon: '👥' },
    { title: 'Total Pageviews', value: (kpis.totalPageviews / 1000).toFixed(1), unit: 'k', change: '+8.7', color: '#7c5cfc', icon: '📄' },
    { title: 'Bounce Rate', value: kpis.bounceRate.toFixed(1), unit: '%', change: '-3.2', color: '#f5a623', icon: '↩️' },
    { title: 'Visit Duration', value: kpis.visitDuration.toFixed(1), unit: 'min', change: '+5.1', color: '#22d3b0', icon: '⏱' },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Analytics Overview</h1>
          <p style={styles.pageSub}>Real-time insights across your platform</p>
        </div>
        <div style={styles.timeToggle}>
          {TIME_RANGES.map(r => (
            <button key={r} onClick={() => updateTimeRange(r)} style={{ ...styles.timeBtn, ...(timeRange === r ? styles.timeBtnActive : {}) }}>{r}</button>
          ))}
        </div>
      </div>

      <div style={styles.kpiGrid}>
        {kpiCards.map(k => <KPICard key={k.title} {...k} />)}
      </div>

      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}><h3 style={styles.chartTitle}>Site Traffic</h3><span style={styles.chartBadge}>{timeRange}</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232c40" />
              <XAxis dataKey="label" tick={{ fill: '#8b97b0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b97b0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1c2333', border: '1px solid #232c40', borderRadius: 8, color: '#e8edf5' }} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#8b97b0' }} />
              <Bar dataKey="visitors" name="Visitors" fill="#4f8ef7" radius={[3,3,0,0]} />
              <Bar dataKey="pageviews" name="Pageviews" fill="#7c5cfc" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}><h3 style={styles.chartTitle}>Active Users</h3><span style={{ ...styles.chartBadge, background: 'rgba(34,211,176,0.12)', color: '#22d3b0' }}>Live</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232c40" />
              <XAxis dataKey="label" tick={{ fill: '#8b97b0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b97b0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1c2333', border: '1px solid #232c40', borderRadius: 8, color: '#e8edf5' }} />
              <Line type="monotone" dataKey="activeUsers" name="Active Users" stroke="#22d3b0" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.chartHeader}>
          <h3 style={styles.chartTitle}>Recent Orders</h3>
          <span style={styles.tableHint}>Click a product name to view details</span>
        </div>
        {ordersLoading ? (
          <div style={styles.loading}>Loading orders…</div>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead><tr>{['Product','Category','Qty','Price','Status','Date'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={styles.tr}>
                    <td style={styles.td}><button onClick={() => handleProductClick(o.id)} style={styles.productLink}>{o.title}</button></td>
                    <td style={styles.td}><span style={styles.catBadge}>{o.category}</span></td>
                    <td style={styles.td}>×{o.qty}</td>
                    <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', color: 'var(--accent-green)' }}>${o.price}</td>
                    <td style={styles.td}><span style={{ ...styles.statusBadge, background: `${statusColor[o.orderStatus]}18`, color: statusColor[o.orderStatus] }}>{o.orderStatus}</span></td>
                    <td style={{ ...styles.td, color: 'var(--text-muted)' }}>{o.orderDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '28px 32px', maxWidth: 1400, margin: '0 auto' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28, flexWrap: 'wrap', gap: 16 },
  pageTitle: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  pageSub: { color: 'var(--text-secondary)', fontSize: 13 },
  timeToggle: { display: 'flex', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' },
  timeBtn: { padding: '8px 16px', background: 'transparent', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all var(--transition)', border: 'none' },
  timeBtnActive: { background: 'var(--accent-primary)', color: '#fff' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 },
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 },
  chartCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid var(--border)' },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  chartTitle: { fontSize: 14, fontWeight: 600 },
  chartBadge: { fontSize: 10, background: 'rgba(79,142,247,0.12)', color: 'var(--accent-primary)', padding: '3px 8px', borderRadius: 4, fontWeight: 600 },
  tableCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid var(--border)' },
  tableHint: { fontSize: 11, color: 'var(--text-muted)' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)' },
  tr: { borderBottom: '1px solid rgba(35,44,64,0.5)', transition: 'background var(--transition)' },
  td: { padding: '11px 12px', fontSize: 13, color: 'var(--text-secondary)' },
  productLink: { background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontSize: 13, fontWeight: 500, padding: 0, textAlign: 'left' },
  catBadge: { background: 'var(--bg-elevated)', borderRadius: 4, padding: '2px 7px', fontSize: 11 },
  statusBadge: { borderRadius: 4, padding: '3px 8px', fontSize: 11, fontWeight: 600 },
  loading: { textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' },
};
