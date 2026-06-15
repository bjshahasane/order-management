import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/orders', label: 'Orders', icon: '📦' },
  { to: '/products', label: 'Products', icon: '🏷️' },
  { to: '/customers', label: 'Customers', icon: '👥' },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const SW = collapsed ? 72 : 220;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Inter', system-ui, sans-serif", background: '#f1f5f9' }}>
      {/* Sidebar */}
      <aside style={{
        width: SW, minWidth: SW, background: '#0f172a', color: '#fff',
        display: 'flex', flexDirection: 'column', height: '100vh',
        position: 'sticky', top: 0, transition: 'width 0.2s, min-width 0.2s', overflow: 'hidden', flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{ padding: collapsed ? '20px 0' : '20px 20px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', minHeight: 64 }}>
          {!collapsed && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 22 }}>⚡</span>
            <span style={{ fontWeight: 800, fontSize: 17, color: '#38bdf8', letterSpacing: '-0.3px' }}>OrderFlow</span>
          </div>}
          {collapsed && <span style={{ fontSize: 22 }}>⚡</span>}
          {!collapsed && (
            <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>‹</button>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {navItems.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: collapsed ? '12px 0' : '11px 20px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                textDecoration: 'none',
                color: isActive ? '#38bdf8' : '#94a3b8',
                background: isActive ? 'rgba(56,189,248,0.08)' : 'transparent',
                borderLeft: collapsed ? 'none' : (isActive ? '3px solid #38bdf8' : '3px solid transparent'),
                borderRight: collapsed ? (isActive ? '3px solid #38bdf8' : '3px solid transparent') : 'none',
                transition: 'all 0.15s', fontSize: 14, fontWeight: 500,
              })}>
              <span style={{ fontSize: 19, flexShrink: 0 }}>{icon}</span>
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button onClick={() => setCollapsed(false)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 18, padding: '12px 0', textAlign: 'center' }}>›</button>
        )}

        {/* User */}
        <div style={{ padding: collapsed ? '16px 0' : '16px 20px', borderTop: '1px solid #1e293b', display: 'flex', flexDirection: 'column', alignItems: collapsed ? 'center' : 'flex-start', gap: 10 }}>
          {!collapsed && user && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{user.first_name || user.username}</div>
              <div style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize', marginTop: 2 }}>{user.role}</div>
            </div>
          )}
          <button onClick={handleLogout} title="Sign out" style={{
            width: collapsed ? 40 : '100%', height: 36, background: '#ef4444', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: collapsed ? 16 : 13, fontWeight: 600
          }}>
            {collapsed ? '↩' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header */}
        <header style={{
          background: '#fff', borderBottom: '1px solid #e2e8f0',
          height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', position: 'sticky', top: 0, zIndex: 10,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
        }}>
          <div style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>
                {(user.first_name || user.username || '?')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{user.first_name || user.username}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' }}>{user.role}</div>
              </div>
            </div>
          )}
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '28px 32px', maxWidth: 1400, width: '100%', boxSizing: 'border-box' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}