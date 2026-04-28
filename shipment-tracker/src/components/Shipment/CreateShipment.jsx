import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RealMap from '../components/Map/RealMap'
import { generateShipmentID } from '../services/mapService'

const CreateShipment = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    origin: '', destination: '', type: 'standard', weight: '', desc: '', priority: 'normal'
  })
  const [loading, setLoading] = useState(false)
  const [routeInfo, setRouteInfo] = useState(null)
  const [showMap, setShowMap] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    
    setTimeout(() => {
      const shipment = {
        id: generateShipmentID(form.origin, form.destination),
        ...form,
        ...routeInfo,
        status: 'active',
        riskLevel: routeInfo?.risk?.level || 'LOW',
        riskScore: routeInfo?.risk?.score || 0,
        createdAt: new Date().toISOString()
      }
      
      const stored = JSON.parse(localStorage.getItem('shipments') || '[]')
      stored.unshift(shipment)
      localStorage.setItem('shipments', JSON.stringify(stored))
      
      setLoading(false)
      navigate(`/shipment/${shipment.id}/tracking`)
    }, 1000)
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', marginBottom: '20px' }}>
        📦 Create New Shipment
      </h1>

      {/* Location Inputs */}
      <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              📍 Pickup Location
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Sagar Gaire, Ashoka Garden, Bhopal"
              value={form.origin}
              onChange={e => setForm({...form, origin: e.target.value})}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
                borderRadius: '8px', fontSize: '14px', outline: 'none'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              🎯 Drop Location
            </label>
            <input
              type="text"
              required
              placeholder="e.g., OIST, Patel Nagar, Bhopal"
              value={form.destination}
              onChange={e => setForm({...form, destination: e.target.value})}
              style={{
                width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
                borderRadius: '8px', fontSize: '14px', outline: 'none'
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMap(!showMap)}
          style={{
            padding: '10px 20px', background: '#3b82f6', color: 'white',
            border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {showMap ? 'Hide Map' : '🗺️ Preview Route on Map'}
        </button>
      </div>

      {/* Map Preview */}
      {showMap && form.origin && form.destination && (
        <div style={{ marginBottom: '20px' }}>
          <RealMap
            origin={form.origin}
            destination={form.destination}
            onRouteCalculated={(info) => setRouteInfo(info)}
          />
        </div>
      )}

      {/* Package Details */}
      <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Package Type</label>
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}>
              <option value="standard">Standard</option>
              <option value="fragile">Fragile</option>
              <option value="perishable">Perishable</option>
              <option value="hazardous">Hazardous</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Weight (kg)</label>
            <input type="number" required placeholder="e.g., 50" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }} />
          </div>
        </div>
      </div>

      {/* Route Info */}
      {routeInfo && (
        <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '16px', marginBottom: '20px', border: '1px solid #bfdbfe' }}>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#3b82f6', marginBottom: '4px' }}>📊 Route Summary</p>
          <p style={{ fontSize: '13px', color: '#334155' }}>Distance: {routeInfo.distance} km • ETA: {routeInfo.duration} • Risk: {routeInfo.risk?.level}</p>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={loading}
        style={{
          width: '100%', padding: '14px', background: '#0f172a', color: 'white',
          border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '⏳ Creating...' : '🚀 Create Shipment'}
      </button>
    </div>
  )
}

export default CreateShipment