import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { 
  TrendingUpIcon, 
  TrendingDownIcon, 
  ActivityIcon,
  ShieldCheckIcon,
  ClockIcon 
} from 'lucide-react';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('24h');
  
  const performanceData = [
    { hour: '00:00', deliveries: 12, disruptions: 2, efficiency: 85 },
    { hour: '04:00', deliveries: 8, disruptions: 1, efficiency: 90 },
    { hour: '08:00', deliveries: 25, disruptions: 5, efficiency: 78 },
    { hour: '12:00', deliveries: 30, disruptions: 8, efficiency: 72 },
    { hour: '16:00', deliveries: 28, disruptions: 6, efficiency: 75 },
    { hour: '20:00', deliveries: 18, disruptions: 3, efficiency: 82 },
    { hour: '23:59', deliveries: 10, disruptions: 1, efficiency: 88 }
  ];

  const riskDistribution = [
    { name: 'Weather', value: 35, color: '#3b82f6' },
    { name: 'Traffic', value: 28, color: '#f59e0b' },
    { name: 'Port Delay', value: 20, color: '#ef4444' },
    { name: 'Road Work', value: 12, color: '#8b5cf6' },
    { name: 'Other', value: 5, color: '#10b981' }
  ];

  const regionalPerformance = [
    { region: 'North', onTime: 92, delayed: 8, riskLevel: 15 },
    { region: 'South', onTime: 88, delayed: 12, riskLevel: 22 },
    { region: 'East', onTime: 85, delayed: 15, riskLevel: 30 },
    { region: 'West', onTime: 90, delayed: 10, riskLevel: 18 },
    { region: 'Central', onTime: 87, delayed: 13, riskLevel: 25 }
  ];

  const radarData = [
    { metric: 'Speed', value: 85, fullMark: 100 },
    { metric: 'Safety', value: 92, fullMark: 100 },
    { metric: 'Cost', value: 78, fullMark: 100 },
    { metric: 'Reliability', value: 88, fullMark: 100 },
    { metric: 'Coverage', value: 90, fullMark: 100 },
    { metric: 'Risk Mgmt', value: 82, fullMark: 100 }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Supply chain performance metrics
          </p>
        </div>
        <div className="flex gap-2">
          {['24h', '7d', '30d', '90d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                timeRange === range
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="On-Time Delivery"
          value="92%"
          trend="+3.2%"
          positive={true}
          icon={<ShieldCheckIcon className="h-6 w-6 text-green-600" />}
        />
        <KPICard
          title="Avg Response Time"
          value="2.4 min"
          trend="-12%"
          positive={true}
          icon={<ClockIcon className="h-6 w-6 text-blue-600" />}
        />
        <KPICard
          title="Disruption Rate"
          value="8.5%"
          trend="+1.2%"
          positive={false}
          icon={<TrendingUpIcon className="h-6 w-6 text-red-600" />}
        />
        <KPICard
          title="Route Efficiency"
          value="94%"
          trend="+5%"
          positive={true}
          icon={<ActivityIcon className="h-6 w-6 text-purple-600" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Performance Timeline */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Performance Timeline</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="hour" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="efficiency" 
                stroke="#8b5cf6" 
                fill="#8b5cf6" 
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="disruptions" 
                stroke="#ef4444" 
                fill="#ef4444" 
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Risk Distribution */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskDistribution}
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Regional Performance */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Regional Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regionalPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="region" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip />
              <Bar dataKey="onTime" fill="#10b981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="riskLevel" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Overall Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" stroke="#9CA3AF" />
              <PolarRadiusAxis stroke="#9CA3AF" />
              <Radar
                dataKey="value"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </motion.div>
  );
};

const KPICard = ({ title, value, trend, positive, icon }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg"
  >
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm text-gray-600 dark:text-gray-400">{title}</span>
      {icon}
    </div>
    <div className="flex items-end gap-2">
      <span className="text-3xl font-bold dark:text-white">{value}</span>
      <span className={`flex items-center text-sm ${positive ? 'text-green-600' : 'text-red-600'}`}>
        {positive ? <TrendingUpIcon className="h-4 w-4" /> : <TrendingDownIcon className="h-4 w-4" />}
        {trend}
      </span>
    </div>
  </motion.div>
);

export default Analytics;