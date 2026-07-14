import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⬛', exact: true },
  { to: '/devices', label: 'Devices', icon: '💡' },
  { to: '/rooms', label: 'Rooms', icon: '🏠' },
  { to: '/scenes', label: 'Scenes', icon: '🎬' },
  { to: '/locks', label: 'Smart Locks', icon: '🔐' },
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/activity', label: 'Activity Log', icon: '📋' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { connected, liveAlerts, clearAlert } = useSocket();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '240px' : '64px',
        minWidth: sidebarOpen ? '240px' : '64px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s, min-width 0.25s',
        overflow: 'hidden',
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>🏠</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>SmartNest</div>
              <div style={{ fontSize: '10px', color: 'var(--brand)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Automation Platform</div>
            </div>
          )}
        </div>

        {/* Connection status */}
        {sidebarOpen && (
          <div style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: connected ? 'var(--brand)' : 'var(--danger)', boxShadow: connected ? '0 0 6px rgba(16,185,129,0.6)' : 'none' }} />
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{connected ? 'Live' : 'Offline'}</span>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 16px',
                margin: '2px 8px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontSize: '13px',
                fontWeight: 500,
                color: isActive ? 'var(--brand)' : 'var(--text-secondary)',
                background: isActive ? 'var(--brand-dim)' : 'transparent',
                border: isActive ? '1px solid var(--border-accent)' : '1px solid transparent',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              })}
            >
              <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 16px' }}>
          {sidebarOpen ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>{user?.avatar || '👤'}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
              <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '16px', padding: '2px' }} title="Logout">↩</button>
            </div>
          ) : (
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '18px', width: '100%' }} title="Logout">↩</button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '20px', padding: '4px', borderRadius: '6px' }}>☰</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            {liveAlerts.length > 0 && (
              <div style={{ position: 'relative' }}>
                <span style={{ background: 'var(--danger)', color: 'white', borderRadius: '10px', fontSize: '11px', padding: '2px 7px', fontWeight: 600 }}>
                  {liveAlerts.length} Alert{liveAlerts.length > 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Live alert toasts */}
        {liveAlerts.length > 0 && (
          <div style={{ position: 'fixed', top: '64px', right: '16px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {liveAlerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="animate-fade-in" style={{
                background: alert.severity === 'critical' ? '#1a0a0a' : '#1a1400',
                border: `1px solid ${alert.severity === 'critical' ? 'var(--danger)' : 'var(--warning)'}`,
                borderRadius: '10px', padding: '10px 14px', maxWidth: '300px',
                display: 'flex', alignItems: 'flex-start', gap: '8px',
              }}>
                <span style={{ fontSize: '14px', flexShrink: 0 }}>{alert.severity === 'critical' ? '🔴' : '⚠️'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: alert.severity === 'critical' ? 'var(--danger)' : 'var(--warning)' }}>{alert.type}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{alert.message}</div>
                </div>
                <button onClick={() => clearAlert(alert.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '14px' }}>✕</button>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
