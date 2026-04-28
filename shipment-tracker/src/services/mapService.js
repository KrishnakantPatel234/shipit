import axios from 'axios'

// ==================== GEOCODING - Multiple Sources ====================

// Source 1: Nominatim (OpenStreetMap) - Free, no key needed
const searchNominatim = async (query) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: query,
        format: 'json',
        limit: 5,
        addressdetails: 1,
        'accept-language': 'en'
      },
      headers: {
        'User-Agent': 'ShipTrackPro/1.0'
      },
      timeout: 5000
    })

    return response.data.map(item => ({
      displayName: item.display_name,
      shortName: item.display_name.split(',')[0],
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      type: item.type,
      category: item.category
    }))
  } catch (error) {
    return []
  }
}

// Source 2: Photon - Fast autocomplete, free
const searchPhoton = async (query) => {
  try {
    const response = await axios.get('https://photon.komoot.io/api/', {
      params: {
        q: query,
        limit: 5,
        lang: 'en'
      },
      timeout: 5000
    })

    return response.data.features.map(item => {
      const props = item.properties
      const name = props.name || ''
      const street = props.street || ''
      const city = props.city || ''
      const state = props.state || ''
      const country = props.country || ''
      
      return {
        displayName: [name, street, city, state, country].filter(Boolean).join(', '),
        shortName: name || street || city || 'Unknown',
        lat: item.geometry.coordinates[1],
        lon: item.geometry.coordinates[0],
        type: props.type || 'place',
        category: props.type || ''
      }
    })
  } catch (error) {
    return []
  }
}

// Source 3: OpenRouteService Geocoding (free tier)
const searchORS = async (query) => {
  try {
    const response = await axios.get('https://api.openrouteservice.org/geocode/search', {
      params: {
        api_key: '5b3ce3597851110001cf6248', // Free demo key
        text: query,
        size: 5
      },
      timeout: 5000
    })

    return response.data.features.map(item => ({
      displayName: item.properties.label,
      shortName: item.properties.name || item.properties.label.split(',')[0],
      lat: item.geometry.coordinates[1],
      lon: item.geometry.coordinates[0],
      type: item.properties.layer || 'place',
      category: item.properties.layer || ''
    }))
  } catch (error) {
    return []
  }
}

// ==================== MAIN SEARCH FUNCTION ====================
// Searches ALL sources and combines results

export const searchLocation = async (query) => {
  if (!query || query.trim().length < 1) return []

  // Try all sources in parallel
  const results = await Promise.allSettled([
    searchNominatim(query),
    searchPhoton(query),
    searchORS(query)
  ])

  // Combine all results
  let allResults = []
  
  results.forEach(result => {
    if (result.status === 'fulfilled' && Array.isArray(result.value)) {
      allResults = [...allResults, ...result.value]
    }
  })

  // Remove duplicates (same coordinates)
  const seen = new Set()
  const unique = allResults.filter(item => {
    const key = `${item.lat.toFixed(5)},${item.lon.toFixed(5)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  return unique.slice(0, 8)
}

// ==================== REVERSE GEOCODING ====================
export const reverseGeocode = async (lat, lon) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        lat,
        lon,
        format: 'json',
        addressdetails: 1
      },
      headers: {
        'User-Agent': 'ShipTrackPro/1.0'
      },
      timeout: 5000
    })

    return {
      displayName: response.data.display_name,
      address: response.data.address
    }
  } catch (error) {
    return null
  }
}

// ==================== REAL ROAD ROUTING ====================

export const getRoadRoutes = async (startLat, startLon, endLat, endLon) => {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${startLon},${startLat};${endLon},${endLat}`
    
    const response = await axios.get(url, {
      params: {
        overview: 'full',
        geometries: 'geojson',
        steps: 'true',
        alternatives: 'true',
        continue_straight: 'false'
      },
      timeout: 10000
    })

    if (response.data?.routes?.length > 0) {
      return response.data.routes.map((route, index) => ({
        id: `route-${index}`,
        coordinates: route.geometry.coordinates.map(c => [c[1], c[0]]),
        distanceKm: (route.distance / 1000).toFixed(1),
        durationMin: Math.round(route.duration / 60),
        isShortest: index === 0,
        isAlternative: index > 0
      }))
    }
    return []
  } catch (error) {
    console.error('Routing error:', error)
    return []
  }
}

// ==================== WEATHER ====================

export const getWeather = async (lat, lon) => {
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current_weather: true,
        hourly: 'relativehumidity_2m',
        timezone: 'auto'
      },
      timeout: 5000
    })

    const w = response.data.current_weather
    const humidity = response.data.hourly?.relativehumidity_2m?.[0] || 50

    let condition = 'Clear'
    const code = w.weathercode
    if (code === 0) condition = 'Clear'
    else if (code <= 3) condition = 'Cloudy'
    else if (code <= 48) condition = 'Fog'
    else if (code <= 57) condition = 'Drizzle'
    else if (code <= 67) condition = 'Rain'
    else if (code >= 95) condition = 'Storm'

    return {
      temperature: w.temperature,
      windspeed: w.windspeed,
      condition,
      humidity,
      isBad: code >= 51 || code >= 95
    }
  } catch (error) {
    return { temperature: 28, windspeed: 10, condition: 'Clear', humidity: 50, isBad: false }
  }
}

// ==================== RISK CALCULATION ====================

export const calculateRouteRisk = async (coordinates, distanceKm) => {
  try {
    const mid = Math.floor(coordinates.length / 2)
    const points = [coordinates[0], coordinates[mid], coordinates[coordinates.length - 1]]
    
    const weatherData = await Promise.all(points.map(p => getWeather(p[0], p[1])))
    
    // Weather risk
    let weatherRisk = 10
    weatherData.forEach(w => {
      if (w.isBad) weatherRisk += 30
      if (w.windspeed > 30) weatherRisk += 20
      if (w.humidity > 85) weatherRisk += 10
    })
    weatherRisk = Math.min(100, weatherRisk)

    // Traffic risk
    const hour = new Date().getHours()
    let trafficRisk = 20
    if (hour >= 8 && hour <= 11) trafficRisk += 35
    if (hour >= 17 && hour <= 20) trafficRisk += 40
    if (parseFloat(distanceKm) > 100) trafficRisk += 15
    trafficRisk = Math.min(100, trafficRisk)

    // Road risk
    let roadRisk = 15
    if (coordinates.length > 0 && parseFloat(distanceKm) > 50) roadRisk += 15
    roadRisk = Math.min(100, roadRisk)

    // Time risk
    let timeRisk = 10
    if (hour >= 22 || hour <= 5) timeRisk += 20
    timeRisk = Math.min(100, timeRisk)

    // Total
    const total = Math.round(
      weatherRisk * 0.35 +
      trafficRisk * 0.30 +
      roadRisk * 0.20 +
      timeRisk * 0.15
    )

    let level
    if (total < 25) level = 'LOW'
    else if (total < 50) level = 'MEDIUM'
    else if (total < 75) level = 'HIGH'
    else level = 'CRITICAL'

    return {
      score: total,
      level,
      factors: { weather: weatherRisk, traffic: trafficRisk, road: roadRisk, time: timeRisk },
      details: {
        weather: weatherData[1]?.condition || 'Clear',
        temperature: weatherData[1]?.temperature || 28,
        traffic: trafficRisk > 60 ? 'Heavy' : trafficRisk > 30 ? 'Moderate' : 'Light'
      }
    }
  } catch (error) {
    return {
      score: 25, level: 'LOW',
      factors: { weather: 20, traffic: 30, road: 15, time: 10 },
      details: { weather: 'Clear', temperature: 28, traffic: 'Moderate' }
    }
  }
}

// ==================== HELPERS ====================

export const generateShipmentID = (origin, destination) => {
  const getCode = (str) => {
    // Extract meaningful part from address
    const words = str.split(/[,\s]+/).filter(w => w.length >= 3)
    for (const word of words) {
      const clean = word.replace(/[^a-zA-Z]/g, '')
      if (clean.length >= 3) {
        return clean.substring(0, 3).toUpperCase()
      }
    }
    return 'LOC'
  }

  const o = getCode(origin)
  const d = getCode(destination)
  const random = Math.random().toString(36).substring(2, 5).toUpperCase()
  const time = Date.now().toString(36).slice(-4).toUpperCase()
  
  return `ST-${o}-${d}-${random}${time}`
}

export const formatDuration = (minutes) => {
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hrs === 0) return `${mins} min`
  if (mins === 0) return `${hrs}h`
  return `${hrs}h ${mins}m`
}