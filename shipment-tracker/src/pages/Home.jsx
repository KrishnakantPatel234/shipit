import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div className="min-h-screen -m-4 md:-m-6 lg:-m-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #e2e8f0 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-full mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </span>
                <span className="text-sm font-medium text-blue-700">AI-Powered Logistics Platform</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
                Smart Logistics,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  Zero Disruptions
                </span>
              </h1>
              
              <p className="mt-6 text-xl text-gray-500 leading-relaxed max-w-xl">
                Real-time supply chain monitoring with AI-powered risk detection 
                and dynamic route optimization. Never miss a delivery again.
              </p>
              
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center px-8 py-4 bg-gray-900 text-white rounded-2xl font-semibold text-lg hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5"
                >
                  Get Started
                  <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/shipment/create"
                  className="inline-flex items-center px-8 py-4 bg-white text-gray-700 rounded-2xl font-semibold text-lg border-2 border-gray-200 hover:border-gray-300 transition-all"
                >
                  Create Shipment
                </Link>
              </div>
              
              {/* Trust Badges */}
              <div className="mt-12 flex items-center gap-8">
                <div className="flex -space-x-3">
                  {['AK', 'RS', 'PS', 'MK'].map((initials, i) => (
                    <div key={i} className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-sm font-semibold text-white ${
                      ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'][i]
                    }`}>
                      {initials}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Trusted by 500+ logistics companies</p>
                </div>
              </div>
            </div>
            
            {/* Right - Hero Image/Illustration */}
            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl blur-3xl opacity-20" />
                <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
                  {/* Mock Dashboard */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="w-32 h-3 bg-gray-200 rounded-full" />
                        <div className="w-24 h-2 bg-gray-100 rounded-full mt-2" />
                      </div>
                      <div className="w-16 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-green-700">LIVE</span>
                      </div>
                    </div>
                    
                    {/* Mock Map */}
                    <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl overflow-hidden border border-gray-100">
                      <div className="absolute inset-0" style={{
                        backgroundImage: 'radial-gradient(circle at 2px 2px, #cbd5e1 1px, transparent 0)',
                        backgroundSize: '20px 20px'
                      }} />
                      {/* Route Line */}
                      <svg className="absolute inset-0 w-full h-full">
                        <path d="M 50,150 Q 150,50 200,100 T 350,80" stroke="#3b82f6" strokeWidth="3" fill="none" strokeDasharray="5,5" />
                        <circle cx="50" cy="150" r="8" fill="#3b82f6" />
                        <circle cx="350" cy="80" r="8" fill="#ef4444" />
                      </svg>
                    </div>
                    
                    {/* Mock Stats */}
                    <div className="grid grid-cols-3 gap-3">
                      {[1,2,3].map(i => (
                        <div key={i} className="bg-gray-50 rounded-xl p-3">
                          <div className="w-full h-2 bg-gray-200 rounded-full" />
                          <div className="w-2/3 h-3 bg-gray-300 rounded-full mt-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Everything you need to manage logistics
            </h2>
            <p className="mt-4 text-xl text-gray-500">
              Powerful features to keep your supply chain running smoothly
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
                title: 'Real-time Tracking',
                description: 'Track your shipments in real-time with precise GPS location and animated route visualization.',
                color: 'bg-blue-50 border-blue-100'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: 'Risk Detection',
                description: 'AI-powered risk analysis using weather, traffic, and historical data to prevent disruptions.',
                color: 'bg-purple-50 border-purple-100'
              },
              {
                icon: (
                  <svg className="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: 'Auto Rerouting',
                description: 'Instant route optimization when disruptions are detected, minimizing delivery delays.',
                color: 'bg-pink-50 border-pink-100'
              }
            ].map((feature, i) => (
              <div key={i} className={`relative group p-8 rounded-2xl border ${feature.color} hover:shadow-xl transition-all duration-300`}>
                <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center mb-5 shadow-md">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '50K+', label: 'Active Shipments', color: 'text-blue-600' },
              { value: '99.9%', label: 'Uptime SLA', color: 'text-green-600' },
              { value: '94%', label: 'On-Time Delivery', color: 'text-purple-600' },
              { value: '2.4s', label: 'Response Time', color: 'text-pink-600' }
            ].map((stat, i) => (
              <div key={i} className="text-center p-6 bg-white rounded-2xl shadow-sm">
                <p className={`text-4xl font-bold ${stat.color} mb-2`}>{stat.value}</p>
                <p className="text-gray-500 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-white py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Ready to optimize your supply chain?
          </h2>
          <p className="text-xl text-gray-500 mb-10">
            Start tracking your shipments with AI-powered insights today.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center px-10 py-5 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5"
          >
            Launch Dashboard
            <svg className="ml-3 w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home