import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  RouteIcon, 
  ClockIcon, 
  ShieldCheckIcon,
  AlertTriangleIcon,
  NavigationIcon,
  TrendingDownIcon
} from 'lucide-react';

const RouteComparison = ({ currentRoute, onRouteSelect }) => {
  const [alternativeRoutes, setAlternativeRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const optimizeRoutes = () => {
    setIsOptimizing(true);
    
    // Simulate AI route optimization
    setTimeout(() => {
      const optimizedRoutes = [
        {
          id: 1,
          name: 'Primary Route',
          path: 'Mumbai → Pune → Nagpur → Delhi',
          distance: '1,432 km',
          eta: '28 hours',
          riskLevel: 'HIGH',
          riskScore: 78,
          fuelCost: '₹24,500',
          trafficDensity: 'High',
          weatherCondition: 'Rain expected',
          score: 65,
          isOptimal: false
        },
        {
          id: 2,
          name: 'Optimized Route (Recommended)',
          path: 'Mumbai → Surat → Bhopal → Agra → Delhi',
          distance: '1,523 km',
          eta: '26 hours',
          riskLevel: 'LOW',
          riskScore: 15,
          fuelCost: '₹22,800',
          trafficDensity: 'Low',
          weatherCondition: 'Clear',
          score: 92,
          isOptimal: true
        },
        {
          id: 3,
          name: 'Express Route',
          path: 'Mumbai → Ahmedabad → Jaipur → Delhi',
          distance: '1,389 km',
          eta: '24 hours',
          riskLevel: 'MEDIUM',
          riskScore: 45,
          fuelCost: '₹23,200',
          trafficDensity: 'Medium',
          weatherCondition: 'Partly cloudy',
          score: 78,
          isOptimal: false
        }
      ];
      
      setAlternativeRoutes(optimizedRoutes);
      setSelectedRoute(optimizedRoutes[1]); // Auto-select optimal
      setIsOptimizing(false);
    }, 2000);
  };

  useEffect(() => {
    optimizeRoutes();
  }, []);

  const getRiskColor = (level) => {
    const colors = {
      LOW: 'bg-green-500',
      MEDIUM: 'bg-yellow-500',
      HIGH: 'bg-red-500',
      CRITICAL: 'bg-red-700'
    };
    return colors[level] || 'bg-gray-500';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
          <RouteIcon className="h-6 w-6 text-purple-600" />
          Route Optimization
        </h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={optimizeRoutes}
          disabled={isOptimizing}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
        >
          {isOptimizing ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <NavigationIcon className="h-4 w-4" />
              </motion.div>
              Optimizing...
            </>
          ) : (
            <>
              <TrendingDownIcon className="h-4 w-4" />
              Re-optimize
            </>
          )}
        </motion.button>
      </div>

      {/* Current vs Optimal Summary */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangleIcon className="h-5 w-5 text-red-600" />
            <span className="font-semibold text-red-800 dark:text-red-300">Current Route</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400">Risk Score: 78/100</p>
          <p className="text-sm text-red-600 dark:text-red-400">ETA: 28 hours</p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheckIcon className="h-5 w-5 text-green-600" />
            <span className="font-semibold text-green-800 dark:text-green-300">Optimal Route</span>
          </div>
          <p className="text-sm text-green-600 dark:text-green-400">Risk Score: 15/100</p>
          <p className="text-sm text-green-600 dark:text-green-400">ETA: 26 hours</p>
          <p className="text-sm text-green-600 dark:text-green-400 font-semibold">Save: ₹1,700 fuel</p>
        </motion.div>
      </div>

      {/* Route Cards */}
      <div className="space-y-4">
        {alternativeRoutes.map((route, index) => (
          <motion.div
            key={route.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              setSelectedRoute(route);
              onRouteSelect?.(route);
            }}
            className={`p-4 rounded-xl cursor-pointer transition-all border-2 ${
              selectedRoute?.id === route.id
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 shadow-lg'
                : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold dark:text-white">{route.name}</h3>
                  {route.isOptimal && (
                    <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                      ★ Optimal
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {route.path}
                </p>
              </div>
              <div className={`px-2 py-1 ${getRiskColor(route.riskLevel)} text-white text-xs rounded-full`}>
                {route.riskLevel}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex items-center gap-1 text-sm">
                <NavigationIcon className="h-3 w-3 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-400">{route.distance}</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <ClockIcon className="h-3 w-3 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-400">{route.eta}</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-gray-600 dark:text-gray-400">Fuel: {route.fuelCost}</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-gray-600 dark:text-gray-400">Score: {route.score}/100</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Route Safety Score</span>
                <span>{route.score}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${route.score}%` }}
                  transition={{ duration: 1 }}
                  className={`h-full rounded-full ${
                    route.score > 80 ? 'bg-green-500' :
                    route.score > 50 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                />
              </div>
            </div>

            {selectedRoute?.id === route.id && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full mt-3 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700"
              >
                ✓ Accept This Route
              </motion.button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RouteComparison;