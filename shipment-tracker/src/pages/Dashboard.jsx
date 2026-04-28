import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { searchLocation, getRoadRoutes, formatDuration, calculateRouteRisk } from '../services/mapService'

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

// Custom pulsing icons
const createPulsingIcon = (color) => L.divIcon({
  html: `
    <div style="
      width: 16px; height: 16px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 12px ${color};
      animation: pulse 2s infinite;
    "></div>
    <style>
      @keyframes pulse {
        0% { box-shadow: 0 0 0 0 ${color}80; }
        70% { box-shadow: 0 0 0 14px ${color}00; }
        100% { box-shadow: 0 0 0 0 ${color}00; }
      }
    </style>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  popupAnchor: [0, -8]
})

const truckIcon = L.divIcon({
  html: `<div style="font-size:24px">🚚</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
})

// Map updater component
const MapUpdater = ({ center, zoom }) => {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom, { animate: true, duration: 1 })
  }, [center, zoom, map])
  return null
}

const Dashboard = () => {
  const [shipments, setShipments] = useState([])
  const [searchId, setSearchId] = useState('')
  const [showRoute, setShowRoute] = useState(null)
  const [mapCenter, setMapCenter] = useState([23.2, 78.9]) // India center
  const [mapZoom, setMapZoom] = useState(5)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({ active: 0, delayed: 0, completed: 0, riskAlerts: 0 })

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('shipments') || '[]')
    setShipments(stored)
    setStats({
      active: stored.filter(s => s.status === 'active').length,
      delayed: stored.filter(s => s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL').length,
      completed: stored.filter(s => s.status === 'completed').length,
      riskAlerts: stored.filter(s => s.riskLevel === 'CRITICAL').length
    })
  }, [])

  // Show route on map using REAL geocoding and road routes
  const showShipmentOnMap = async (shipment) => {
    setLoading(true)
    setError(null)

    try {
      // Step 1: Geocode both locations
      const [originResults, destResults] = await Promise.all([
        searchLocation(shipment.origin),
        searchLocation(shipment.destination)
      ])

      if (originResults.length === 0 || destResults.length === 0) {
        setError(`Could not locate: ${originResults.length === 0 ? shipment.origin : shipment.destination}`)
        setLoading(false)
        return
      }

      const o = originResults[0]
      const d = destResults[0]

      // Step 2: Get REAL road route
      const routes = await getRoadRoutes(o.lat, o.lon, d.lat, d.lon)

      if (routes.length === 0) {
        setError('No road route found between these locations')
        setLoading(false)
        return
      }

      // Step 3: Calculate risk
      const risk = await calculateRouteRisk(routes[0].coordinates, routes[0].distanceKm)

      // Step 4: Set map data
      setShowRoute({
        shipment: { ...shipment, risk },
        originCoords: [o.lat, o.lon],
        destCoords: [d.lat, d.lon],
        originName: o.shortName || o.displayName,
        destName: d.shortName || d.displayName,
        routes: routes,
        selectedRoute: 0,
        risk
      })

      // Center map
      setMapCenter([(o.lat + d.lat) / 2, (o.lon + d.lon) / 2])
      
      const dist = parseFloat(routes[0].distanceKm)
      if (dist < 10) setMapZoom(13)
      else if (dist < 50) setMapZoom(10)
      else if (dist < 200) setMapZoom(8)
      else setMapZoom(6)

    } catch (err) {
      console.error('Route loading error:', err)
      setError('Failed to load route')
    }

    setLoading(false)
  }

  // Search shipment by ID
  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchId.trim()) return
    
    const shipment = shipments.find(s => 
      s.id.toLowerCase().includes(searchId.toLowerCase())
    )
    
    if (shipment) {
      showShipmentOnMap(shipment)
    } else {
      setError(`Shipment "${searchId}" not found`)
    }
  }

  const getRouteColor = (index) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b']
    return colors[index] || '#8b5cf6'
  }

  const getRiskColor = (level) => {
    switch(level) {
      case 'CRITICAL': return '#dc2626'
      case 'HIGH': return '#ea580c'
      case 'MEDIUM': return '#d97706'
      default: return '#16a34a'
    }
  }

  const getRiskBg = (level) => {
    switch(level) {
      case 'CRITICAL': return '#fef2f2'
      case 'HIGH': return '#fff7ed'
      case 'MEDIUM': return '#fffbeb'
      default: return '#f0fdf4'
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>📊 Command Center</h1>
          <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0 0' }}>Real-time shipment monitoring & route tracking</p>
        </div>
        <Link to="/shipment/create" style={{
          padding: '10px 20px', background: '#3b82f6', color: 'white',
          borderRadius: '10px', textDecoration: 'none', fontSize: '13px',
          fontWeight: 600, boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
        }}>
          + New Shipment
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Active', value: stats.active, icon: '🚚', color: '#3b82f6', bg: '#eff6ff' },
          { label: 'At Risk', value: stats.riskAlerts, icon: '⚠️', color: '#ef4444', bg: '#fef2f2' },
          { label: 'Delayed', value: stats.delayed, icon: '⏰', color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Delivered', value: stats.completed, icon: '✅', color: '#10b981', bg: '#f0fdf4' }
        ].map((stat, i) => (
          <div key={i} style={{
            background: stat.bg, padding: '16px 20px', borderRadius: '12px',
            borderLeft: `3px solid ${stat.color}`
          }}>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>{stat.label}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: 700, color: stat.color }}>{stat.value}</span>
              <span style={{ fontSize: '24px' }}>{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Search Shipment ID (e.g., ST-DEL-BOM-ABC123)"
            style={{
              width: '100%', padding: '12px 16px 12px 44px',
              border: '2px solid #e2e8f0', borderRadius: '12px',
              fontSize: '14px', outline: 'none', background: 'white',
              transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = '#3b82f6'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>🔍</span>
        </div>
        <button type="submit" style={{
          padding: '12px 24px', background: '#0f172a', color: 'white',
          border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600,
          cursor: 'pointer'
        }}>
          Track Route
        </button>
      </form>

      {/* Error */}
      {error && (
        <div style={{
          padding: '10px 16px', background: '#fef2f2', borderRadius: '10px',
          border: '1px solid #fecaca', color: '#dc2626', fontSize: '13px'
        }}>
          ⚠️ {error}
          <button onClick={() => setError(null)} style={{ marginLeft: '12px', background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 600 }}>✕</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
          <div style={{
            width: '24px', height: '24px', border: '3px solid #e2e8f0',
            borderTopColor: '#3b82f6', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto'
          }} />
          <p style={{ marginTop: '8px', fontSize: '13px' }}>Loading real route...</p>
        </div>
      )}

      {/* Map + Shipments */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', height: '520px' }}>
        {/* Map */}
        <div style={{
          background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
          overflow: 'hidden', position: 'relative'
        }}>
          {/* Map Header */}
          <div style={{
            padding: '12px 16px', borderBottom: '1px solid #e2e8f0',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: '#fafbfc'
          }}>
            <div>
              <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>🗺️ Live Route Map</span>
              {showRoute && (
                <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>
                  {showRoute.originName} → {showRoute.destName}
                </span>
              )}
            </div>
            {showRoute && (
              <button onClick={() => { setShowRoute(null); setMapCenter([23.2, 78.9]); setMapZoom(5) }}
                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                Clear
              </button>
            )}
          </div>

          {/* Leaflet Map */}
          <div style={{ height: 'calc(100% - 45px)' }}>
            <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <MapUpdater center={mapCenter} zoom={mapZoom} />
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {showRoute && (
                <>
                  {/* Origin Marker */}
                  <Marker position={showRoute.originCoords} icon={createPulsingIcon('#3b82f6')}>
                    <Popup>
                      <div style={{ fontWeight: 700, color: '#3b82f6', marginBottom: '4px' }}>📦 Pickup</div>
                      <div style={{ fontSize: '12px', maxWidth: '200px' }}>{showRoute.originName}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{showRoute.shipment.id}</div>
                    </Popup>
                  </Marker>

                  {/* Destination Marker */}
                  <Marker position={showRoute.destCoords} icon={createPulsingIcon('#ef4444')}>
                    <Popup>
                      <div style={{ fontWeight: 700, color: '#ef4444', marginBottom: '4px' }}>🎯 Drop</div>
                      <div style={{ fontSize: '12px', maxWidth: '200px' }}>{showRoute.destName}</div>
                      {showRoute.risk && (
                        <div style={{
                          fontSize: '11px', marginTop: '4px', padding: '2px 8px', borderRadius: '8px',
                          background: getRiskBg(showRoute.risk.level),
                          color: getRiskColor(showRoute.risk.level), fontWeight: 700
                        }}>
                          {showRoute.risk.level} Risk
                        </div>
                      )}
                    </Popup>
                  </Marker>

                  {/* Truck at 40% progress */}
                  {showRoute.routes[showRoute.selectedRoute] && (
                    (() => {
                      const coords = showRoute.routes[showRoute.selectedRoute].coordinates
                      const idx = Math.floor(coords.length * 0.4)
                      return (
                        <Marker position={coords[idx]} icon={truckIcon}>
                          <Popup>🚚 In Transit</Popup>
                        </Marker>
                      )
                    })()
                  )}

                  {/* Routes */}
                  {showRoute.routes.map((route, idx) => (
                    <React.Fragment key={route.id}>
                      <Polyline
                        positions={route.coordinates}
                        pathOptions={{
                          color: getRouteColor(idx),
                          weight: showRoute.selectedRoute === idx ? 5 : 3,
                          opacity: showRoute.selectedRoute === idx ? 0.85 : 0.35,
                          dashArray: idx > 0 ? '8 4' : null
                        }}
                      />
                    </React.Fragment>
                  ))}
                </>
              )}
            </MapContainer>
          </div>
        </div>

        {/* Shipments List */}
        <div style={{
          background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
          display: 'flex', flexDirection: 'column', overflow: 'hidden'
        }}>
          <div style={{
            padding: '14px 16px', borderBottom: '1px solid #e2e8f0',
            background: '#fafbfc', fontWeight: 600, fontSize: '14px', color: '#0f172a'
          }}>
            📦 Active Shipments ({shipments.length})
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {shipments.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <span style={{ fontSize: '40px' }}>📭</span>
                <p style={{ color: '#64748b', marginTop: '12px', fontSize: '14px' }}>No shipments yet</p>
                <Link to="/shipment/create" style={{
                  display: 'inline-block', marginTop: '12px', padding: '8px 20px',
                  background: '#3b82f6', color: 'white', borderRadius: '8px',
                  textDecoration: 'none', fontSize: '13px', fontWeight: 600
                }}>
                  Create First Shipment
                </Link>
              </div>
            ) : (
              shipments.map((shipment, i) => (
                <button
                  key={i}
                  onClick={() => showShipmentOnMap(shipment)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '14px 16px',
                    border: 'none', borderBottom: '1px solid #f1f5f9',
                    background: showRoute?.shipment?.id === shipment.id ? '#f8fafc' : 'white',
                    cursor: 'pointer', transition: 'all 0.15s',
                    borderLeft: showRoute?.shipment?.id === shipment.id ? '3px solid #3b82f6' : '3px solid transparent'
                  }}
                  onMouseEnter={e => { if (showRoute?.shipment?.id !== shipment.id) e.target.style.background = '#fafbfc' }}
                  onMouseLeave={e => { if (showRoute?.shipment?.id !== shipment.id) e.target.style.background = 'white' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '20px' }}>🚚</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>
                        {shipment.id}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {shipment.origin?.split(',')[0] || shipment.origin} → {shipment.destination?.split(',')[0] || shipment.destination}
                      </div>
                    </div>
                    <span style={{
                      padding: '3px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 700,
                      background: getRiskBg(shipment.riskLevel || 'LOW'),
                      color: getRiskColor(shipment.riskLevel || 'LOW')
                    }}>
                      {shipment.riskLevel || 'LOW'}
                    </span>
                  </div>

                  {/* Progress bar based on time elapsed */}
                  <div style={{ height: '3px', background: '#e2e8f0', borderRadius: '2px', overflow: 'hidden', marginTop: '6px' }}>
                    <div style={{
                      height: '100%',
                      width: shipment.status === 'completed' ? '100%' : 
                             shipment.status === 'active' ? `${Math.min(90, Math.floor((Date.now() - new Date(shipment.createdAt).getTime()) / (1000 * 60 * 60)))}%` : '0%',
                      background: shipment.status === 'completed' ? '#10b981' : '#3b82f6',
                      borderRadius: '2px'
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '11px' }}>
                    <span style={{ color: '#64748b' }}>ETA: {shipment.eta || 'Calculating...'}</span>
                    <Link 
                      to={`/shipment/${shipment.id}/tracking`}
                      onClick={e => e.stopPropagation()}
                      style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}
                    >
                      Track →
                    </Link>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Route Selector (if multiple routes) */}
      {showRoute && showRoute.routes.length > 1 && (
        <div style={{
          background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0',
          padding: '12px 16px', display: 'flex', gap: '10px', flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Routes:</span>
          {showRoute.routes.map((route, idx) => (
            <button
              key={route.id}
              onClick={() => setShowRoute({ ...showRoute, selectedRoute: idx })}
              style={{
                padding: '6px 14px', borderRadius: '8px', border: showRoute.selectedRoute === idx ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                background: showRoute.selectedRoute === idx ? '#eff6ff' : 'white',
                fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                color: showRoute.selectedRoute === idx ? '#3b82f6' : '#64748b'
              }}
            >
              {idx === 0 ? '🥇 Fastest' : `🔄 Alt ${idx}`} • {route.distanceKm} km • {formatDuration(route.durationMin)}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

export default Dashboard