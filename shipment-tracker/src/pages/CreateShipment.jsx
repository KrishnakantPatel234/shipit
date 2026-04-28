import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import RealMap from '../components/Map/RealMap'
import { searchLocation, generateShipmentID } from '../services/mapService'

const CreateShipment = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    origin: '', destination: '', type: 'standard', weight: '', desc: '', priority: 'normal'
  })
  const [loading, setLoading] = useState(false)
  const [routeInfo, setRouteInfo] = useState(null)
  const [showMap, setShowMap] = useState(false)
  
  // Search suggestions
  const [originSuggestions, setOriginSuggestions] = useState([])
  const [destSuggestions, setDestSuggestions] = useState([])
  const [showOriginDropdown, setShowOriginDropdown] = useState(false)
  const [showDestDropdown, setShowDestDropdown] = useState(false)
  const [searchingOrigin, setSearchingOrigin] = useState(false)
  const [searchingDest, setSearchingDest] = useState(false)
  
  const originRef = useRef(null)
  const destRef = useRef(null)
  const originDropdownRef = useRef(null)
  const destDropdownRef = useRef(null)

  // Search origin locations
  const handleOriginSearch = async (value) => {
    setForm({ ...form, origin: value })
    if (value.trim().length < 2) {
      setOriginSuggestions([])
      return
    }
    
    setSearchingOrigin(true)
    const results = await searchLocation(value)
    setOriginSuggestions(results)
    setSearchingOrigin(false)
    setShowOriginDropdown(true)
  }

  // Search destination locations
  const handleDestSearch = async (value) => {
    setForm({ ...form, destination: value })
    if (value.trim().length < 2) {
      setDestSuggestions([])
      return
    }
    
    setSearchingDest(true)
    const results = await searchLocation(value)
    setDestSuggestions(results)
    setSearchingDest(false)
    setShowDestDropdown(true)
  }

  // Select origin
  const selectOrigin = (location) => {
    setForm({ ...form, origin: location.displayName })
    setOriginSuggestions([])
    setShowOriginDropdown(false)
  }

  // Select destination
  const selectDest = (location) => {
    setForm({ ...form, destination: location.displayName })
    setDestSuggestions([])
    setShowDestDropdown(false)
  }

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (originDropdownRef.current && !originDropdownRef.current.contains(e.target) && !originRef.current?.contains(e.target)) {
        setShowOriginDropdown(false)
      }
      if (destDropdownRef.current && !destDropdownRef.current.contains(e.target) && !destRef.current?.contains(e.target)) {
        setShowDestDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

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
      <div style={{
        background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
        padding: '24px', marginBottom: '20px'
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#334155', marginBottom: '16px' }}>
          📍 Enter Locations
        </h3>

        {/* Origin */}
        <div style={{ marginBottom: '16px', position: 'relative' }} ref={originDropdownRef}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
            Pickup Location
          </label>
          <div style={{ position: 'relative' }}>
            <input
              ref={originRef}
              type="text"
              required
              placeholder="Type any address... (e.g., Sagar Gaire, Ashoka Garden, Bhopal)"
              value={form.origin}
              onChange={(e) => handleOriginSearch(e.target.value)}
              onFocus={() => { if (originSuggestions.length > 0) setShowOriginDropdown(true) }}
              style={{
                width: '100%', padding: '12px 14px 12px 36px',
                border: '1px solid #e2e8f0', borderRadius: '10px',
                fontSize: '14px', outline: 'none', background: '#f8fafc'
              }}
            />
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>
              {searchingOrigin ? '⏳' : '📍'}
            </span>
          </div>

          {/* Suggestions Dropdown */}
          {showOriginDropdown && originSuggestions.length > 0 && (
            <div style={{
              position: 'absolute', zIndex: 100, background: 'white',
              border: '1px solid #e2e8f0', borderRadius: '10px',
              marginTop: '4px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
              maxHeight: '240px', overflowY: 'auto'
            }}>
              {originSuggestions.map((loc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectOrigin(loc)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '10px 14px',
                    border: 'none', borderBottom: '1px solid #f1f5f9',
                    background: 'white', cursor: 'pointer',
                    fontSize: '13px', color: '#334155'
                  }}
                  onMouseEnter={e => e.target.style.background = '#f8fafc'}
                  onMouseLeave={e => e.target.style.background = 'white'}
                >
                  <div style={{ fontWeight: 500 }}>{loc.shortName}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{loc.displayName}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Arrow */}
        <div style={{ textAlign: 'center', margin: '-4px 0' }}>
          <span style={{ fontSize: '20px', color: '#3b82f6' }}>↓</span>
        </div>

        {/* Destination */}
        <div style={{ position: 'relative' }} ref={destDropdownRef}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
            Drop Location
          </label>
          <div style={{ position: 'relative' }}>
            <input
              ref={destRef}
              type="text"
              required
              placeholder="Type any address... (e.g., OIST, Patel Nagar, Bhopal)"
              value={form.destination}
              onChange={(e) => handleDestSearch(e.target.value)}
              onFocus={() => { if (destSuggestions.length > 0) setShowDestDropdown(true) }}
              style={{
                width: '100%', padding: '12px 14px 12px 36px',
                border: '1px solid #e2e8f0', borderRadius: '10px',
                fontSize: '14px', outline: 'none', background: '#f8fafc'
              }}
            />
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>
              {searchingDest ? '⏳' : '🎯'}
            </span>
          </div>

          {/* Suggestions Dropdown */}
          {showDestDropdown && destSuggestions.length > 0 && (
            <div style={{
              position: 'absolute', zIndex: 100, background: 'white',
              border: '1px solid #e2e8f0', borderRadius: '10px',
              marginTop: '4px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
              maxHeight: '240px', overflowY: 'auto'
            }}>
              {destSuggestions.map((loc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectDest(loc)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '10px 14px',
                    border: 'none', borderBottom: '1px solid #f1f5f9',
                    background: 'white', cursor: 'pointer',
                    fontSize: '13px', color: '#334155'
                  }}
                  onMouseEnter={e => e.target.style.background = '#f8fafc'}
                  onMouseLeave={e => e.target.style.background = 'white'}
                >
                  <div style={{ fontWeight: 500 }}>{loc.shortName}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{loc.displayName}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Preview Map Button */}
        {form.origin && form.destination && (
          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            style={{
              marginTop: '16px', padding: '10px 20px',
              background: showMap ? '#64748b' : '#3b82f6',
              color: 'white', border: 'none', borderRadius: '8px',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            {showMap ? '🔼 Hide Map' : '🗺️ Preview Route'}
          </button>
        )}
      </div>

      {/* Map */}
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
      <div style={{
        background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
        padding: '24px', marginBottom: '20px'
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#334155', marginBottom: '16px' }}>
          📋 Package Details
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Type</label>
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', background: 'white' }}>
              <option value="standard">📦 Standard</option>
              <option value="fragile">🥚 Fragile</option>
              <option value="perishable">🌡️ Perishable</option>
              <option value="hazardous">⚠️ Hazardous</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Weight (kg)</label>
            <input type="number" required placeholder="e.g., 50" value={form.weight}
              onChange={e => setForm({...form, weight: e.target.value})}
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }} />
          </div>
        </div>
      </div>

      {/* Route Summary */}
      {routeInfo && (
        <div style={{
          background: '#eff6ff', borderRadius: '12px', padding: '16px 20px',
          marginBottom: '20px', border: '1px solid #bfdbfe'
        }}>
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#3b82f6', marginBottom: '4px' }}>📊 Route Summary</p>
          <p style={{ fontSize: '14px', color: '#334155' }}>
            📏 {routeInfo.distance} km • ⏱️ {routeInfo.duration} • 
            <span style={{ 
              marginLeft: '8px', padding: '2px 8px', borderRadius: '10px',
              background: routeInfo.risk?.level === 'CRITICAL' ? '#fef2f2' :
                         routeInfo.risk?.level === 'HIGH' ? '#fff7ed' : '#f0fdf4',
              color: routeInfo.risk?.level === 'CRITICAL' ? '#dc2626' :
                     routeInfo.risk?.level === 'HIGH' ? '#ea580c' : '#16a34a',
              fontWeight: 700, fontSize: '12px'
            }}>
              {routeInfo.risk?.level} RISK
            </span>
          </p>
        </div>
      )}

      {/* Submit */}
      <button onClick={handleSubmit} disabled={loading}
        style={{
          width: '100%', padding: '14px', background: loading ? '#94a3b8' : '#0f172a',
          color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px',
          fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer'
        }}>
        {loading ? '⏳ Creating Shipment...' : '🚀 Create Shipment & Track'}
      </button>
    </div>
  )
}

export default CreateShipment