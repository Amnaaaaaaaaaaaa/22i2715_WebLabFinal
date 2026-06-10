import React, { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';

export default function ProductModal({ product, onClose }) {
  const { addProduct, editProduct } = useDashboard();
  const isEdit = !!product;
  const [form, setForm] = useState({ title: '', category: '', price: '', stock: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (product) setForm({ title: product.title || '', category: product.category || '', price: product.price || '', stock: product.stock || '', description: product.description || '' });
  }, [product]);

  const handleSubmit = async () => {
    if (!form.title || !form.price) { setError('Title and Price are required.'); return; }
    setLoading(true); setError('');
    try {
      const url = isEdit ? `https://dummyjson.com/products/${product.id}` : 'https://dummyjson.com/products/add';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 0 }) });
      const data = await res.json();
      if (isEdit) { editProduct({ ...product, ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 0 }); }
      else { addProduct({ ...data, ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 0, id: data.id || Date.now(), thumbnail: `https://picsum.photos/seed/${Date.now()}/300/200` }); }
      setSuccess(true);
      setTimeout(onClose, 1200);
    } catch (e) { setError('API request failed. Please try again.'); }
    setLoading(false);
  };

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>{isEdit ? `Edit: ${product.title}` : 'Add New Product'}</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        {success && <div style={styles.successBanner}>✓ Product {isEdit ? 'updated' : 'added'} successfully!</div>}
        {error && <div style={styles.errorBanner}>{error}</div>}
        <div style={styles.grid}>
          <Field label="Product Title *" value={form.title} onChange={v => setForm(p => ({...p, title: v}))} placeholder="e.g. Premium Laptop" />
          <Field label="Category" value={form.category} onChange={v => setForm(p => ({...p, category: v}))} placeholder="e.g. electronics" />
          <Field label="Price ($) *" value={form.price} onChange={v => setForm(p => ({...p, price: v}))} placeholder="e.g. 299.99" type="number" />
          <Field label="Stock" value={form.stock} onChange={v => setForm(p => ({...p, stock: v}))} placeholder="e.g. 50" type="number" />
        </div>
        <Field label="Description" value={form.description} onChange={v => setForm(p => ({...p, description: v}))} placeholder="Product description..." textarea />
        <div style={styles.footer}>
          <button onClick={onClose} style={styles.cancelBtn}>Cancel</button>
          <button onClick={handleSubmit} disabled={loading} style={styles.submitBtn}>
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', textarea }) {
  const style = { width: '100%', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '9px 12px', color: 'var(--text-primary)', fontSize: 13, resize: textarea ? 'vertical' : undefined, minHeight: textarea ? 80 : undefined };
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>
      {textarea ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={style} /> : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={style} />}
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal: { background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: 28, width: '100%', maxWidth: 560, border: '1px solid var(--border)', maxHeight: '90vh', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 17, fontWeight: 700 },
  closeBtn: { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', fontSize: 14 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' },
  footer: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 },
  cancelBtn: { padding: '9px 20px', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', cursor: 'pointer' },
  submitBtn: { padding: '9px 24px', background: 'var(--accent-primary)', color: '#fff', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  successBanner: { background: 'rgba(34,197,94,0.12)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13 },
  errorBanner: { background: 'rgba(240,82,82,0.12)', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13 },
};
