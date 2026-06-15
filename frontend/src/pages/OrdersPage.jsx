import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useOrders, useDeleteOrder, useUpdateOrder, useCreateOrder } from '../hooks/useOrders';
import { ordersAPI, productsAPI } from '../services/api';

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#06b6d4', delivered: '#10b981', cancelled: '#ef4444'
};
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

function OrderModal({ order, onClose, onCreate, onUpdate }) {
  const isEdit = !!order;
  const [form, setForm] = useState({
    customer: order?.customer || '',
    status: order?.status || 'pending',
    payment_status: order?.payment_status || 'unpaid',
    shipping_address: order?.shipping_address || '',
    notes: order?.notes || '',
    items: order?.items || [{ product: '', quantity: 1, unit_price: '' }],
  });

  const { data: customersData } = useQuery({ queryKey: ['customers'], queryFn: () => ordersAPI.getCustomers().then(r => r.data) });
  const { data: productsData } = useQuery({ queryKey: ['products-all'], queryFn: () => productsAPI.getAll().then(r => r.data) });
  const customers = customersData?.results || [];
  const products = productsData?.results || [];

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { product: '', quantity: 1, unit_price: '' }] }));
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const updateItem = (i, key, value) => setForm(f => ({
    ...f, items: f.items.map((item, idx) => {
      if (idx !== i) return item;
      const updated = { ...item, [key]: value };
      if (key === 'product') {
        const product = products.find(p => p.id === parseInt(value));
        if (product) updated.unit_price = product.price;
      }
      return updated;
    })
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit) await onUpdate({ id: order.id, data: form });
    else await onCreate(form);
    onClose();
  };

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', background: '#fff', color: '#1e293b' };
  const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{isEdit ? 'Edit Order' : 'New Order'}</h2>
          <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 32, height: 32, fontSize: 18, cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Customer</label>
            <select value={form.customer} onChange={e => setForm(f => ({ ...f, customer: e.target.value }))} required style={inputStyle}>
              <option value="">Select customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={inputStyle}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Payment</label>
              <select value={form.payment_status} onChange={e => setForm(f => ({ ...f, payment_status: e.target.value }))} style={inputStyle}>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Shipping Address</label>
            <textarea value={form.shipping_address} onChange={e => setForm(f => ({ ...f, shipping_address: e.target.value }))}
              rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Order Items</label>
              <button type="button" onClick={addItem} style={{ fontSize: 13, color: '#0ea5e9', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontWeight: 600 }}>+ Add Item</button>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 10, padding: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 80px 100px 32px', gap: 8, marginBottom: 8 }}>
                {['Product', 'Qty', 'Price', ''].map(h => <div key={h} style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>{h}</div>)}
              </div>
              {form.items.map((item, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 80px 100px 32px', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                  <select value={item.product} onChange={e => updateItem(i, 'product', e.target.value)} required style={{ ...inputStyle, padding: '8px 10px' }}>
                    <option value="">Select</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required style={{ ...inputStyle, padding: '8px 10px' }} />
                  <input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} required style={{ ...inputStyle, padding: '8px 10px' }} />
                  {form.items.length > 1
                    ? <button type="button" onClick={() => removeItem(i)} style={{ background: '#fee2e2', border: 'none', borderRadius: 6, color: '#ef4444', cursor: 'pointer', height: 34, fontSize: 16 }}>✕</button>
                    : <div />}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', background: '#f1f5f9', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600, color: '#475569' }}>Cancel</button>
            <button type="submit" style={{ flex: 2, padding: '11px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 700 }}>
              {isEdit ? 'Save Changes' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);

  const { data, isLoading } = useOrders({ search, status: statusFilter, page });
  const deleteOrder = useDeleteOrder();
  const updateOrder = useUpdateOrder();
  const createOrder = useCreateOrder();
  const orders = data?.results || [];
  const totalPages = Math.ceil((data?.count || 0) / 20);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>Orders</h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>{data?.count || 0} total orders</p>
        </div>
        <button onClick={() => setModal('create')} style={{ padding: '10px 20px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(14,165,233,0.3)' }}>
          + New Order
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by order #, customer..."
          style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, minWidth: 280, outline: 'none', background: '#fff' }} />
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, outline: 'none', background: '#fff', color: '#374151' }}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: 80, textAlign: 'center', color: '#94a3b8', fontSize: 15 }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: 80, textAlign: 'center', color: '#94a3b8', fontSize: 15 }}>No orders found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Order #', 'Customer', 'Items', 'Amount', 'Status', 'Payment', 'Date', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1.5px solid #f1f5f9' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order, i) => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f8fafc', background: '#fff', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#0f172a', fontSize: 14 }}>{order.order_number}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, color: '#374151', fontWeight: 500 }}>{order.customer_name}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, color: '#64748b' }}>{order.total_items}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, fontWeight: 700, color: '#0f172a' }}>₹{parseFloat(order.total_amount || 0).toLocaleString('en-IN')}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <select value={order.status} onChange={e => updateOrder.mutate({ id: order.id, data: { status: e.target.value, items: order.items } })}
                      style={{ padding: '5px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: `${STATUS_COLORS[order.status]}15`, color: STATUS_COLORS[order.status], border: `1.5px solid ${STATUS_COLORS[order.status]}40`, cursor: 'pointer', outline: 'none' }}>
                      {STATUSES.map(s => <option key={s} value={s} style={{ color: '#1e293b', background: '#fff' }}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: order.payment_status === 'paid' ? '#dcfce7' : '#fef3c7', color: order.payment_status === 'paid' ? '#16a34a' : '#d97706' }}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', fontSize: 13, color: '#94a3b8' }}>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => setModal(order)} style={{ background: '#f0f9ff', border: 'none', borderRadius: 7, padding: '6px 10px', cursor: 'pointer', color: '#0ea5e9', fontSize: 13, fontWeight: 600 }}>✏️ Edit</button>
                      <button onClick={() => { if (window.confirm('Delete this order?')) deleteOrder.mutate(order.id); }}
                        style={{ background: '#fef2f2', border: 'none', borderRadius: 7, padding: '6px 10px', cursor: 'pointer', color: '#ef4444', fontSize: 13, fontWeight: 600 }}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} style={{ width: 38, height: 38, borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14, background: p === page ? '#0ea5e9' : '#fff', color: p === page ? '#fff' : '#64748b', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>{p}</button>
          ))}
        </div>
      )}

      {modal && (
        <OrderModal
          order={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onCreate={(data) => createOrder.mutateAsync(data)}
          onUpdate={(data) => updateOrder.mutateAsync(data)}
        />
      )}
    </div>
  );
}