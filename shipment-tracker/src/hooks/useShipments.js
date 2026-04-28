import { useState, useEffect, useCallback } from 'react'
import { mockShipments, generateShipmentID } from '../utils/mockData'

export const useShipments = () => {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load shipments from localStorage or use mock data
  useEffect(() => {
    try {
      const savedShipments = localStorage.getItem('shipments')
      if (savedShipments) {
        setShipments(JSON.parse(savedShipments))
      } else {
        // Use mock data initially
        setShipments(mockShipments)
        localStorage.setItem('shipments', JSON.stringify(mockShipments))
      }
    } catch (err) {
      setError('Failed to load shipments')
      setShipments(mockShipments)
    } finally {
      setLoading(false)
    }
  }, [])

  // Save to localStorage whenever shipments change
  useEffect(() => {
    if (shipments.length > 0) {
      localStorage.setItem('shipments', JSON.stringify(shipments))
    }
  }, [shipments])

  // Create new shipment
  const createShipment = useCallback((shipmentData) => {
    const newShipment = {
      id: generateShipmentID(shipmentData.origin, shipmentData.destination),
      ...shipmentData,
      status: 'active',
      riskLevel: 'LOW',
      eta: 'Calculating...',
      distance: 'Calculating...',
      createdAt: new Date().toISOString(),
      checkpoints: [
        { location: shipmentData.origin, time: new Date().toLocaleTimeString(), status: 'completed' }
      ]
    }
    
    setShipments(prev => [newShipment, ...prev])
    return newShipment
  }, [])

  // Get shipment by ID
  const getShipment = useCallback((shipmentId) => {
    return shipments.find(s => s.id === shipmentId) || null
  }, [shipments])

  // Update shipment
  const updateShipment = useCallback((shipmentId, updates) => {
    setShipments(prev => 
      prev.map(s => s.id === shipmentId ? { ...s, ...updates } : s)
    )
  }, [])

  // Delete shipment
  const deleteShipment = useCallback((shipmentId) => {
    setShipments(prev => prev.filter(s => s.id !== shipmentId))
  }, [])

  // Get shipments by status
  const getShipmentsByStatus = useCallback((status) => {
    return shipments.filter(s => s.status === status)
  }, [shipments])

  // Get shipments by risk level
  const getShipmentsByRisk = useCallback((riskLevel) => {
    return shipments.filter(s => s.riskLevel === riskLevel)
  }, [shipments])

  // Get statistics
  const getStats = useCallback(() => {
    return {
      total: shipments.length,
      active: shipments.filter(s => s.status === 'active').length,
      completed: shipments.filter(s => s.status === 'completed').length,
      delayed: shipments.filter(s => s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL').length,
      criticalAlerts: shipments.filter(s => s.riskLevel === 'CRITICAL').length
    }
  }, [shipments])

  // Search shipments
  const searchShipments = useCallback((query) => {
    const lowerQuery = query.toLowerCase()
    return shipments.filter(s => 
      s.id.toLowerCase().includes(lowerQuery) ||
      s.origin.toLowerCase().includes(lowerQuery) ||
      s.destination.toLowerCase().includes(lowerQuery) ||
      s.driverName?.toLowerCase().includes(lowerQuery)
    )
  }, [shipments])

  return {
    shipments,
    loading,
    error,
    createShipment,
    getShipment,
    updateShipment,
    deleteShipment,
    getShipmentsByStatus,
    getShipmentsByRisk,
    getStats,
    searchShipments
  }
}