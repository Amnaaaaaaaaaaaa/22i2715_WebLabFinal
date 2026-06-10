import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { useDashboard } from '../context/DashboardContext';

const DEVICE_DATA = [
  { name: 'Desktop', value: 54, color: '#4f8ef7' },
  { name: 'Mobile', value: 36, color: '#7c5cfc' },
  { name: 'Tablet', value: 10, color: '#22d3b0' },
];

const COLORS = ['#4f8ef7','#7c5cfc','#22d3b0','#f5a623','#f05252','#22c55e','#e879f9','#fb923c'];

const CUSTOM_TOOLTIP = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1c2333', border: '1px solid #232c40', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#e8edf5', fontWeight: 600, fontSize: 13 }}>{payload[0].name}</p>
      <p style={{ color: payload[0].payload.color || '#4f8ef7', fontSize: 12 }}>{payload[0].value}%</p>
    </div>
  );
};

export default function Ecommerce() {
  const { timeRange, productList } = useDashboard();

  const categoryStats = useMemo(() => {
    if (!productList.length) return [];
    const map = {};
    productList.forEach(p => {
      if (!map[p.category]) map[p.category] = { category: p.category, totalValue: 0, totalStock: 0, count: 0 };
      map[p.category].totalValue += (p.price || 0) * (p.stock || 0);
      map[p.category].totalStock += (p.stock || 0);
      map[p.category].count++;
    });
    return Object.values(map).sort((a, b) => b.totalValue - a.totalValue).slice(0, 8).map((c, i) => ({ ...c, totalValue: Math.round(c.totalValue), fill: COLORS[i % COLORS.length] }));
  }, [productList]);

  const topProducts = useMemo(() => {
    return [...productList].sort((a, b) => (b.price * b.stock) - (a.price * a.stock)).slice(0, 5);
  }, [productList]);

  const totalRevenuePotential = categoryStats.reduce((s, c) => s + c.totalValue, 0);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div><h1 style={styles.title}>E-Commerce Insights</h1><p style={styles.sub}>Platform analytics and category performance</p></div>
      </div>

      {timeRange !== '12 months' && (
        <div style={styles.banner}>
          <span style={styles.bannerIcon}>📊</span>
          Displaying insights optimized for the <strong>last {timeRange.replace('12 months', '12 months')}</strong>. Data refreshed automatically.
        </div>
      )}

      <div style={styles.statsRow}>
        {[
          { label: 'Total Products', value: productList.length, color: '#4f8ef7' },
          { label: 'Categories', value: new Set(productList.map(p => p.category)).size, color: '#7c5cfc' },
          { label: 'Revenue Potential', value: '$' + (totalRevenuePotential / 1000).toFixed(0) + 'k', color: '#22d3b0' },
          { label: 'Avg Price', value: '$' + (productList.reduce((s, p) => s + p.price, 0) / (productList.length || 1)).toFixed(0), color: '#f5a623' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statCard, borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Sessions by Device</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={DEVICE_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} innerRadius={45} paddingAngle={3}>
                {DEVICE_DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip content={<CUSTOM_TOOLTIP />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={styles.legend}>
            {DEVICE_DATA.map(d => (
              <div key={d.name} style={styles.legendItem}>
                <span style={{ ...styles.legendDot, background: d.color }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{d.name}</span>
                <span style={{ marginLeft: 'auto', fontWeight: 700, fontSize: 13, fontFamily: 'var(--font-mono)' }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ ...styles.chartCard, flex: 2 }}>
          <h3 style={styles.chartTitle}>Category Revenue Potential</h3>
          {categoryStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryStats} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232c40" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#8b97b0', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="category" tick={{ fill: '#8b97b0', fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={{ background: '#1c2333', border: '1px solid #232c40', borderRadius: 8, color: '#e8edf5', fontSize: 12 }} formatter={v => [`$${v.toLocaleString()}`, 'Revenue Potential']} />
                <Bar dataKey="totalValue" radius={[0,4,4,0]}>
                  {categoryStats.map((c, i) => <Cell key={i} fill={c.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={styles.noData}>Load products to see category insights</div>}
        </div>
      </div>

      <div style={styles.tableCard}>
        <h3 style={styles.chartTitle}>Top 5 Products by Value</h3>
        <table style={styles.table}>
          <thead><tr>{['Rank','Product','Category','Price','Stock','Value'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {topProducts.map((p, i) => (
              <tr key={p.id} style={styles.tr}>
                <td style={styles.td}><span style={{ ...styles.rank, background: i === 0 ? '#f5a623' : i === 1 ? '#94a3b8' : i === 2 ? '#b45309' : 'var(--bg-elevated)', color: i < 3 ? '#fff' : 'var(--text-muted)' }}>#{i + 1}</span></td>
                <td style={{ ...styles.td, fontWeight: 500 }}>{p.title}</td>
                <td style={styles.td}><span style={styles.catTag}>{p.category}</span></td>
                <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>${p.price}</td>
                <td style={styles.td}>{p.stock}</td>
                <td style={{ ...styles.td, color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>${(p.price * p.stock).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '28px 32px', maxWidth: 1400, margin: '0 auto' },
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  sub: { color: 'var(--text-secondary)', fontSize: 13 },
  banner: { background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.3)', borderRadius: 10, padding: '12px 18px', marginBottom: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 10 },
  bannerIcon: { fontSize: 18 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '16px 20px', border: '1px solid var(--border)' },
  chartsRow: { display: 'flex', gap: 16, marginBottom: 24 },
  chartCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid var(--border)', flex: 1 },
  chartTitle: { fontSize: 14, fontWeight: 600, marginBottom: 16 },
  legend: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  noData: { textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 14 },
  tableCard: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid var(--border)' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: 4 },
  th: { textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)' },
  tr: { borderBottom: '1px solid rgba(35,44,64,0.4)' },
  td: { padding: '11px 12px', fontSize: 13, color: 'var(--text-secondary)' },
  rank: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, fontSize: 11, fontWeight: 700 },
  catTag: { background: 'var(--bg-elevated)', borderRadius: 4, padding: '2px 6px', fontSize: 11 },
};
