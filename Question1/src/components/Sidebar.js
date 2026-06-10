import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV = [
  { to: '/', label: 'Analytics', icon: <BarIcon /> },
  { to: '/products', label: 'Products', icon: <GridIcon /> },
  { to: '/add-product', label: 'Add Product', icon: <PlusIcon /> },
  { to: '/ecommerce', label: 'E-Commerce', icon: <ShopIcon /> },
  { to: '/logistics', label: 'Logistics', icon: <TruckIcon /> },
];

export default function Sidebar() {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoMark}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="7" height="7" rx="2" fill="#4f8ef7"/>
            <rect x="11" y="2" width="7" height="7" rx="2" fill="#7c5cfc"/>
            <rect x="2" y="11" width="7" height="7" rx="2" fill="#22d3b0"/>
            <rect x="11" y="11" width="7" height="7" rx="2" fill="#f5a623"/>
          </svg>
        </div>
        <div>
          <div style={styles.logoName}>NEXUS</div>
          <div style={styles.logoSub}>Admin Suite</div>
        </div>
      </div>

      <div style={styles.sectionLabel}>MAIN MENU</div>
      <nav style={styles.nav}>
        {NAV.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} end={to === '/'} style={({ isActive }) => ({
            ...styles.navItem,
            ...(isActive ? styles.navItemActive : {}),
          })}>
            <span style={styles.navIcon}>{icon}</span>
            <span>{label}</span>
            {to === '/add-product' && <span style={styles.badge}>NEW</span>}
          </NavLink>
        ))}
      </nav>

      <div style={styles.sidebarFooter}>
        <div style={styles.userAvatar}>AR</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Admin User</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>admin@nexus.io</div>
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: { width: 220, background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '20px 0', height: '100vh', position: 'sticky', top: 0, flexShrink: 0 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px 24px' },
  logoMark: { width: 36, height: 36, background: 'var(--bg-elevated)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logoName: { fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', color: 'var(--text-primary)' },
  logoSub: { fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em' },
  sectionLabel: { fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '0 20px', marginBottom: 6 },
  nav: { display: 'flex', flexDirection: 'column', gap: 2, padding: '0 12px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500, transition: 'all var(--transition)', position: 'relative' },
  navItemActive: { background: 'rgba(79,142,247,0.12)', color: 'var(--accent-primary)' },
  navIcon: { width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badge: { marginLeft: 'auto', fontSize: 9, fontWeight: 700, background: 'var(--accent-primary)', color: '#fff', padding: '2px 5px', borderRadius: 3, letterSpacing: '0.05em' },
  sidebarFooter: { padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, marginTop: 'auto' },
  userAvatar: { width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8ef7,#7c5cfc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },
};

function BarIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor"/><rect x="6" y="4" width="3" height="11" rx="1" fill="currentColor"/><rect x="11" y="1" width="3" height="14" rx="1" fill="currentColor"/></svg>; }
function GridIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor"/></svg>; }
function PlusIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>; }
function ShopIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 2h12l-1.5 6H3.5L2 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M3 12a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" fill="currentColor"/><path d="M3.5 8v4h9V8" stroke="currentColor" strokeWidth="1.5"/></svg>; }
function TruckIcon() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 3h9v7H1V3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M10 6h3l2 3v1h-5V6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="4" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5"/></svg>; }
