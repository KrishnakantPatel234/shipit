import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import LeafletMap from '../components/Map/RealMap'

const Tracking = () => {
  const { id } = useParams()
  const [shipment, setShipment] = useState(null)
  const [risk, setRisk] = useState({ level: 'LOW', score: 15, factors: { weather: 20, traffic: 35, congestion: 40 } })
  const [suggestedRoute, setSuggestedRoute] = useState(null)
  const [showAlt, setShowAlt] = useState(false)

  useEffect(() => {
    const shipments = JSON.parse(localStorage.getItem('shipments') || '[]')
    const found = shipments.find(s => s.id === id)
    if (found) setShipment(found)

    // Simulate risk changes
    const interval = setInterval(() => {
      const levels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
      setRisk({
        level: levels[Math.floor(Math.random() * levels.length)],
        score: Math.floor(Math.random() * 100),
        factors: { weather: Math.floor(Math.random() * 100), traffic: Math.floor(Math.random() * 100), congestion: Math.floor(Math.random() * 100) }
      })
    }, 8000)

    return () => clearInterval(interval)
  }, [id])

  const findAlternative = () => {
    setSuggestedRoute({
      route: `${shipment.origin} → Alternate → ${shipment.destination}`,
      eta: '4h 20m',
      distance: '320 km',
      risk: 'LOW'
    })
  }

  const acceptAlternative = () => {
    setShowAlt(true)
    alert('Route changed! All stakeholders notified.')
  }

  const getRiskColor = (level) => {
    const colors = { LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#f97316', CRITICAL: '#ef4444' }
    return colors[level] || '#10b981'
  }

  if (!shipment) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px', animation: 'spin 2s linear infinite' }}>⏳</div>
          <p style={{ color: '#64748b' }}>Loading shipment...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Link to="/dashboard" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '14px', display: 'inline-block', marginBottom: '16px' }}>
        ← Back to Dashboard
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a' }}>📍 Tracking: {shipment.id}</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>{shipment.origin} → {shipment.destination}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{
            padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 600,
            background: risk.level === 'CRITICAL' ? '#fef2f2' : risk.level === 'HIGH' ? '#fff7ed' : risk.level === 'MEDIUM' ? '#fffbeb' : '#f0fdf4',
            color: getRiskColor(risk.level), border: `1px solid ${getRiskColor(risk.level)}30`
          }}>
            ● {risk.level} Risk
          </span>
          <button onClick={findAlternative} style={{
            padding: '8px 16px', background: '#8b5cf6', color: 'white', border: 'none',
            borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
          }}>
            🔄 Find Alternative
          </button>
        </div>
      </div>

      {/* Map */}
      <LeafletMap
        origin={shipment.origin}
        destination={shipment.destination}
        riskLevel={risk.level}
        showAlternative={showAlt}
        alternativeRoute={suggestedRoute}
      />

      {/* Alternative Route Popup */}
      {suggestedRoute && !showAlt && (
        <div style={{
          marginTop: '16px', padding: '20px', background: '#fef2f2', borderRadius: '12px',
          border: '1px solid #fecaca', display: 'flex', gap: '16px', alignItems: 'flex-start'
        }}>
          <span style={{ fontSize: '28px' }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontWeight: 700, color: '#dc2626', marginBottom: '4px' }}>High Risk Route Detected</h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>Alternative route available with lower risk.</p>
            <div style={{ background: 'white', padding: '14px', borderRadius: '8px', marginBottom: '12px' }}>
              <p style={{ fontWeight: 600, color: '#10b981' }}>🟢 {suggestedRoute.route}</p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>ETA: {suggestedRoute.eta} • {suggestedRoute.distance}</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={acceptAlternative} style={{ padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
                ✅ Accept New Route
              </button>
              <button onClick={() => setSuggestedRoute(null)} style={{ padding: '10px 20px', background: '#e2e8f0', color: '#334155', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
                Keep Current
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '20px' }}>
        <div style={{ background: 'white', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>📦 Package</h4>
          <p style={{ fontSize: '13px', color: '#64748b' }}>Type: {shipment.type || 'Standard'}</p>
          <p style={{ fontSize: '13px', color: '#64748b' }}>Weight: {shipment.weight} kg</p>
        </div>
        <div style={{ background: 'white', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>⚠️ Risk Factors</h4>
          {['weather', 'traffic', 'congestion'].map(factor => (
            <div key={factor} style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '2px' }}>
                <span style={{ color: '#64748b', textTransform: 'capitalize' }}>{factor}</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>{risk.factors[factor]}%</span>
              </div>
              <div style={{ height: '4px', background: '#e2e8f0', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${risk.factors[factor]}%`, background: risk.factors[factor] > 70 ? '#ef4444' : risk.factors[factor] > 40 ? '#f59e0b' : '#10b981', borderRadius: '2px' }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ background: 'white', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>⏱️ Timeline</h4>
          {[
            { time: '09:30 AM', event: 'Shipment Created', done: true },
            { time: '10:15 AM', event: 'In Transit', done: true, active: true },
            { time: '01:45 PM', event: 'ETA Delivery', done: false }
          ].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '50%', marginTop: '4px', flexShrink: 0,
                background: t.done ? '#10b981' : '#e2e8f0',
                animation: t.active ? 'pulse 1.5s infinite' : 'none'
              }} />
              <div>
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>{t.event}</p>
                <p style={{ fontSize: '11px', color: '#94a3b8' }}>{t.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Tracking