export const isExpiredOrMissing = (dateString) => {
  if (!dateString) return true;
  const expiry = new Date(dateString);
  const today = new Date();
  return expiry < today;
};

export const getComplianceAlerts = (vehicle) => {
  const alerts = [];
  const today = new Date();

  // Insurance check
  if (!vehicle.insuranceExpiryDate) {
    alerts.push({ type: 'missing_insurance', label: 'No Insurance', desc: 'Missing document' });
  } else {
    const insuranceDate = new Date(vehicle.insuranceExpiryDate);
    if (insuranceDate < today) {
      alerts.push({ type: 'expired_insurance', label: 'Insurance Expired', desc: `Expired: ${vehicle.insuranceExpiryDate}` });
    }
  }

  // Permit check
  if (!vehicle.permitExpiryDate) {
    alerts.push({ type: 'missing_permit', label: 'No Permit', desc: 'Missing document' });
  } else {
    const permitDate = new Date(vehicle.permitExpiryDate);
    if (permitDate < today) {
      alerts.push({ type: 'expired_permit', label: 'Permit Expired', desc: `Expired: ${vehicle.permitExpiryDate}` });
    }
  }

  return alerts;
};
