const today = new Date();

function generateFleetInsights(vehicles, trips, drivers) {
  const alerts = [];
  const suggestions = [];

  // Helper to check difference in days
  const getDaysDiff = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const timeDiff = date.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  // 1. Vehicle alerts and suggestions
  vehicles.forEach(vehicle => {
    // Insurance check
    if (!vehicle.insuranceExpiryDate) {
      alerts.push(`Vehicle ${vehicle.truckNumber} has no insurance record on file.`);
    } else {
      const insDays = getDaysDiff(vehicle.insuranceExpiryDate);
      if (insDays !== null) {
        if (insDays < 0) {
          alerts.push(`Vehicle ${vehicle.truckNumber} insurance expired on ${vehicle.insuranceExpiryDate}.`);
        } else if (insDays <= 30) {
          alerts.push(`Vehicle ${vehicle.truckNumber} insurance is expiring soon on ${vehicle.insuranceExpiryDate} (${insDays} days left).`);
          suggestions.push(`Renew insurance for vehicle ${vehicle.truckNumber} before it expires in ${insDays} days.`);
        }
      }
    }

    // Permit check
    if (!vehicle.permitExpiryDate) {
      alerts.push(`Vehicle ${vehicle.truckNumber} has no permit record on file.`);
    } else {
      const permitDays = getDaysDiff(vehicle.permitExpiryDate);
      if (permitDays !== null) {
        if (permitDays < 0) {
          alerts.push(`Vehicle ${vehicle.truckNumber} permit expired on ${vehicle.permitExpiryDate}.`);
        } else if (permitDays <= 30) {
          alerts.push(`Vehicle ${vehicle.truckNumber} permit is expiring soon on ${vehicle.permitExpiryDate} (${permitDays} days left).`);
          suggestions.push(`Schedule permit renewal for vehicle ${vehicle.truckNumber} (expires in ${permitDays} days).`);
        }
      }
    }

    // Vehicle in maintenance with active trip
    if (vehicle.availabilityStatus === 'maintenance') {
      const activeTrip = trips.find(t => t.vehicleId === vehicle.id && (t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit'));
      if (activeTrip) {
        alerts.push(`Vehicle ${vehicle.truckNumber} is in maintenance but has an active trip dispatched (Trip ID: ${activeTrip.id.slice(-6)}).`);
      }
    }
  });

  // 2. Driver alerts and suggestions
  const availableDriversCount = drivers.filter(d => d.status === 'available').length;
  if (availableDriversCount === 0) {
    alerts.push('No drivers are currently available for dispatch.');
  } else {
    suggestions.push(`${availableDriversCount} drivers are available. Consider assigning them to active shifts.`);
  }

  // 3. General suggestions
  const readyVehicles = vehicles.filter(v => v.availabilityStatus === 'available' && v.maintenanceStatus === 'good');
  if (readyVehicles.length > 0) {
    suggestions.push(`${readyVehicles.length} vehicles are fully serviced and available for dispatch.`);
  } else {
    suggestions.push('No vehicles are currently available and in good status. Perform inspections on standby assets.');
  }

  const activeTripsCount = trips.filter(t => t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit').length;
  if (activeTripsCount > 0) {
    suggestions.push(`${activeTripsCount} shipments are active in transit — monitor routes and ETAs.`);
  }

  // 4. Summary Paragraph
  const totalVehicles = vehicles.length;
  const maintenanceCount = vehicles.filter(v => v.availabilityStatus === 'maintenance').length;
  const onTripCount = vehicles.filter(v => v.availabilityStatus === 'on_trip').length;
  const availableCount = vehicles.filter(v => v.availabilityStatus === 'available').length;
  const totalDrivers = drivers.length;
  const activeDriversCount = drivers.filter(d => d.status === 'on_trip').length;

  const summary = `The fleet currently consists of ${totalVehicles} registered transport vehicles, with ${availableCount} available for immediate dispatch, ${onTripCount} active on the road, and ${maintenanceCount} undergoing servicing. Out of ${totalDrivers} operators on the roster, ${availableDriversCount} are currently available for duty, while ${activeDriversCount} are active on transit routes. Operations management should resolve the ${alerts.length} outstanding warnings and document compliance issues to ensure zero service disruption.`;

  return {
    alerts,
    suggestions,
    summary
  };
}

function calculateFreightRate(origin, destination, weight, goodsType) {
  const baseRate = 5000;
  const miles = Math.max(100, ((origin.charCodeAt(0) || 0) + (destination.charCodeAt(0) || 0)) * 6);
  const fuelRate = 12.00;
  const mileageSurcharge = Number((miles * fuelRate).toFixed(2));
  
  const weightTons = Number(weight) || 0;
  const weightSurcharge = Number((weightTons * 800).toFixed(2));
  
  let goodsMultiplier = 1.0;
  switch (String(goodsType).toLowerCase()) {
    case 'electronics':
      goodsMultiplier = 1.2;
      break;
    case 'food':
      goodsMultiplier = 1.1;
      break;
    case 'chemical':
      goodsMultiplier = 1.35;
      break;
    case 'heavy machinery':
    case 'heavy_machinery':
      goodsMultiplier = 1.5;
      break;
  }
  
  const subtotal = baseRate + mileageSurcharge + weightSurcharge;
  const totalRate = Number((subtotal * goodsMultiplier).toFixed(2));
  
  return {
    miles,
    baseRate,
    mileageSurcharge,
    weightSurcharge,
    goodsMultiplier,
    totalRate
  };
}

function explainTripDelay(tripId, trip) {
  if (!trip) return { delayHours: 0, reason: 'No delay detected.' };
  
  const charCodeSum = String(tripId).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const delayHours = (charCodeSum % 3) + 1; // 1 to 3 hours
  
  const reasons = [
    'Congestion and slow-moving traffic on metropolitan expressways.',
    'Heavy thunderstorms and reduced highway visibility.',
    'Consignment safety inspection and weight-bridge verification delays.',
    'Highway toll plaza queue build-ups and lane closures.'
  ];
  const reason = reasons[charCodeSum % reasons.length];
  
  return {
    delayHours,
    reason
  };
}

function generateCustomerDrafts(trip, vehicle) {
  if (!trip) return null;
  const truckNo = vehicle ? vehicle.truckNumber : 'N/A';
  const goods = trip.goodsType || 'Goods';
  
  const whatsapp = `🚚 *HK Shipping Update* \nYour shipment *#${String(trip.id).slice(-6)}* (${goods}) from *${trip.origin}* to *${trip.destination}* is currently *${trip.status}*. Vehicle: ${truckNo}. Current ETA: ${trip.eta ? new Date(trip.eta).toLocaleDateString() : 'N/A'}. Thank you for choosing HK Shipping!`;
  
  const email = `Subject: Shipment Status Update - HK Shipping\n\nDear Customer,\n\nWe would like to inform you that your shipment of ${goods} (Trip ID: #${String(trip.id).slice(-6)}) is currently ${trip.status} on its route from ${trip.origin} to ${trip.destination}.\n\nAssigned Vehicle: ${truckNo}\nEstimated Delivery: ${trip.eta ? new Date(trip.eta).toLocaleString() : 'Pending'}\n\nThank you for your business.\n\nBest regards,\nHK Shipping Operations`;
  
  const sms = `HK Shipping Update: Trip #${String(trip.id).slice(-6)} (${goods}) is ${trip.status}. ETA: ${trip.eta ? new Date(trip.eta).toLocaleDateString() : 'N/A'}. Details: contact support.`;
  
  return {
    whatsapp,
    email,
    sms
  };
}

module.exports = {
  generateFleetInsights,
  calculateFreightRate,
  explainTripDelay,
  generateCustomerDrafts
};
