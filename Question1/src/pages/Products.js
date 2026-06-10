import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import ProductModal from '../components/ProductModal';

export default function Products() {
  const { productList, updateProductList, deleteProduct, selectedProductId, setSelectedProductId } = useDashboard();
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const debounceRef = useRef(null);
  const highlightRef = useRef(null);

  useEffect(() => {
    if (productList.length === 0) {
      setLoading(true);
      fetch('https://dummyjson.com/products?limit=30')
        .then(r => r.json()).then(d => { updateProductList(d.products); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    if (selectedProductId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const t = setTimeout(() => setSelectedProductId(null), 3000);
      return () => clearTimeout(t);
    }
  }, [selectedProductId, productList]);

  const handleSearch = (val) => {
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (!val.trim()) { return; }
    debounceRef.current = setTimeout(() => {
      setSearching(true);
      fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(val)}`)
        .then(r => r.json()).then(d => { updateProductList(d.products); setSearching(false); })
        .catch(() => setSearching(false));
    }, 400);
  };

  const clearSearch = () => {
    setQuery('');
    setLoading(true);
    fetch('https://dummyjson.com/products?limit=30')
      .then(r => r.json()).then(d => { updateProductList(d.products); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' });
      deleteProduct(id);
    } catch (e) { deleteProduct(id); }
    setDeletingId(null);
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div><h1 style={styles.title}>Products</h1><p style={styles.sub}>{productList.length} items in catalogue</p></div>
        <button onClick={() => setEditProduct({})} style={styles.addBtn}>+ Add Product</button>
      </div>
      <div style={styles.searchWrap}>
        <span style={styles.searchIcon}>🔍</span>
        <input value={query} onChange={e => handleSearch(e.target.value)} placeholder="Search products by name, category…" style={styles.searchInput} />
        {query && <button onClick={clearSearch} style={styles.clearBtn}>✕</button>}
        {searching && <span style={styles.searchSpin}>Searching…</span>}
      </div>

      {(loading || searching) && !productList.length ? (
        <div style={styles.loadingGrid}>{[...Array(8)].map((_, i) => <div key={i} style={styles.skeleton} />)}</div>
      ) : productList.length === 0 ? (
        <div style={styles.empty}>No products found for "{query}"</div>
      ) : (
        <div style={styles.grid}>
          {productList.map(p => {
            const isHighlighted = p.id === selectedProductId;
            return (
              <div key={p.id} ref={isHighlighted ? highlightRef : null} style={{ ...styles.card, ...(isHighlighted ? styles.cardHighlighted : {}) }}>
                {isHighlighted && <div style={styles.highlightBadge}>Selected from Orders</div>}
                <div style={styles.imgWrap}>
                  <img src={p.thumbnail || `https://picsum.photos/seed/${p.id}/300/200`} alt={p.title} style={styles.img} onError={e => { e.target.src = `https://picsum.photos/seed/${p.id}/300/200`; }} />
                  <span style={styles.priceBadge}>${p.price}</span>
                </div>
                <div style={styles.cardBody}>
                  <div style={styles.catTag}>{p.category}</div>
                  <h3 style={styles.productTitle}>{p.title}</h3>
                  <div style={styles.metaRow}>
                    <span style={{ color: p.rating >= 4 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>★ {p.rating?.toFixed(1) || '—'}</span>
                    <span style={{ color: p.stock > 10 ? 'var(--accent-green)' : 'var(--accent-red)' }}>Stock: {p.stock}</span>
                  </div>
                  <div style={styles.actions}>
                    <button onClick={() => setEditProduct(p)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(p.id)} disabled={deletingId === p.id} style={styles.deleteBtn}>{deletingId === p.id ? '…' : 'Delete'}</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {editProduct !== null && <ProductModal product={Object.keys(editProduct).length ? editProduct : null} onClose={() => setEditProduct(null)} />}
    </div>
  );
}

const styles = {
  page: { padding: '28px 32px', maxWidth: 1400, margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  sub: { color: 'var(--text-secondary)', fontSize: 13 },
  addBtn: { padding: '9px 20px', background: 'var(--accent-primary)', color: '#fff', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  searchWrap: { position: 'relative', display: 'flex', alignItems: 'center', marginBottom: 24 },
  searchIcon: { position: 'absolute', left: 12, fontSize: 14 },
  searchInput: { width: '100%', maxWidth: 420, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px 10px 36px', color: 'var(--text-primary)', fontSize: 13 },
  clearBtn: { position: 'absolute', left: 400, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14 },
  searchSpin: { marginLeft: 12, color: 'var(--text-muted)', fontSize: 12 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 },
  card: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', transition: 'all var(--transition)', position: 'relative' },
  cardHighlighted: { border: '2px solid var(--accent-primary)', boxShadow: '0 0 20px rgba(79,142,247,0.25)' },
  highlightBadge: { background: 'var(--accent-primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '4px 8px', textAlign: 'center', letterSpacing: '0.05em' },
  imgWrap: { position: 'relative', height: 160, background: 'var(--bg-elevated)', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  priceBadge: { position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 4, fontFamily: 'var(--font-mono)' },
  cardBody: { padding: '14px' },
  catTag: { display: 'inline-block', background: 'var(--bg-elevated)', borderRadius: 3, padding: '2px 6px', fontSize: 10, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' },
  productTitle: { fontSize: 13, fontWeight: 600, marginBottom: 8, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  metaRow: { display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 10 },
  actions: { display: 'flex', gap: 6 },
  editBtn: { flex: 1, padding: '6px', background: 'rgba(79,142,247,0.12)', color: 'var(--accent-primary)', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(79,142,247,0.3)' },
  deleteBtn: { flex: 1, padding: '6px', background: 'rgba(240,82,82,0.1)', color: 'var(--accent-red)', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(240,82,82,0.25)' },
  loadingGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 },
  skeleton: { background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', height: 280, animation: 'pulse 1.4s infinite' },
  empty: { textAlign: 'center', color: 'var(--text-muted)', padding: '60px 0', fontSize: 15 },
};
