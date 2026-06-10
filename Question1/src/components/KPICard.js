import React from 'react';

export default function KPICard({ title, value, unit, change, color, icon }) {
  const isPositive = parseFloat(change) >= 0;
  return (
    <div style={{ ...styles.card, borderTop: `3px solid ${color}` }}>
      <div style={styles.header}>
        <span style={styles.title}>{title}</span>
        <span style={{ ...styles.icon, background: `${color}18`, color }}>{icon}</span>
      </div>
      <div style={styles.value}>
        {unit === '%' ? '' : unit === 'min' ? '' : unit === 'k' ? '' : ''}{value}{unit === '%' ? '%' : unit === 'min' ? 'm' : unit === 'k' ? 'k' : ''}
      </div>
      <div style={{ ...styles.change, color: isPositive ? 'var(--accent-green)' : 'var(--accent-red)' }}>
        {isPositive ? '↑' : '↓'} {Math.abs(parseFloat(change))}% vs last period
      </div>
    </div>
  );
}

const styles = {
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '20px', boxShadow: 'var(--shadow-card)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  title: { fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  icon: { width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 },
  value: { fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 6, fontFamily: 'var(--font-mono)' },
  change: { fontSize: 11, fontWeight: 500 },
};
