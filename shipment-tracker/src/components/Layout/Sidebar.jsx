import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation()

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/shipment/create', icon: '📦', label: 'New Shipment' },
    { path: '/shipment/ST-DEL-BOM-001/tracking', icon: '📍', label: 'Live Tracking' },
    { path: '/alerts', icon: '🔔', label: 'Alerts' }
  ]

  return (
    <div style={{
      width: collapsed ? '64px' : '240px',
      height: '100vh',
      background: 'white',
      borderRight: '1px solid #e2e8f0',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 100,
      transition: 'width 0.3s ease',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Logo + Collapse Button */}
      <div style={{
        padding: collapsed ? '16px 12px' : '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid #e2e8f0',
        minHeight: '64px'
      }}>
        {!collapsed && (
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              borderRadius: '10px', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', flexShrink: 0
            }}>🚚</div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>ShipTrack</div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>Logistics</div>
            </div>
          </Link>
        )}
        {collapsed && (
          <div style={{
            width: '36px', height: '36px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            borderRadius: '10px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '18px'
          }}>🚚</div>
        )}
        
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: 'none', border: 'none',
            cursor: 'pointer', fontSize: '18px',
            color: '#94a3b8', padding: '4px',
            borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          onMouseEnter={e => e.target.style.background = '#f1f5f9'}
          onMouseLeave={e => e.target.style.background = 'none'}
        >
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      {/* Menu Items */}
      <nav style={{ flex: 1, padding: collapsed ? '12px 8px' : '12px 10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {menuItems.map((item, i) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path.split('/tracking')[0]))
          
          return (
            <Link
              key={i}
              to={item.path}
              title={collapsed ? item.label : ''}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: collapsed ? '0' : '10px',
                padding: collapsed ? '10px' : '10px 14px',
                borderRadius: '10px',
                textDecoration: 'none',
                color: isActive ? '#3b82f6' : '#64748b',
                background: isActive ? '#eff6ff' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                fontSize: '14px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={e => { if (!isActive) e.target.style.background = '#f1f5f9' }}
              onMouseLeave={e => { if (!isActive) e.target.style.background = isActive ? '#eff6ff' : 'transparent' }}
            >
              <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && isActive && (
                <span style={{ marginLeft: 'auto', width: '4px', height: '4px', background: '#3b82f6', borderRadius: '50%' }} />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: collapsed ? '12px' : '12px 16px',
        borderTop: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        gap: collapsed ? '0' : '10px',
        justifyContent: collapsed ? 'center' : 'flex-start'
      }}>
        <div style={{
          width: '32px', height: '32px',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          borderRadius: '50%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: '12px', fontWeight: 700,
          flexShrink: 0
        }}>AK</div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>Admin</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Manager</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sidebar