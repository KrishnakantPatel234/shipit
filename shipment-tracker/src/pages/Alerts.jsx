import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.heat'

// ==================== HEATMAP COMPONENT ====================
const HeatmapLayer = ({ points }) => {
  const map = useMap()

  useEffect(() => {
    if (!map || !points || points.length === 0) return

    // Remove old heatmap
    map.eachLayer(layer => {
      if (layer._heatmap === true) {
        map.removeLayer(layer)
      }
    })

    // Prepare heatmap data: [lat, lng, intensity]
    const heatData = points.map(p => [p.lat, p.lng, p.intensity])

    // Create heatmap layer
    const heat = L.heatLayer(heatData, {
      radius: 50,        // Bigger radius for better visibility
      blur: 30,          // More blur for smoother look
      maxZoom: 12,
      max: 1.0,
      minOpacity: 0.3,
      gradient: {
        0.0: '#10b981',   // Green - Low
        0.25: '#84cc16',  // Light green
        0.5: '#f59e0b',   // Yellow - Medium
        0.75: '#f97316',  // Orange - High
        1.0: '#ef4444'    // Red - Critical
      }
    })

    heat._heatmap = true
    heat.addTo(map)

    // Fit map to show all points
    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]))
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 6 })
    }

    return () => {
      if (heat) map.removeLayer(heat)
    }
  }, [points, map])

  return null
}

// ==================== MAIN PAGE ====================
const Alerts = () => {
  const [activeTab, setActiveTab] = useState('all')
  const [alerts, setAlerts] = useState([])
  const [routes, setRoutes] = useState([])
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [heatmapPoints, setHeatmapPoints] = useState([])
  const [showHeatmap, setShowHeatmap] = useState(true)

  useEffect(() => {
    // Load shipments
    const stored = JSON.parse(localStorage.getItem('shipments') || '[]')
    
    // Generate alerts
    const genAlerts = []
    stored.forEach(s => {
      if (s.riskLevel === 'CRITICAL') {
        genAlerts.push({
          id: genAlerts.length + 1, type: 'critical', icon: '🚨',
          title: `Critical - ${s.id}`,
          message: `${s.origin?.split(',')[0] || '?'} → ${s.destination?.split(',')[0] || '?'} critically at risk!`,
          time: 'Just now', shipmentId: s.id,
          affectedRoute: `${s.origin?.split(',')[0] || 'Origin'} → ${s.destination?.split(',')[0] || 'Dest'}`,
          suggestions: ['Reroute immediately', 'Contact driver', 'Notify customer'],
          isRead: false
        })
      }
    })

    // Add demo alerts if none exist
    if (genAlerts.length === 0) {
      const demos = [
        { id: 1, type: 'critical', icon: '🚨', title: 'Cyclone Warning - Mumbai', message: 'Cyclone approaching western coast', time: '5 min ago', shipmentId: 'ST-MUM-PUN-001', affectedRoute: 'Mumbai → Pune', suggestions: ['Reroute via NH-48', 'Delay 6 hours'], isRead: false },
        { id: 2, type: 'high', icon: '⚠️', title: 'Traffic - Delhi Highway', message: 'Accident causing 3-hour delay', time: '15 min ago', shipmentId: 'ST-DEL-JAI-002', affectedRoute: 'Delhi → Jaipur', suggestions: ['Take alternate route'], isRead: false },
        { id: 3, type: 'medium', icon: '🔶', title: 'Port Delay - Chennai', message: 'Cargo clearance delayed', time: '1 hour ago', shipmentId: 'ST-BLR-CHN-003', affectedRoute: 'Bangalore → Chennai', suggestions: ['Process pre-clearance'], isRead: true },
        { id: 4, type: 'critical', icon: '🚨', title: 'Landslide - Kolhapur', message: 'Highway blocked completely', time: '10 min ago', shipmentId: 'ST-MUM-BLR-004', affectedRoute: 'Mumbai → Bangalore', suggestions: ['Coastal detour +120km'], isRead: false },
        { id: 5, type: 'low', icon: 'ℹ️', title: 'Fog Advisory - North', message: 'Dense fog tomorrow morning', time: '2 hours ago', shipmentId: null, affectedRoute: 'Delhi NCR Region', suggestions: ['Depart after 10 AM'], isRead: true }
      ]
      genAlerts.push(...demos)
    }

    setAlerts(genAlerts)
    setRoutes([
      {
        shipmentId: 'ST-DEL-BOM-001',
        currentRoute: 'Delhi → Jaipur → Ahmedabad → Mumbai',
        riskLevel: 'HIGH', riskScore: 78, eta: '28h', distance: '1,432 km',
        alternatives: [
          { route: 'Delhi → Agra → Indore → Mumbai', eta: '26h', distance: '1,520 km', risk: 'LOW', score: 15 },
          { route: 'Delhi → Bhopal → Nagpur → Mumbai', eta: '27h', distance: '1,485 km', risk: 'MEDIUM', score: 35 }
        ]
      }
    ])

    // ==================== GUARANTEED HEATMAP DATA ====================
    // Hardcoded Indian cities with intensities - ALWAYS visible
    const guaranteedPoints = [
      // High risk zones (Red/Orange)
      { lat: 19.0760, lng: 72.8777, intensity: 0.95 },   // Mumbai - Critical
      { lat: 18.5204, lng: 73.8567, intensity: 0.85 },   // Pune - High
      { lat: 21.1702, lng: 72.8311, intensity: 0.90 },   // Surat - Critical
      
      // Medium-High risk zones (Yellow/Orange)
      { lat: 28.6139, lng: 77.2090, intensity: 0.70 },   // Delhi
      { lat: 13.0827, lng: 80.2707, intensity: 0.75 },   // Chennai
      { lat: 22.5726, lng: 88.3639, intensity: 0.65 },   // Kolkata
      
      // Medium risk zones (Yellow)
      { lat: 12.9716, lng: 77.5946, intensity: 0.50 },   // Bangalore
      { lat: 26.9124, lng: 75.7873, intensity: 0.45 },   // Jaipur
      { lat: 23.0225, lng: 72.5714, intensity: 0.55 },   // Ahmedabad
      { lat: 17.3850, lng: 78.4867, intensity: 0.40 },   // Hyderabad
      
      // Low-Medium risk (Green/Yellow)
      { lat: 26.8467, lng: 80.9462, intensity: 0.35 },   // Lucknow
      { lat: 21.1458, lng: 79.0882, intensity: 0.30 },   // Nagpur
      { lat: 23.2599, lng: 77.4126, intensity: 0.25 },   // Bhopal
      { lat: 22.7196, lng: 75.8577, intensity: 0.30 },   // Indore
      
      // Low risk (Green)
      { lat: 9.9312, lng: 76.2673, intensity: 0.15 },    // Kochi
      { lat: 26.1445, lng: 91.7362, intensity: 0.20 },   // Guwahati
      { lat: 30.7333, lng: 76.7794, intensity: 0.10 },   // Chandigarh
      { lat: 25.5941, lng: 85.1376, intensity: 0.15 },   // Patna
      
      // Extra points around hotspots
      { lat: 19.2, lng: 72.9, intensity: 0.80 },
      { lat: 18.6, lng: 73.8, intensity: 0.75 },
      { lat: 21.1, lng: 72.8, intensity: 0.85 },
      { lat: 28.5, lng: 77.1, intensity: 0.65 },
      { lat: 13.1, lng: 80.3, intensity: 0.70 },
    ]

    setHeatmapPoints(guaranteedPoints)
  }, [])

  const getAlertStyles = (type) => {
    switch(type) {
      case 'critical': return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', badge: '#dc2626' }
      case 'high': return { bg: '#fff7ed', border: '#fed7aa', text: '#ea580c', badge: '#ea580c' }
      case 'medium': return { bg: '#fffbeb', border: '#fde68a', text: '#d97706', badge: '#d97706' }
      default: return { bg: '#f0fdf4', border: '#bbf7d0', text: '#16a34a', badge: '#16a34a' }
    }
  }

  const filteredAlerts = activeTab === 'all' ? alerts : alerts.filter(a => a.type === activeTab)
  const unreadCount = alerts.filter(a => !a.isRead).length

  const heatCounts = {
    critical: heatmapPoints.filter(p => p.intensity > 0.75).length,
    high: heatmapPoints.filter(p => p.intensity > 0.5 && p.intensity <= 0.75).length,
    medium: heatmapPoints.filter(p => p.intensity > 0.25 && p.intensity <= 0.5).length,
    low: heatmapPoints.filter(p => p.intensity <= 0.25).length
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>🔔 Alert Center</h1>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '2px 0 0' }}>Risk monitoring & heatmap visualization</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              style={{
                padding: '8px 16px', borderRadius: '20px',
                border: showHeatmap ? '2px solid #ef4444' : '1px solid #e2e8f0',
                background: showHeatmap ? '#fef2f2' : 'white',
                color: showHeatmap ? '#dc2626' : '#64748b',
                fontSize: '12px', fontWeight: 600, cursor: 'pointer'
              }}
            >
              {showHeatmap ? '🔥 Heatmap ON' : '🗺️ Heatmap OFF'}
            </button>
            <div style={{
              padding: '8px 14px', borderRadius: '20px',
              background: unreadCount > 0 ? '#fef2f2' : '#f0fdf4',
              border: `1px solid ${unreadCount > 0 ? '#fecaca' : '#bbf7d0'}`
            }}>
              <span style={{
                display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
                background: unreadCount > 0 ? '#ef4444' : '#10b981',
                marginRight: '6px', animation: unreadCount > 0 ? 'pulse 1.5s infinite' : 'none'
              }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: unreadCount > 0 ? '#dc2626' : '#16a34a' }}>
                {unreadCount > 0 ? `${unreadCount} Active Alerts` : 'All Clear'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
        {[
          { label: 'Total Alerts', value: alerts.length, color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Critical', value: alerts.filter(a => a.type === 'critical').length, color: '#ef4444', bg: '#fef2f2' },
          { label: 'High', value: alerts.filter(a => a.type === 'high').length, color: '#f97316', bg: '#fff7ed' },
          { label: 'Unread', value: unreadCount, color: '#8b5cf6', bg: '#f5f3ff' }
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, padding: '12px 16px', borderRadius: '10px', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>{s.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* ==================== HEATMAP SECTION ==================== */}
      <div style={{
        background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
        overflow: 'hidden', marginBottom: '16px'
      }}>
        <div style={{
          padding: '12px 20px', borderBottom: '1px solid #e2e8f0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            🔥 India Risk Heatmap
          </h2>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            {heatmapPoints.length} data points • {showHeatmap ? 'Live' : 'Paused'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', height: '380px' }}>
          {/* Map */}
          <div style={{ position: 'relative', background: '#f8fafc' }}>
            {showHeatmap ? (
              <MapContainer
                center={[22.5, 79]}
                zoom={5}
                style={{ height: '100%', width: '100%' }}
                zoomControl={true}
                attributionControl={false}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap'
                />
                <HeatmapLayer points={heatmapPoints} />
              </MapContainer>
            ) : (
              <div style={{
                height: '100%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', flexDirection: 'column'
              }}>
                <span style={{ fontSize: '48px' }}>🗺️</span>
                <p style={{ color: '#94a3b8', marginTop: '8px' }}>Heatmap is OFF</p>
                <button onClick={() => setShowHeatmap(true)}
                  style={{ marginTop: '8px', padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
                  🔥 Show Heatmap
                </button>
              </div>
            )}

            {/* Data count badge */}
            <div style={{
              position: 'absolute', bottom: '10px', right: '10px', zIndex: 1000,
              background: 'rgba(0,0,0,0.7)', color: 'white', padding: '6px 12px',
              borderRadius: '8px', fontSize: '11px', fontWeight: 600
            }}>
              {heatmapPoints.length} risk zones mapped
            </div>
          </div>

          {/* Legend */}
          <div style={{
            padding: '16px 20px', borderLeft: '1px solid #e2e8f0',
            display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#334155', margin: 0 }}>
              Risk Intensity
            </h3>

            {[
              { label: 'Critical (75-100%)', color: '#ef4444', count: heatCounts.critical, bg: '#fef2f2' },
              { label: 'High (50-75%)', color: '#f97316', count: heatCounts.high, bg: '#fff7ed' },
              { label: 'Medium (25-50%)', color: '#f59e0b', count: heatCounts.medium, bg: '#fffbeb' },
              { label: 'Low (0-25%)', color: '#10b981', count: heatCounts.low, bg: '#f0fdf4' }
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 10px', borderRadius: '8px', background: item.bg
              }}>
                <div style={{
                  width: '40px', height: '16px', borderRadius: '4px',
                  background: `linear-gradient(to right, ${item.color}, ${item.color}88)`,
                  flexShrink: 0
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '11px', color: '#334155', fontWeight: 500 }}>{item.label}</div>
                </div>
                <span style={{ fontSize: '18px', fontWeight: 700, color: item.color }}>{item.count}</span>
              </div>
            ))}

            <div style={{
              marginTop: '8px', padding: '10px 12px', background: '#f8fafc',
              borderRadius: '8px', fontSize: '11px', color: '#64748b', lineHeight: 1.5
            }}>
              💡 <strong>Red zones</strong> indicate critical risk areas.
              <br />
              Monitor shipments passing through these regions closely.
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: '📋 All', count: alerts.length },
          { key: 'critical', label: '🔴 Critical', count: alerts.filter(a => a.type === 'critical').length },
          { key: 'high', label: '🟠 High', count: alerts.filter(a => a.type === 'high').length },
          { key: 'medium', label: '🟡 Medium', count: alerts.filter(a => a.type === 'medium').length },
          { key: 'low', label: '🟢 Low', count: alerts.filter(a => a.type === 'low').length }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '7px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
              border: activeTab === tab.key ? '2px solid #3b82f6' : '1px solid #e2e8f0',
              background: activeTab === tab.key ? '#eff6ff' : 'white',
              color: activeTab === tab.key ? '#3b82f6' : '#64748b',
              cursor: 'pointer'
            }}>
            {tab.label} <span style={{ opacity: 0.6 }}>({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Alerts + Routes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {/* Alerts */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Live Alerts</h3>
            <button style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>Mark all read</button>
          </div>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {filteredAlerts.map(alert => {
              const s = getAlertStyles(alert.type)
              return (
                <div key={alert.id}
                  onClick={() => setSelectedAlert(selectedAlert?.id === alert.id ? null : alert)}
                  style={{
                    padding: '12px 18px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer',
                    background: selectedAlert?.id === alert.id ? '#f8fafc' : 'white',
                    borderLeft: alert.isRead ? '3px solid transparent' : `3px solid ${s.badge}`,
                    transition: 'all 0.1s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                  onMouseLeave={e => { if (selectedAlert?.id !== alert.id) e.currentTarget.style.background = 'white' }}
                >
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '20px', flexShrink: 0 }}>{alert.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <h4 style={{ fontSize: '13px', fontWeight: 700, color: s.text, margin: 0 }}>
                          {alert.title}
                          {!alert.isRead && <span style={{ display: 'inline-block', width: '5px', height: '5px', background: '#3b82f6', borderRadius: '50%', marginLeft: '5px' }} />}
                        </h4>
                        <span style={{ fontSize: '10px', color: '#94a3b8', whiteSpace: 'nowrap' }}>{alert.time}</span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#64748b', margin: '3px 0' }}>{alert.message}</p>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {alert.shipmentId && (
                          <Link to={`/shipment/${alert.shipmentId}/tracking`} onClick={e => e.stopPropagation()}
                            style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: '#eff6ff', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>
                            📦 {alert.shipmentId}
                          </Link>
                        )}
                        <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: s.bg, color: s.text, fontWeight: 600 }}>
                          {alert.affectedRoute}
                        </span>
                      </div>
                      {selectedAlert?.id === alert.id && alert.suggestions && (
                        <div style={{ marginTop: '8px', padding: '10px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                          <p style={{ fontSize: '11px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>💡 Actions:</p>
                          {alert.suggestions.map((sg, idx) => (
                            <div key={idx} style={{ fontSize: '11px', color: '#475569', padding: '2px 0' }}>
                              <span style={{ color: '#3b82f6', fontWeight: 700 }}>{idx + 1}.</span> {sg}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Routes */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: 0 }}>🛣️ Route Optimization</h3>
          </div>
          <div style={{ padding: '14px', maxHeight: '400px', overflowY: 'auto' }}>
            {routes.map((route, i) => (
              <div key={i} style={{ marginBottom: '16px' }}>
                <div style={{ padding: '12px', borderRadius: '10px', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626' }}>⚠️ Current</span>
                    <span style={{ padding: '2px 8px', borderRadius: '10px', background: '#dc2626', color: 'white', fontSize: '10px', fontWeight: 700 }}>RISK {route.riskScore}%</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#334155', margin: '0 0 2px' }}>{route.currentRoute}</p>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>⏱️ {route.eta} • 📏 {route.distance}</span>
                </div>
                <p style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>✅ Alternatives:</p>
                {route.alternatives.map((alt, j) => (
                  <div key={j} style={{
                    padding: '10px 12px', borderRadius: '8px', marginBottom: '6px',
                    background: j === 0 ? '#f0fdf4' : '#f8fafc',
                    border: j === 0 ? '2px solid #10b981' : '1px solid #e2e8f0',
                    position: 'relative'
                  }}>
                    {j === 0 && <span style={{ position: 'absolute', top: '-6px', right: '8px', padding: '2px 8px', background: '#10b981', color: 'white', borderRadius: '8px', fontSize: '9px', fontWeight: 700 }}>★ BEST</span>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>Option {j + 1}</span>
                      <span style={{ padding: '2px 6px', borderRadius: '8px', fontSize: '10px', fontWeight: 700, background: alt.risk === 'LOW' ? '#f0fdf4' : '#fffbeb', color: alt.risk === 'LOW' ? '#16a34a' : '#d97706' }}>{alt.risk} ({alt.score}%)</span>
                    </div>
                    <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 2px' }}>{alt.route}</p>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>⏱️ {alt.eta} • 📏 {alt.distance}</span>
                    <button style={{ width: '100%', marginTop: '6px', padding: '6px', background: j === 0 ? '#10b981' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                      {j === 0 ? '✅ Accept Best Route' : '🔄 Switch'}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}

export default Alerts