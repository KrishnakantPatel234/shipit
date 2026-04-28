// Simulated risk factors (will connect to real APIs later)
const RISK_FACTORS = {
  WEATHER: 0.3,
  TRAFFIC: 0.25,
  HISTORICAL: 0.2,
  POLITICAL: 0.15,
  CONGESTION: 0.1
};

export const calculateRiskScore = (shipment) => {
  // Simulate risk data
  const weatherRisk = Math.random() * 100;
  const trafficRisk = Math.random() * 100;
  const historicalRisk = Math.random() * 100;
  const politicalRisk = Math.random() * 10;
  const congestionRisk = Math.random() * 100;
  
  const riskScore = (
    weatherRisk * RISK_FACTORS.WEATHER +
    trafficRisk * RISK_FACTORS.TRAFFIC +
    historicalRisk * RISK_FACTORS.HISTORICAL +
    politicalRisk * RISK_FACTORS.POLITICAL +
    congestionRisk * RISK_FACTORS.CONGESTION
  ).toFixed(2);
  
  return {
    score: parseFloat(riskScore),
    level: getRiskLevel(parseFloat(riskScore)),
    factors: {
      weather: weatherRisk.toFixed(1),
      traffic: trafficRisk.toFixed(1),
      historical: historicalRisk.toFixed(1),
      political: politicalRisk.toFixed(1),
      congestion: congestionRisk.toFixed(1)
    }
  };
};

export const getRiskLevel = (score) => {
  if (score < 30) return 'LOW';
  if (score < 60) return 'MEDIUM';
  if (score < 80) return 'HIGH';
  return 'CRITICAL';
};

export const getRiskColor = (level) => {
  const colors = {
    LOW: 'bg-green-100 text-green-800 border-green-300',
    MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    HIGH: 'bg-orange-100 text-orange-800 border-orange-300',
    CRITICAL: 'bg-red-100 text-red-800 border-red-300'
  };
  return colors[level] || colors.LOW;
};