import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

const ShipmentDetail = ({ darkMode }) => {
  const { id } = useParams()
  const [shipment, setShipment] = useState(null)

  useEffect(() => {
    const shipments = JSON.parse(localStorage.getItem('shipments') || '[]')
    const found = shipments.find(s => s.id === id)
    setShipment(found)
  }, [id])

  if (!shipment) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-xl">Shipment not found</p>
          <Link to="/dashboard" className="text-blue-600 hover:underline mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Link to="/dashboard" className="text-blue-600 hover:underline mb-6 inline-block">
        ← Back to Dashboard
      </Link>
      
      <div className={`p-8 rounded-2xl shadow-lg ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{shipment.id}</h1>
            <p className="text-lg text-gray-500">{shipment.origin} → {shipment.destination}</p>
          </div>
          <span className={`px-4 py-2 rounded-full font-semibold text-sm ${
            shipment.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
            shipment.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
            shipment.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {shipment.riskLevel || 'LOW'} Risk
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-3">📦 Package Details</h3>
            <p>Type: {shipment.packageType}</p>
            <p>Weight: {shipment.weight} kg</p>
            <p>Priority: {shipment.priority}</p>
          </div>
          
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-3">🚚 Delivery Info</h3>
            <p>Status: {shipment.status}</p>
            <p>ETA: {shipment.eta || 'Calculating...'}</p>
            <p>Created: {new Date(shipment.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-8">
          <Link 
            to={`/shipment/${shipment.id}/tracking`}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-block"
          >
            Track Live Location
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ShipmentDetail