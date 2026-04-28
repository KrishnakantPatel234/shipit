// Mock shipment data
export const mockShipments = [
  {
    id: 'ST-DEL-BOM-A8X9K2',
    origin: 'Delhi NCR',
    destination: 'Mumbai, Maharashtra',
    packageType: 'standard',
    weight: '250',
    description: 'Electronics and consumer goods',
    priority: 'normal',
    status: 'active',
    riskLevel: 'LOW',
    eta: '28 hours',
    distance: '1,432 km',
    createdAt: '2024-01-15T08:30:00Z',
    driverName: 'Rajesh Kumar',
    vehicleNumber: 'MH-04-AB-1234',
    currentLocation: { lat: 26.8, lng: 75.8 },
    checkpoints: [
      { location: 'Delhi', time: '08:30 AM', status: 'completed' },
      { location: 'Jaipur', time: '01:45 PM', status: 'completed' },
      { location: 'Ahmedabad', time: '09:30 PM', status: 'pending' },
      { location: 'Mumbai', time: '12:30 PM (Next Day)', status: 'pending' }
    ]
  },
  {
    id: 'ST-BLR-CHN-B2M5K7',
    origin: 'Bangalore, Karnataka',
    destination: 'Chennai, Tamil Nadu',
    packageType: 'fragile',
    weight: '120',
    description: 'Medical equipment - Handle with care',
    priority: 'urgent',
    status: 'active',
    riskLevel: 'HIGH',
    eta: '6 hours',
    distance: '345 km',
    createdAt: '2024-01-15T10:15:00Z',
    driverName: 'Suresh Reddy',
    vehicleNumber: 'KA-05-CD-5678',
    currentLocation: { lat: 13.0, lng: 79.5 },
    checkpoints: [
      { location: 'Bangalore', time: '10:15 AM', status: 'completed' },
      { location: 'Vellore', time: '01:30 PM', status: 'current' },
      { location: 'Chennai', time: '04:15 PM', status: 'pending' }
    ]
  },
  {
    id: 'ST-MUM-PUN-C3N6L8',
    origin: 'Mumbai, Maharashtra',
    destination: 'Pune, Maharashtra',
    packageType: 'perishable',
    weight: '75',
    description: 'Fresh produce and dairy products',
    priority: 'express',
    status: 'active',
    riskLevel: 'MEDIUM',
    eta: '4 hours',
    distance: '148 km',
    createdAt: '2024-01-15T11:00:00Z',
    driverName: 'Amit Patel',
    vehicleNumber: 'MH-12-EF-9012',
    currentLocation: { lat: 18.9, lng: 73.3 },
    checkpoints: [
      { location: 'Mumbai', time: '11:00 AM', status: 'completed' },
      { location: 'Lonavala', time: '01:00 PM', status: 'current' },
      { location: 'Pune', time: '03:00 PM', status: 'pending' }
    ]
  }
]

// Mock alerts/notifications
export const mockAlerts = [
  {
    id: 1,
    type: 'weather',
    severity: 'CRITICAL',
    title: 'Cyclone Warning',
    message: 'Cyclone approaching western coast. Mumbai-Pune route affected.',
    icon: '🌪️',
    timestamp: '2024-01-15T09:30:00Z',
    shipmentId: 'ST-MUM-PUN-C3N6L8',
    suggestions: ['Reroute via NH-48', 'Delay departure by 4 hours', 'Use alternate transport'],
    isRead: false
  },
  {
    id: 2,
    type: 'traffic',
    severity: 'HIGH',
    title: 'Heavy Traffic Alert',
    message: 'Major congestion on Bangalore-Chennai highway due to accident.',
    icon: '🚗',
    timestamp: '2024-01-15T10:45:00Z',
    shipmentId: 'ST-BLR-CHN-B2M5K7',
    suggestions: ['Take NH-75 bypass', 'Expected delay: 45 minutes'],
    isRead: false
  },
  {
    id: 3,
    type: 'port',
    severity: 'MEDIUM',
    title: 'Port Congestion',
    message: 'Delhi customs experiencing delays. Clearance time extended.',
    icon: '🚢',
    timestamp: '2024-01-15T08:00:00Z',
    shipmentId: 'ST-DEL-BOM-A8X9K2',
    suggestions: ['Process documents online', 'Contact customs broker'],
    isRead: true
  }
]

// Mock route alternatives
export const mockAlternativeRoutes = {
  'ST-DEL-BOM-A8X9K2': [
    {
      id: 'ALT-1',
      name: 'Coastal Route',
      path: 'Delhi → Jaipur → Ahmedabad → Mumbai',
      distance: '1,485 km',
      eta: '30 hours',
      riskLevel: 'LOW',
      riskScore: 25,
      fuelCost: '₹26,500',
      tollCost: '₹2,800',
      weatherCondition: 'Clear',
      trafficDensity: 'Medium',
      isRecommended: true
    },
    {
      id: 'ALT-2',
      name: 'Central Highway',
      path: 'Delhi → Agra → Indore → Mumbai',
      distance: '1,520 km',
      eta: '29 hours',
      riskLevel: 'MEDIUM',
      riskScore: 45,
      fuelCost: '₹27,200',
      tollCost: '₹2,400',
      weatherCondition: 'Partly Cloudy',
      trafficDensity: 'Low',
      isRecommended: false
    }
  ],
  'ST-BLR-CHN-B2M5K7': [
    {
      id: 'ALT-1',
      name: 'Express Corridor',
      path: 'Bangalore → Vellore → Kanchipuram → Chennai',
      distance: '355 km',
      eta: '5.5 hours',
      riskLevel: 'LOW',
      riskScore: 15,
      fuelCost: '₹6,800',
      tollCost: '₹850',
      weatherCondition: 'Clear',
      trafficDensity: 'Low',
      isRecommended: true
    }
  ]
}

// Mock analytics data
export const mockAnalytics = {
  performanceData: [
    { hour: '00:00', deliveries: 12, disruptions: 2, efficiency: 85 },
    { hour: '04:00', deliveries: 8, disruptions: 1, efficiency: 90 },
    { hour: '08:00', deliveries: 25, disruptions: 5, efficiency: 78 },
    { hour: '12:00', deliveries: 30, disruptions: 8, efficiency: 72 },
    { hour: '16:00', deliveries: 28, disruptions: 6, efficiency: 75 },
    { hour: '20:00', deliveries: 18, disruptions: 3, efficiency: 82 }
  ],
  riskDistribution: [
    { name: 'Weather', value: 35, color: '#3b82f6' },
    { name: 'Traffic', value: 28, color: '#f59e0b' },
    { name: 'Port Delay', value: 20, color: '#ef4444' },
    { name: 'Road Work', value: 12, color: '#8b5cf6' },
    { name: 'Other', value: 5, color: '#10b981' }
  ],
  regionalPerformance: [
    { region: 'North', onTime: 92, delayed: 8, riskLevel: 15 },
    { region: 'South', onTime: 88, delayed: 12, riskLevel: 22 },
    { region: 'East', onTime: 85, delayed: 15, riskLevel: 30 },
    { region: 'West', onTime: 90, delayed: 10, riskLevel: 18 },
    { region: 'Central', onTime: 87, delayed: 13, riskLevel: 25 }
  ]
}

// Helper to generate new shipment ID
export const generateShipmentID = (origin, destination) => {
  const prefix = 'ST'
  const originCode = origin.substring(0, 3).toUpperCase()
  const destCode = destination.substring(0, 3).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6)
  return `${prefix}-${originCode}-${destCode}-${timestamp}${random}`
}

// Helper to calculate risk
export const calculateRisk = (shipment) => {
  const levels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
  const weights = {
    weather: 0.3,
    traffic: 0.25,
    historical: 0.2,
    political: 0.15,
    congestion: 0.1
  }
  
  const factors = {
    weather: Math.random() * 100,
    traffic: Math.random() * 100,
    historical: Math.random() * 50,
    political: Math.random() * 30,
    congestion: Math.random() * 100
  }
  
  const score = (
    factors.weather * weights.weather +
    factors.traffic * weights.traffic +
    factors.historical * weights.historical +
    factors.political * weights.political +
    factors.congestion * weights.congestion
  )
  
  let level
  if (score < 30) level = 'LOW'
  else if (score < 60) level = 'MEDIUM'
  else if (score < 80) level = 'HIGH'
  else level = 'CRITICAL'
  
  return { level, score: Math.round(score), factors }
}

// Helper for risk colors
export const getRiskColor = (level) => {
  const colors = {
    LOW: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300', hex: '#10b981' },
    MEDIUM: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', hex: '#f59e0b' },
    HIGH: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300', hex: '#f97316' },
    CRITICAL: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', hex: '#ef4444' }
  }
  return colors[level] || colors.LOW
}

// Format date helper
export const formatTimeAgo = (timestamp) => {
  const now = new Date()
  const date = new Date(timestamp)
  const seconds = Math.floor((now - date) / 1000)
  
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
  return `${Math.floor(seconds / 86400)} days ago`
}

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(amount)
}