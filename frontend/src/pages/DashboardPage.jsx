import { useDashboardStats } from '../hooks/useOrders';

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#06b6d4', delivered: '#10b981', cancelled: '#ef4444'
};

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14, padding: '24px 28px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.07)', borderTop: `4px solid ${color}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
    }}>
      <div>
        <p style={{ margin: 0, fontSize: 13, color: '#64748b', fontWeight: 500, marginBottom: 8 }}>{label}</p>
        <p style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>{value}</p>
        {sub && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#94a3b8' }}>{sub}</p>}
      </div>
      <div style={{ width: 52, height: 52, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
        {icon}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: '#94a3b8', fontSize: 15 }}>
      Loading dashboard...
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>Dashboard</h1>
        <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>Welcome back! Here's what's happening.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 28 }}>
        <StatCard label="Total Orders" value={stats?.total_orders || 0} icon="📦" color="#3b82f6" sub="All time" />
        <StatCard label="This Month" value={stats?.orders_this_month || 0} icon="📅" color="#8b5cf6" sub="Last 30 days" />
        <StatCard label="Pending" value={stats?.pending_orders || 0} icon="⏳" color="#f59e0b" sub="Needs attention" />
        <StatCard label="Revenue" value={`₹${(stats?.revenue_this_month || 0).toLocaleString('en-IN')}`} icon="💰" color="#10b981" sub="This month" />
      </div>

      {/* Orders by Status */}
      <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Orders by Status</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {(stats?.by_status || []).map(({ status, count }) => (
            <div key={status} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px',
              background: `${STATUS_COLORS[status]}10`, borderRadius: 12,
              border: `1px solid ${STATUS_COLORS[status]}30`, minWidth: 130
            }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[status], flexShrink: 0 }} />
              <div>
                <div style={{ textTransform: 'capitalize', fontSize: 13, color: '#374151', fontWeight: 600 }}>{status}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: STATUS_COLORS[status], lineHeight: 1.2 }}>{count}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}