import { useState, useEffect, useCallback } from 'react'
import { calculateRisk } from '../utils/mockData'

export const useRiskEngine = (shipmentId) => {
  const [risk, setRisk] = useState({ level: 'LOW', score: 0, factors: {} })
  const [history, setHistory] = useState([])
  const [isMonitoring, setIsMonitoring] = useState(false)

  // Start monitoring risk for a shipment
  const startMonitoring = useCallback(() => {
    setIsMonitoring(true)
  }, [])

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false)
  }, [])

  useEffect(() => {
    if (!isMonitoring || !shipmentId) return

    // Initial risk calculation
    const initialRisk = calculateRisk()
    setRisk(initialRisk)
    setHistory(prev => [...prev, { ...initialRisk, timestamp: new Date().toISOString() }])

    // Update risk every 10 seconds
    const interval = setInterval(() => {
      const newRisk = calculateRisk()
      setRisk(newRisk)
      setHistory(prev => {
        const updated = [...prev, { ...newRisk, timestamp: new Date().toISOString() }]
        // Keep last 20 readings
        return updated.slice(-20)
      })
    }, 10000)

    return () => clearInterval(interval)
  }, [shipmentId, isMonitoring])

  // Get risk trend (improving/worsening)
  const getRiskTrend = useCallback(() => {
    if (history.length < 2) return 'stable'
    const lastTwo = history.slice(-2)
    if (lastTwo[1].score > lastTwo[0].score) return 'worsening'
    if (lastTwo[1].score < lastTwo[0].score) return 'improving'
    return 'stable'
  }, [history])

  // Get highest risk factor
  const getHighestRiskFactor = useCallback(() => {
    if (!risk.factors || Object.keys(risk.factors).length === 0) return null
    const factors = Object.entries(risk.factors)
    factors.sort((a, b) => b[1] - a[1])
    return { name: factors[0][0], value: factors[0][1] }
  }, [risk])

  return {
    risk,
    history,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    getRiskTrend,
    getHighestRiskFactor
  }
}