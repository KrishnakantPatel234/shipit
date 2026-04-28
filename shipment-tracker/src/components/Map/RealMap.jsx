import React, { useEffect, useState, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { searchLocation, getRoadRoutes, calculateRouteRisk, formatDuration } from '../../services/mapService'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const startIcon = L.divIcon({
  html: `<div style="background:#3b82f6;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 16px #3b82f6,0 4px 8px rgba(0,0,0,0.2);"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -9]
})

const endIcon = L.divIcon({
  html: `<div style="background:#ef4444;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 16px #ef4444,0 4px 8px rgba(0,0,0,0.2);"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -9]
})

const MapUpdater = ({ center, zoom }) => {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom, { animate: true, duration: 1 })
  }, [center, zoom, map])
  return null
}

const RealMap = ({ origin, destination, onRouteCalculated }) => {
  const [originData, setOriginData] = useState(null)
  const [destData, setDestData] = useState(null)
  const [routes, setRoutes] = useState([])
  const [selectedRoute, setSelectedRoute] = useState(0)
  const [riskData, setRiskData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [mapCenter, setMapCenter] = useState([23.2, 78.9])
  const [mapZoom, setMapZoom] = useState(5)

  const loadEverything = useCallback(async () => {
    if (!origin || !destination) return
    if (origin.trim().length < 2 || destination.trim().length < 2) return

    setLoading(true)
    setError(null)

    try {
      // Step 1: Search both locations
      const [originResults, destResults] = await Promise.all([
        searchLocation(origin.trim()),
        searchLocation(destination.trim())
      ])

      if (originResults.length === 0) {
        setError(`Could not find: "${origin}". Try adding city name (e.g., "Ashoka Garden, Bhopal")`)
        setLoading(false)
        return
      }
      if (destResults.length === 0) {
        setError(`Could not find: "${destination}". Try adding city name (e.g., "OIST, Bhopal")`)
        setLoading(false)
        return
      }

      const o = originResults[0]
      const d = destResults[0]
      setOriginData(o)
      setDestData(d)

      // Step 2: Get road routes
      const roadRoutes = await getRoadRoutes(o.lat, o.lon, d.lat, d.lon)

      if (roadRoutes.length === 0) {
        setError('No driving route found. Locations might be too close or separated by water.')
        setLoading(false)
        return
      }

      // Step 3: Calculate risk for each route
      const risks = await Promise.all(
        roadRoutes.map(r => calculateRouteRisk(r.coordinates, r.distanceKm))
      )

      const routesWithRisk = roadRoutes.map((r, i) => ({ ...r, risk: risks[i] }))
      setRoutes(routesWithRisk)
      setRiskData(risks)
      setSelectedRoute(0)

      // Step 4: Center & zoom
      const centerLat = (o.lat + d.lat) / 2
      const centerLon = (o.lon + d.lon) / 2
      setMapCenter([centerLat, centerLon])

      const dist = parseFloat(roadRoutes[0].distanceKm)
      if (dist < 5) setMapZoom(15)
      else if (dist < 20) setMapZoom(13)
      else if (dist < 100) setMapZoom(10)
      else if (dist < 300) setMapZoom(8)
      else setMapZoom(6)

      if (onRouteCalculated) {
        onRouteCalculated({
          originName: o.shortName || o.displayName,
          destName: d.shortName || d.displayName,
          distance: roadRoutes[0].distanceKm,
          duration: formatDuration(roadRoutes[0].durationMin),
          risk: risks[0],
          alternatives: roadRoutes.length - 1
        })
      }

    } catch (err) {
      console.error('Map error:', err)
      setError('Something went wrong. Please try again.')
    }

    setLoading(false)
  }, [origin, destination])

  useEffect(() => {
    loadEverything()
  }, [loadEverything])

  const getRouteColor = (i) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b']
    return colors[i] || '#8b5cf6'
  }

  const getRiskBg = (level) => {
    switch(level) {
      case 'CRITICAL': return '#fef2f2'
      case 'HIGH': return '#fff7ed'
      case 'MEDIUM': return '#fffbeb'
      default: return '#f0fdf4'
    }
  }

  const getRiskText = (level) => {
    switch(level) {
      case 'CRITICAL': return '#dc2626'
      case 'HIGH': return '#ea580c'
      case 'MEDIUM': return '#d97706'
      default: return '#16a34a'
    }
  }

  return (
    <div style={{ height: '500px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', position: 'relative' }}>
      {loading && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          zIndex: 1000, background: 'white', padding: '16px 24px', borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: '12px'
        }}>
          <div style={{ width: '24px', height: '24px', border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#334155' }}>Finding best route...</span>
        </div>
      )}

      {error && (
        <div style={{
          position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 1000, background: '#fef2f2', padding: '10px 20px', borderRadius: '10px',
          border: '1px solid #fecaca', color: '#dc2626', fontSize: '13px', fontWeight: 500,
          maxWidth: '90%', textAlign: 'center'
        }}>
          ⚠️ {error}
        </div>
      )}

      <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <MapUpdater center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {originData && (
          <Marker position={[originData.lat, originData.lon]} icon={startIcon}>
            <Popup>
              <div style={{ fontWeight: 700, color: '#3b82f6', marginBottom: '4px' }}>📦 PICKUP</div>
              <div style={{ fontSize: '12px', maxWidth: '220px' }}>{originData.displayName}</div>
            </Popup>
          </Marker>
        )}

        {destData && (
          <Marker position={[destData.lat, destData.lon]} icon={endIcon}>
            <Popup>
              <div style={{ fontWeight: 700, color: '#ef4444', marginBottom: '4px' }}>🎯 DROP</div>
              <div style={{ fontSize: '12px', maxWidth: '220px' }}>{destData.displayName}</div>
            </Popup>
          </Marker>
        )}

        {routes.map((route, i) => (
          <Polyline
            key={route.id}
            positions={route.coordinates}
            pathOptions={{
              color: getRouteColor(i),
              weight: selectedRoute === i ? 5 : 3,
              opacity: selectedRoute === i ? 0.85 : 0.35,
              dashArray: i > 0 ? '8 4' : null,
              lineCap: 'round',
              lineJoin: 'round'
            }}
          />
        ))}
      </MapContainer>

      {/* Route Selector */}
      {routes.length > 0 && !loading && (
        <div style={{
          position: 'absolute', bottom: '16px', left: '16px', zIndex: 1000,
          background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
          border: '1px solid #e2e8f0', overflow: 'hidden', width: '320px'
        }}>
          {routes.map((route, i) => (
            <button
              key={route.id}
              onClick={() => setSelectedRoute(i)}
              style={{
                width: '100%', textAlign: 'left', padding: '14px 16px',
                border: 'none', borderBottom: i < routes.length - 1 ? '1px solid #f1f5f9' : 'none',
                background: selectedRoute === i ? '#f8fafc' : 'white',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                transition: 'all 0.15s'
              }}
            >
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                background: getRouteColor(i) + '15',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', flexShrink: 0
              }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                  {i === 0 ? 'Fastest Route' : `Alternative ${i}`}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {route.distanceKm} km • {formatDuration(route.durationMin)}
                </div>
              </div>
              {riskData[i] && (
                <span style={{
                  padding: '4px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 700,
                  background: getRiskBg(riskData[i].level),
                  color: getRiskText(riskData[i].level)
                }}>
                  {riskData[i].level}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Risk Panel */}
      {riskData[selectedRoute] && (
        <div style={{
          position: 'absolute', top: '16px', right: '16px', zIndex: 1000,
          background: 'white', padding: '14px 16px', borderRadius: '10px',
          boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0',
          fontSize: '12px', minWidth: '170px'
        }}>
          <div style={{ fontWeight: 600, color: '#334155', marginBottom: '8px' }}>Risk Analysis</div>
          <div style={{
            fontSize: '16px', fontWeight: 700, marginBottom: '6px',
            color: getRiskText(riskData[selectedRoute].level)
          }}>
            {riskData[selectedRoute].level} • {riskData[selectedRoute].score}%
          </div>
          <div style={{ color: '#64748b', lineHeight: 1.6 }}>
            🌤️ {riskData[selectedRoute].details.weather}<br/>
            🚗 Traffic: {riskData[selectedRoute].details.trafficDensity}<br/>
            🌡️ {riskData[selectedRoute].details.temperature}°C
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

export default RealMap