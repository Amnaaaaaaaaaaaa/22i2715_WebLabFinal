import React, { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';

const CATEGORIES = ['smartphones','laptops','fragrances','skincare','groceries','home-decoration','furniture','tops','womens-dresses','womens-shoes','mens-shirts','mens-shoes','mens-watches','womens-watches','womens-bags','womens-jewellery','sunglasses','automotive','motorcycle','lighting','electronics','sports','other'];
const AVAILABILITY_OPTIONS = ['In Stock', 'Out of Stock', 'Pre Order', 'Discontinued'];
const COLORS_LIST = ['Black','White','Red','Blue','Green','Yellow','Orange','Purple','Pink','Grey','Brown','Silver','Gold','Navy','Beige'];

export default function AddProduct() {
  const { id } = useParams();
  const { productList, addProduct, editProduct } = useDashboard();
  const navigate = useNavigate();
  const existing = id ? productList.find(p => String(p.id) === String(id)) : null;
  const isEdit = !!existing;
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title:        existing?.title || '',
    category:     existing?.category || '',
    brand:        existing?.brand || '',
    color:        existing?.color || '',
    weight:       existing?.weight || '',
    length:       existing?.length || '',
    width:        existing?.width || '',
    description:  existing?.description || '',
    stock:        existing?.stock || '',
    price:        existing?.price || '',
    availability: existing?.availability || 'In Stock',
    imageUrl:     existing?.thumbnail || '',
  });

  const [imagePreview, setImagePreview] = useState(existing?.thumbnail || '');
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  // Image file picker → convert to base64 preview
  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
      set('imageUrl', ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const required = { title:'Product Name', category:'Category', brand:'Brand', color:'Color', weight:'Weight', length:'Length', width:'Width', description:'Description', stock:'Stock Quantity', price:'Price', availability:'Availability Status', imageUrl:'Product Image' };
    const errs = {};
    Object.entries(required).forEach(([k, label]) => {
      if (!String(form[k]).trim()) errs[k] = `${label} is required`;
    });
    if (form.price && isNaN(parseFloat(form.price))) errs.price = 'Must be a valid number';
    if (form.stock && isNaN(parseInt(form.stock)))   errs.stock = 'Must be a valid number';
    if (form.weight && isNaN(parseFloat(form.weight))) errs.weight = 'Must be a valid number';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setApiError('');
    try {
      const payload = {
        title:       form.title,
        category:    form.category,
        brand:       form.brand,
        color:       form.color,
        weight:      parseFloat(form.weight),
        length:      parseFloat(form.length),
        width:       parseFloat(form.width),
        description: form.description,
        stock:       parseInt(form.stock),
        price:       parseFloat(form.price),
        availability: form.availability,
        thumbnail:   form.imageUrl,
      };
      const url    = isEdit ? `https://dummyjson.com/products/${existing.id}` : 'https://dummyjson.com/products/add';
      const method = isEdit ? 'PUT' : 'POST';
      const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data   = await res.json();
      if (isEdit) {
        editProduct({ ...existing, ...payload });
      } else {
        addProduct({ ...data, ...payload, id: data.id || Date.now(), rating: 0 });
      }
      setSuccess(true);
      setTimeout(() => navigate('/products'), 1600);
    } catch {
      setApiError('API request failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.topBar}>
        <button onClick={() => navigate(-1)} style={S.backBtn}>← Back</button>
        <div>
          <h1 style={S.title}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p style={S.sub}>{isEdit ? `Editing: ${existing?.title}` : 'All fields are required — fill in complete product details'}</p>
        </div>
      </div>

      {success   && <div style={S.successBanner}>✓ Product {isEdit ? 'updated' : 'added'} successfully! Redirecting to Products…</div>}
      {apiError  && <div style={S.errorBanner}>{apiError}</div>}
      {Object.keys(errors).length > 0 && <div style={S.errorBanner}>⚠ Please fill in all required fields highlighted below.</div>}

      <form onSubmit={handleSubmit} noValidate>

        {/* ── SECTION 1: Basic Info ── */}
        <div style={S.card}>
          <SectionTitle icon="📦" label="Basic Information" />
          <div style={S.grid2}>
            <Field label="Product Name" value={form.title} onChange={v => set('title',v)} placeholder="e.g. Wireless Noise-Cancelling Headphones" error={errors.title} />
            <Field label="Brand" value={form.brand} onChange={v => set('brand',v)} placeholder="e.g. Sony, Apple, Samsung" error={errors.brand} />
            <SelectField label="Category" value={form.category} onChange={v => set('category',v)} options={CATEGORIES} error={errors.category} />
            <SelectField label="Color" value={form.color} onChange={v => set('color',v)} options={COLORS_LIST} error={errors.color} />
          </div>
          <Field label="Description" value={form.description} onChange={v => set('description',v)} placeholder="Describe the product in detail — features, use-case, highlights…" textarea error={errors.description} />
        </div>

        {/* ── SECTION 2: Dimensions ── */}
        <div style={S.card}>
          <SectionTitle icon="📐" label="Dimensions & Weight" />
          <div style={S.grid3}>
            <Field label="Weight (kg)" value={form.weight} onChange={v => set('weight',v)} placeholder="e.g. 0.35" type="number" error={errors.weight} />
            <Field label="Length (cm)" value={form.length} onChange={v => set('length',v)} placeholder="e.g. 20" type="number" error={errors.length} />
            <Field label="Width (cm)"  value={form.width}  onChange={v => set('width',v)}  placeholder="e.g. 15" type="number" error={errors.width} />
          </div>
        </div>

        {/* ── SECTION 3: Pricing & Inventory ── */}
        <div style={S.card}>
          <SectionTitle icon="💰" label="Pricing & Inventory" />
          <div style={S.grid3}>
            <Field label="Price (USD)" value={form.price} onChange={v => set('price',v)} placeholder="e.g. 299.99" type="number" error={errors.price} />
            <Field label="Stock Quantity" value={form.stock} onChange={v => set('stock',v)} placeholder="e.g. 50" type="number" error={errors.stock} />
            <SelectField label="Availability Status" value={form.availability} onChange={v => set('availability',v)} options={AVAILABILITY_OPTIONS} error={errors.availability} />
          </div>
        </div>

        {/* ── SECTION 4: Product Image ── */}
        <div style={S.card}>
          <SectionTitle icon="🖼️" label="Product Image" />
          <div style={S.imageSection}>
            {/* Preview box */}
            <div style={{ ...S.imagePreviewBox, borderColor: errors.imageUrl ? 'var(--accent-red)' : imagePreview ? 'var(--accent-primary)' : 'var(--border)' }}>
              {imagePreview
                ? <img src={imagePreview} alt="preview" style={S.previewImg} onError={() => setImagePreview('')} />
                : <div style={S.imagePlaceholder}><span style={{ fontSize: 36 }}>📷</span><span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>No image selected</span></div>
              }
            </div>

            <div style={S.imageControls}>
              {/* Upload file */}
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImageFile} style={{ display: 'none' }} />
              <button type="button" onClick={() => fileRef.current.click()} style={S.uploadBtn}>
                📁 Upload from Device
              </button>

              <div style={S.orDivider}><span>or paste image URL</span></div>

              {/* URL input */}
              <div>
                <label style={S.fieldLabel}>Image URL</label>
                <input
                  type="url"
                  value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                  onChange={e => { set('imageUrl', e.target.value); setImagePreview(e.target.value); }}
                  placeholder="https://example.com/product-image.jpg"
                  style={{ ...S.input, borderColor: errors.imageUrl ? 'var(--accent-red)' : 'var(--border)' }}
                />
              </div>

              {imagePreview && (
                <button type="button" onClick={() => { setImagePreview(''); set('imageUrl',''); }} style={S.removeImgBtn}>
                  ✕ Remove Image
                </button>
              )}
              {errors.imageUrl && <span style={S.errorText}>{errors.imageUrl}</span>}
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div style={S.footer}>
          <button type="button" onClick={() => navigate(-1)} style={S.cancelBtn}>Cancel</button>
          <button type="submit" disabled={loading} style={S.submitBtn}>
            {loading ? '⏳ Saving…' : isEdit ? '✓ Save Changes' : '+ Add Product'}
          </button>
        </div>
      </form>

      {/* API badge */}
      <div style={S.apiInfo}>
        <span style={S.apiLabel}>API</span>
        <span style={S.apiUrl}>{isEdit ? `PUT https://dummyjson.com/products/${existing?.id}` : 'POST https://dummyjson.com/products/add'}</span>
      </div>
    </div>
  );
}

/* ── Sub-components ── */
function SectionTitle({ icon, label }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, paddingBottom:10, borderBottom:'1px solid var(--border)' }}>
      <span style={{ fontSize:16 }}>{icon}</span>
      <span style={{ fontSize:12, fontWeight:700, color:'var(--accent-primary)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{label}</span>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type='text', textarea, error }) {
  const base = { width:'100%', background:'var(--bg-base)', border:`1px solid ${error ? 'var(--accent-red)' : 'var(--border)'}`, borderRadius:8, padding:'10px 14px', color:'var(--text-primary)', fontSize:13, resize: textarea ? 'vertical' : undefined, minHeight: textarea ? 100 : undefined, transition:'border var(--transition)' };
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color: error ? 'var(--accent-red)' : 'var(--text-secondary)', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.07em' }}>
        {label} <span style={{ color:'var(--accent-red)' }}>*</span>
      </label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={base} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={base} />
      }
      {error && <span style={{ fontSize:11, color:'var(--accent-red)', marginTop:4, display:'block' }}>{error}</span>}
    </div>
  );
}

function SelectField({ label, value, onChange, options, error }) {
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color: error ? 'var(--accent-red)' : 'var(--text-secondary)', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.07em' }}>
        {label} <span style={{ color:'var(--accent-red)' }}>*</span>
      </label>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width:'100%', background:'var(--bg-base)', border:`1px solid ${error ? 'var(--accent-red)' : 'var(--border)'}`, borderRadius:8, padding:'10px 14px', color: value ? 'var(--text-primary)' : 'var(--text-muted)', fontSize:13, cursor:'pointer' }}>
        <option value="">— Select {label} —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <span style={{ fontSize:11, color:'var(--accent-red)', marginTop:4, display:'block' }}>{error}</span>}
    </div>
  );
}

/* ── Styles ── */
const S = {
  page:          { padding:'28px 32px', maxWidth:860, margin:'0 auto' },
  topBar:        { display:'flex', alignItems:'flex-start', gap:16, marginBottom:24 },
  backBtn:       { background:'var(--bg-card)', border:'1px solid var(--border)', color:'var(--text-secondary)', borderRadius:8, padding:'8px 14px', cursor:'pointer', fontSize:12, fontWeight:500, marginTop:4, flexShrink:0 },
  title:         { fontSize:22, fontWeight:700, marginBottom:4 },
  sub:           { color:'var(--text-secondary)', fontSize:13 },
  successBanner: { background:'rgba(34,197,94,0.1)', border:'1px solid var(--accent-green)', color:'var(--accent-green)', padding:'12px 16px', borderRadius:8, marginBottom:20, fontSize:13, fontWeight:500 },
  errorBanner:   { background:'rgba(240,82,82,0.1)', border:'1px solid var(--accent-red)', color:'var(--accent-red)', padding:'12px 16px', borderRadius:8, marginBottom:20, fontSize:13 },
  card:          { background:'var(--bg-card)', borderRadius:'var(--radius-lg)', border:'1px solid var(--border)', padding:24, marginBottom:16 },
  grid2:         { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 20px' },
  grid3:         { display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'0 20px' },
  imageSection:  { display:'flex', gap:24, alignItems:'flex-start' },
  imagePreviewBox: { width:200, height:200, borderRadius:12, border:'2px dashed var(--border)', overflow:'hidden', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-base)', transition:'border-color 0.2s' },
  previewImg:    { width:'100%', height:'100%', objectFit:'cover' },
  imagePlaceholder: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%' },
  imageControls: { flex:1, display:'flex', flexDirection:'column', gap:10 },
  uploadBtn:     { padding:'10px 18px', background:'rgba(79,142,247,0.12)', color:'var(--accent-primary)', border:'1px solid rgba(79,142,247,0.3)', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer', textAlign:'center' },
  orDivider:     { display:'flex', alignItems:'center', gap:8, color:'var(--text-muted)', fontSize:11, margin:'2px 0' },
  fieldLabel:    { display:'block', fontSize:11, fontWeight:600, color:'var(--text-secondary)', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.07em' },
  input:         { width:'100%', background:'var(--bg-base)', border:'1px solid var(--border)', borderRadius:8, padding:'10px 14px', color:'var(--text-primary)', fontSize:13 },
  removeImgBtn:  { background:'rgba(240,82,82,0.1)', color:'var(--accent-red)', border:'1px solid rgba(240,82,82,0.25)', borderRadius:6, padding:'6px 12px', fontSize:12, cursor:'pointer', width:'fit-content' },
  errorText:     { fontSize:11, color:'var(--accent-red)' },
  footer:        { display:'flex', gap:12, justifyContent:'flex-end', paddingTop:4, marginBottom:16 },
  cancelBtn:     { padding:'11px 26px', background:'var(--bg-elevated)', color:'var(--text-secondary)', borderRadius:8, fontSize:13, fontWeight:500, border:'1px solid var(--border)', cursor:'pointer' },
  submitBtn:     { padding:'11px 32px', background:'var(--accent-primary)', color:'#fff', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' },
  apiInfo:       { display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'var(--bg-surface)', borderRadius:8, border:'1px solid var(--border)', marginBottom:20 },
  apiLabel:      { fontSize:10, fontWeight:700, background:'var(--accent-secondary)', color:'#fff', padding:'2px 7px', borderRadius:3, letterSpacing:'0.05em' },
  apiUrl:        { fontSize:12, fontFamily:'var(--font-mono)', color:'var(--text-secondary)' },
};
