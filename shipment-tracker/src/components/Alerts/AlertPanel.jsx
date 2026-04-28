import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BellIcon, 
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  TruckIcon,
  MapPinIcon,
  ClockIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const AlertPanel = ({ shipmentId }) => {
  const [alerts, setAlerts] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);

  // Simulate real-time alerts
  useEffect(() => {
    const generateRandomAlert = () => {
      const alertTypes = [
        {
          type: 'weather',
          title: 'Severe Weather Alert',
          message: 'Heavy rainfall expected on current route',
          severity: 'HIGH',
          icon: '🌧️',
          suggestions: ['Reroute via Nagpur', 'Delay departure by 2 hours']
        },
        {
          type: 'traffic',
          title: 'Traffic Congestion',
          message: 'Major traffic jam detected ahead',
          severity: 'MEDIUM',
          icon: '🚗',
          suggestions: ['Take alternate highway', 'Expected delay: 45 mins']
        },
        {
          type: 'port',
          title: 'Port Congestion',
          message: 'Mumbai port experiencing delays',
          severity: 'CRITICAL',
          icon: '🚢',
          suggestions: ['Redirect to JNPT port', 'Use air freight alternative']
        },
        {
          type: 'road',
          title: 'Road Closure',
          message: 'NH-48 blocked due to construction',
          severity: 'HIGH',
          icon: '🚧',
          suggestions: ['Take NH-60 bypass', 'Alternative route available']
        }
      ];

      const randomAlert = {
        id: Date.now(),
        ...alertTypes[Math.floor(Math.random() * alertTypes.length)],
        timestamp: new Date().toISOString(),
        shipmentId: shipmentId || 'ST-Current',
        isNew: true
      };

      return randomAlert;
    };

    // Initial alerts
    const initialAlerts = [
      {
        id: 1,
        type: 'weather',
        title: 'Cyclone Warning',
        message: 'Cyclone approaching western coast',
        severity: 'CRITICAL',
        icon: '🌪️',
        timestamp: new Date().toISOString(),
        shipmentId: shipmentId || 'ST-DEL-BOM-A8X9K2',
        suggestions: ['Immediate reroute required', 'Hold shipments for 24 hours'],
        isNew: false
      },
      {
        id: 2,
        type: 'traffic',
        title: 'High Traffic Volume',
        message: 'Peak hour traffic on expressway',
        severity: 'MEDIUM',
        icon: '🚗',
        timestamp: new Date().toISOString(),
        shipmentId: shipmentId || 'ST-BLR-CHN-B2M5K7',
        suggestions: ['Delay departure by 1 hour'],
        isNew: false
      }
    ];

    setAlerts(initialAlerts);

    // Generate new alerts every 30 seconds
    const interval = setInterval(() => {
      const newAlert = generateRandomAlert();
      setAlerts(prev => [newAlert, ...prev]);
      
      // Auto-dismiss after 10 seconds
      setTimeout(() => {
        setAlerts(prev => prev.map(a => 
          a.id === newAlert.id ? { ...a, isNew: false } : a
        ));
      }, 10000);
    }, 30000);

    return () => clearInterval(interval);
  }, [shipmentId]);

  const dismissAlert = (alertId) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const getSeverityStyles = (severity) => {
    const styles = {
      CRITICAL: {
        border: 'border-l-4 border-red-500',
        bg: 'bg-red-50 dark:bg-red-900/20',
        badge: 'bg-red-500',
        text: 'text-red-800 dark:text-red-300'
      },
      HIGH: {
        border: 'border-l-4 border-orange-500',
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        badge: 'bg-orange-500',
        text: 'text-orange-800 dark:text-orange-300'
      },
      MEDIUM: {
        border: 'border-l-4 border-yellow-500',
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        badge: 'bg-yellow-500',
        text: 'text-yellow-800 dark:text-yellow-300'
      },
      LOW: {
        border: 'border-l-4 border-green-500',
        bg: 'bg-green-50 dark:bg-green-900/20',
        badge: 'bg-green-500',
        text: 'text-green-800 dark:text-green-300'
      }
    };
    return styles[severity] || styles.LOW;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 15, -15, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <BellIcon className="h-6 w-6 text-blue-600" />
          </motion.div>
          <h2 className="text-xl font-bold dark:text-white">Live Alerts</h2>
        </div>
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm font-semibold">
          {alerts.length} Active
        </span>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        <AnimatePresence>
          {alerts.map((alert, index) => {
            const severityStyle = getSeverityStyles(alert.severity);
            
            return (
              <motion.div
                key={alert.id}
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative p-4 rounded-xl ${severityStyle.border} ${severityStyle.bg} ${alert.isNew ? 'animate-pulse' : ''}`}
              >
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">{alert.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${severityStyle.text}`}>
                        {alert.title}
                      </h3>
                      <span className={`px-2 py-0.5 ${severityStyle.badge} text-white text-xs rounded-full`}>
                        {alert.severity}
                      </span>
                      {alert.isNew && (
                        <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {alert.message}
                    </p>
                    
                    <p className="text-xs text-gray-500 mb-3">
                      Shipment: {alert.shipmentId}
                    </p>

                    {/* Suggestions */}
                    {alert.suggestions && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                          🎯 Suggested Actions:
                        </p>
                        {alert.suggestions.map((suggestion, idx) => (
                          <motion.button
                            key={idx}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full text-left px-3 py-2 bg-white dark:bg-gray-700 rounded-lg text-sm hover:shadow-md transition-all"
                          >
                            {idx + 1}. {suggestion}
                          </motion.button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-3">
                      <ClockIcon className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-400">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AlertPanel;