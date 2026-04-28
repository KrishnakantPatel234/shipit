import { useState, useEffect, useRef, useCallback } from 'react'

// Simulated WebSocket service (replace with real Socket.io when backend is ready)
class MockSocketService {
  constructor() {
    this.listeners = {}
    this.isConnected = false
    this.interval = null
  }

  connect() {
    this.isConnected = true
    console.log('📡 Socket connected (Mock)')
    
    // Simulate real-time events
    this.interval = setInterval(() => {
      this.emitRandomEvent()
    }, 8000)
  }

  disconnect() {
    this.isConnected = false
    if (this.interval) {
      clearInterval(this.interval)
    }
    console.log('📡 Socket disconnected')
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
    }
  }

  emit(event, data) {
    console.log(`📤 Emitting ${event}:`, data)
  }

  emitRandomEvent() {
    const events = [
      {
        type: 'riskUpdate',
        data: {
          shipmentId: 'ST-DEL-BOM-A8X9K2',
          riskLevel: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][Math.floor(Math.random() * 4)],
          riskScore: Math.floor(Math.random() * 100),
          timestamp: new Date().toISOString()
        }
      },
      {
        type: 'locationUpdate',
        data: {
          shipmentId: 'ST-BLR-CHN-B2M5K7',
          location: { lat: 13.0 + Math.random(), lng: 79.5 + Math.random() },
          speed: Math.floor(Math.random() * 80),
          timestamp: new Date().toISOString()
        }
      },
      {
        type: 'alert',
        data: {
          id: Date.now(),
          severity: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][Math.floor(Math.random() * 4)],
          message: ['Traffic delay detected', 'Weather warning', 'Route optimized', 'Delivery on track'][Math.floor(Math.random() * 4)],
          timestamp: new Date().toISOString()
        }
      }
    ]

    const randomEvent = events[Math.floor(Math.random() * events.length)]
    
    if (this.listeners[randomEvent.type]) {
      this.listeners[randomEvent.type].forEach(callback => callback(randomEvent.data))
    }
  }
}

// Singleton instance
const socketService = new MockSocketService()

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [lastEvent, setLastEvent] = useState(null)
  const eventCallbacks = useRef({})

  // Connect to socket
  const connect = useCallback(() => {
    socketService.connect()
    setIsConnected(true)
  }, [])

  // Disconnect
  const disconnect = useCallback(() => {
    socketService.disconnect()
    setIsConnected(false)
  }, [])

  // Subscribe to event
  const subscribe = useCallback((event, callback) => {
    eventCallbacks.current[event] = callback
    socketService.on(event, callback)
  }, [])

  // Unsubscribe from event
  const unsubscribe = useCallback((event) => {
    if (eventCallbacks.current[event]) {
      socketService.off(event, eventCallbacks.current[event])
      delete eventCallbacks.current[event]
    }
  }, [])

  // Emit event
  const emit = useCallback((event, data) => {
    socketService.emit(event, data)
  }, [])

  // Auto-connect on mount
  useEffect(() => {
    connect()
    return () => {
      // Cleanup all listeners
      Object.keys(eventCallbacks.current).forEach(event => {
        unsubscribe(event)
      })
      disconnect()
    }
  }, [])

  return {
    isConnected,
    lastEvent,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    emit
  }
}

export default useSocket