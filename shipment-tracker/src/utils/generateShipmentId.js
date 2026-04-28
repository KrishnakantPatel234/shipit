export const generateShipmentID = (origin, destination) => {
  const prefix = 'ST';
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  
  // Generate route code from origin/destination
  const originCode = origin.substring(0, 3).toUpperCase();
  const destCode = destination.substring(0, 3).toUpperCase();
  const routeCode = `${originCode}-${destCode}`;
  
  // Simple checksum
  const checksum = Math.random().toString(36).substring(2, 4).toUpperCase();
  
  return `ST-${routeCode}-${timestamp}-${checksum}`;
};

export const parseShipmentID = (shipmentId) => {
  const parts = shipmentId.split('-');
  return {
    prefix: parts[0],
    origin: parts[1],
    destination: parts[2],
    timestamp: parts[3],
    checksum: parts[4]
  };
};