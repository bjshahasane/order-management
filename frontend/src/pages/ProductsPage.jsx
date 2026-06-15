import { useState } from 'react';
import { useProducts, useCategories, useDeleteProduct, useCreateProduct, useUpdateProduct } from '../hooks/useProducts';

const EMPTY_FORM = { name: '', sku: '', description: '', category: '', price: '', cost_price: '', stock_quantity: '', low_stock_threshold: 10, is_active: true };

function ProductModal({ product, categories, onClose, onCreate, onUpdate }) {
  const [form, setForm] = useState(product || EMPTY_FORM);
  const isEdit = !!product;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit) await onUpdate({ id: product.id, data: form });
    else await onCreate(form);
    onClose();
  };

  const field = (label, key, type = 'text', required = true) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{label}</label>
      <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required={required}
        style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1e293b' }}>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          {field('Product Name', 'name')}
          {field('SKU', 'sku')}
          {field('Description', 'description', 'text', false)}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, outline: 'none', background: '#fff' }}>
              <option value="">Select category</option>
              {(categories || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {field('Price (₹)', 'price', 'number')}
          {field('Cost Price (₹)', 'cost_price', 'number')}
          {field('Stock Quantity', 'stock_quantity', 'number')}
          {field('Low Stock Threshold', 'low_stock_threshold', 'number', false)}
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '10px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
              {isEdit ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | product object
  const { data, isLoading } = useProducts({ search, category });
  const { data: cats } = useCategories();
  const deleteProduct = useDeleteProduct();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const products = data?.results || [];
  const categories = cats?.results || cats || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Products</h1>
        <button onClick={() => setModal('create')} style={{ padding: '8px 16px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          + Add Product
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
          style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, minWidth: 240, outline: 'none' }} />
        <select value={category} onChange={e => setCategory(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff', outline: 'none' }}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {isLoading ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading...</div>
        ) : products.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: '#94a3b8' }}>No products found</div>
        ) : products.map(product => (
          <div key={product.id} style={{
            background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: product.is_low_stock ? '2px solid #fbbf24' : '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#1e293b' }}>{product.name}</h3>
              {product.is_low_stock && <span style={{ fontSize: 11, background: '#fef3c7', color: '#d97706', padding: '2px 8px', borderRadius: 8, fontWeight: 600 }}>Low Stock</span>}
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: '#94a3b8' }}>SKU: {product.sku}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>₹{parseFloat(product.price).toLocaleString('en-IN')}</span>
              <span style={{ fontSize: 13, color: product.stock_quantity > 0 ? '#16a34a' : '#dc2626' }}>{product.stock_quantity} in stock</span>
            </div>
            <div style={{ paddingTop: 12, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#64748b' }}>{product.category_name}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setModal(product)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0ea5e9', fontSize: 14 }}>✏️ Edit</button>
                <button onClick={() => { if (window.confirm('Delete product?')) deleteProduct.mutate(product.id); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 14 }}>🗑️ Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
          onCreate={(data) => createProduct.mutateAsync(data)}
          onUpdate={(data) => updateProduct.mutateAsync(data)}
        />
      )}
    </div>
  );
}