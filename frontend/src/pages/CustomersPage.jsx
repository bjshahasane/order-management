import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersAPI } from '../services/api';

const EMPTY_FORM = { name: '', email: '', phone: '', address: '', city: '' };

function CustomerModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState(customer || EMPTY_FORM);
  const isEdit = !!customer;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form);
    onClose();
  };

  const inputStyle = { width: '100%', padding: '9px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', background: '#fff' };
  const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>
          <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 32, height: 32, fontSize: 18, cursor: 'pointer', color: '#64748b' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ gridColumn: '1/-1', marginBottom: 2 }}>
              <label style={labelStyle}>Full Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required style={inputStyle} />
            </div>
            <div style={{ gridColumn: '1/-1', marginBottom: 2 }}>
              <label style={labelStyle}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required style={inputStyle} />
            </div>
            <div style={{ marginBottom: 2 }}>
              <label style={labelStyle}>Phone</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ marginBottom: 2 }}>
              <label style={labelStyle}>City</label>
              <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ gridColumn: '1/-1', marginBottom: 2 }}>
              <label style={labelStyle}>Address</label>
              <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', background: '#f1f5f9', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600, color: '#475569' }}>Cancel</button>
            <button type="submit" style={{ flex: 2, padding: '11px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 700 }}>
              {isEdit ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['customers', search],
    queryFn: () => ordersAPI.getCustomers({ search }).then(r => r.data)
  });

  const createCustomer = useMutation({
    mutationFn: ordersAPI.createCustomer,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customers'] })
  });

  const customers = data?.results || [];

  const handleSave = async (form) => {
    await createCustomer.mutateAsync(form);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>Customers</h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>{data?.count || 0} customers</p>
        </div>
        <button onClick={() => setModal('create')} style={{ padding: '10px 20px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(14,165,233,0.3)' }}>
          + Add Customer
        </button>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..."
        style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, minWidth: 300, marginBottom: 24, outline: 'none', background: '#fff' }} />

      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: 80, textAlign: 'center', color: '#94a3b8', fontSize: 15 }}>Loading...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Name', 'Email', 'Phone', 'City', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1.5px solid #f1f5f9' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: 80, textAlign: 'center', color: '#94a3b8', fontSize: 15 }}>No customers found</td></tr>
              ) : customers.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f8fafc', background: '#fff', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#0f172a', fontSize: 14 }}>{c.name}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, color: '#475569' }}>{c.email}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, color: '#475569' }}>{c.phone || '—'}</td>
                  <td style={{ padding: '14px 18px', fontSize: 14, color: '#475569' }}>{c.city || '—'}</td>
                  <td style={{ padding: '14px 18px', fontSize: 13, color: '#94a3b8' }}>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <button onClick={() => setModal(c)} style={{ background: '#f0f9ff', border: 'none', borderRadius: 7, padding: '6px 12px', cursor: 'pointer', color: '#0ea5e9', fontSize: 13, fontWeight: 600 }}>✏️ Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <CustomerModal
          customer={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}