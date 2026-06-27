import React, { useState, useEffect } from 'react';

const today = new Date();

const getLocalInsights = (vehicles, trips, drivers) => {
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
      const activeTrip = trips.find(t => String(t.vehicleId) === String(vehicle.id) && (t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit'));
      if (activeTrip) {
        alerts.push(`Vehicle ${vehicle.truckNumber} is in maintenance but has an active trip dispatched (Trip ID: ${String(activeTrip.id).slice(-6)}).`);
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
};

export default function InsightsPanel({ apiBaseUrl, isDemoMode, vehicles, trips, drivers }) {
  const [activeTab, setActiveTab] = useState('summary');
  const [insights, setInsights] = useState({ alerts: [], suggestions: [], summary: '' });
  const [loading, setLoading] = useState(false);

  // Rate Assistant State
  const [rateForm, setRateForm] = useState({ origin: '', destination: '', weight: '', goodsType: 'General' });
  const [rateResult, setRateResult] = useState(null);
  const [rateError, setRateError] = useState('');
  const [rateLoading, setRateLoading] = useState(false);

  // Delay Explainer State
  const [selectedTripId, setSelectedTripId] = useState('');
  const [delayResult, setDelayResult] = useState(null);
  const [delayLoading, setDelayLoading] = useState(false);

  // Customer Communicator State
  const [draftTripId, setDraftTripId] = useState('');
  const [draftChannel, setDraftChannel] = useState('whatsapp');
  const [draftResult, setDraftResult] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      if (isDemoMode) {
        const localData = getLocalInsights(vehicles, trips, drivers);
        setInsights(localData);
      } else {
        const response = await fetch(`${apiBaseUrl}/insights`);
        if (!response.ok) {
          throw new Error('Failed to fetch insights');
        }
        const data = await response.json();
        setInsights(data);
      }
    } catch (error) {
      console.error('Error loading fleet insights:', error);
      const localData = getLocalInsights(vehicles, trips, drivers);
      setInsights(localData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [isDemoMode, vehicles, trips, drivers]);

  const handleCalculateRate = async (e) => {
    e.preventDefault();
    if (!rateForm.origin.trim() || !rateForm.destination.trim()) return;
    setRateLoading(true);
    setRateResult(null);
    setRateError('');
    try {
      if (isDemoMode) {
        const baseRate = 5000;
        const miles = Math.max(100, ((rateForm.origin.charCodeAt(0) || 0) + (rateForm.destination.charCodeAt(0) || 0)) * 6);
        const fuelRate = 12.00;
        const mileageSurcharge = Number((miles * fuelRate).toFixed(2));
        const weightSurcharge = Number((Number(rateForm.weight || 0) * 800).toFixed(2));
        let goodsMultiplier = 1.0;
        switch (String(rateForm.goodsType).toLowerCase()) {
          case 'electronics': goodsMultiplier = 1.2; break;
          case 'food': goodsMultiplier = 1.1; break;
          case 'chemical': goodsMultiplier = 1.35; break;
          case 'heavy machinery': goodsMultiplier = 1.5; break;
        }
        const subtotal = baseRate + mileageSurcharge + weightSurcharge;
        const totalRate = Number((subtotal * goodsMultiplier).toFixed(2));
        setRateResult({ miles, baseRate, mileageSurcharge, weightSurcharge, goodsMultiplier, totalRate });
      } else {
        const response = await fetch(`${apiBaseUrl}/insights/rates`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rateForm)
        });
        if (!response.ok) throw new Error('Failed to compute rate');
        const data = await response.json();
        setRateResult(data);
      }
    } catch (err) {
      setRateError(err.message || 'Failed to calculate rate');
    } finally {
      setRateLoading(false);
    }
  };

  const handleFetchDelay = async (tripId) => {
    setSelectedTripId(tripId);
    if (!tripId) {
      setDelayResult(null);
      return;
    }
    setDelayLoading(true);
    try {
      if (isDemoMode) {
        const charCodeSum = String(tripId).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        const delayHours = (charCodeSum % 3) + 1;
        const reasons = [
          'Congestion and slow-moving traffic on metropolitan expressways.',
          'Heavy thunderstorms and reduced highway visibility.',
          'Consignment safety inspection and weight-bridge verification delays.',
          'Highway toll plaza queue build-ups and lane closures.'
        ];
        const reason = reasons[charCodeSum % reasons.length];
        setDelayResult({ delayHours, reason });
      } else {
        const response = await fetch(`${apiBaseUrl}/insights/delays/${tripId}`);
        if (!response.ok) throw new Error('Failed to fetch delay explanation');
        const data = await response.json();
        setDelayResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDelayLoading(false);
    }
  };

  const handleFetchDrafts = async (tripId) => {
    setDraftTripId(tripId);
    if (!tripId) {
      setDraftResult(null);
      return;
    }
    setDraftLoading(true);
    try {
      if (isDemoMode) {
        const trip = trips.find(t => String(t.id) === String(tripId));
        const vehicle = trip ? vehicles.find(v => String(v.id) === String(trip.vehicleId)) : null;
        const truckNo = vehicle ? vehicle.truckNumber : 'N/A';
        const goods = trip ? trip.goodsType || 'Goods' : 'Goods';
        const whatsapp = `🚚 *HK Shipping Update* \nYour shipment *#${String(tripId).slice(-6)}* (${goods}) from *${trip ? trip.origin : ''}* to *${trip ? trip.destination : ''}* is currently *${trip ? trip.status : ''}*. Vehicle: ${truckNo}. Current ETA: ${trip && trip.eta ? new Date(trip.eta).toLocaleDateString() : 'N/A'}. Thank you for choosing HK Shipping!`;
        const email = `Subject: Shipment Status Update - HK Shipping\n\nDear Customer,\n\nWe would like to inform you that your shipment of ${goods} (Trip ID: #${String(tripId).slice(-6)}) is currently ${trip ? trip.status : ''} on its route from ${trip ? trip.origin : ''} to ${trip ? trip.destination : ''}.\n\nAssigned Vehicle: ${truckNo}\nEstimated Delivery: ${trip && trip.eta ? new Date(trip.eta).toLocaleString() : 'Pending'}\n\nThank you for your business.\n\nBest regards,\nHK Shipping Operations`;
        const sms = `HK Shipping Update: Trip #${String(tripId).slice(-6)} (${goods}) is ${trip ? trip.status : ''}. ETA: ${trip && trip.eta ? new Date(trip.eta).toLocaleDateString() : 'N/A'}. Details: contact support.`;
        setDraftResult({ whatsapp, email, sms });
      } else {
        const response = await fetch(`${apiBaseUrl}/insights/drafts/${tripId}`);
        if (!response.ok) throw new Error('Failed to fetch drafts');
        const data = await response.json();
        setDraftResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDraftLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeTrips = trips.filter(t => t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit');

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            Fleet Intelligence & Operations Assistant
          </h3>
          <p className="text-xs text-slate-500">Automated freight quoting, delay explainer, customer communications, and compliance audits</p>
        </div>
        {activeTab === 'summary' && (
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-all cursor-pointer disabled:opacity-50"
          >
            <svg className={`w-3.5 h-3.5 text-slate-400 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8.89M9 11l3 3L22 4"></path>
            </svg>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 pb-px gap-6 text-xs font-bold">
        <button
          onClick={() => setActiveTab('summary')}
          className={`pb-3 border-b-2 cursor-pointer transition-all duration-200 ${
            activeTab === 'summary' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Compliance Audits
        </button>
        <button
          onClick={() => setActiveTab('rates')}
          className={`pb-3 border-b-2 cursor-pointer transition-all duration-200 ${
            activeTab === 'rates' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Freight Rate Assistant
        </button>
        <button
          onClick={() => setActiveTab('delays')}
          className={`pb-3 border-b-2 cursor-pointer transition-all duration-200 ${
            activeTab === 'delays' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Delay Explainer
        </button>
        <button
          onClick={() => setActiveTab('drafts')}
          className={`pb-3 border-b-2 cursor-pointer transition-all duration-200 ${
            activeTab === 'drafts' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Customer Communicator
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'summary' && (
        loading ? (
          <div className="py-6 text-center text-xs text-slate-400 font-medium flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Updating fleet compliance status...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 text-xs font-medium text-slate-600/95 leading-relaxed relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-slate-200/30 rounded-full translate-x-6 -translate-y-6"></div>
              <p className="font-bold text-slate-800 text-[13px] mb-1.5 uppercase tracking-wider text-indigo-600">Fleet Executive Summary</p>
              <p>{insights.summary || 'Summary details loading...'}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Alerts */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  Urgent Warnings ({insights.alerts.length})
                </h4>
                <div className="space-y-2.5">
                  {insights.alerts.length === 0 ? (
                    <div className="p-4 text-center rounded-xl bg-emerald-50/50 border border-emerald-100 text-emerald-600 text-xs font-medium">
                      All operations are fully compliant. No alerts detected.
                    </div>
                  ) : (
                    insights.alerts.map((alert, index) => (
                      <div key={index} className="bg-rose-50/40 border border-rose-100/60 text-rose-700 rounded-xl p-3.5 text-xs font-semibold flex items-center gap-3 animate-fade-in">
                        <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 font-bold shadow-sm shadow-rose-500/20">
                          !
                        </div>
                        <span className="leading-normal">{alert}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Suggestions */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Optimization Actions ({insights.suggestions.length})
                </h4>
                <div className="space-y-2.5">
                  {insights.suggestions.length === 0 ? (
                    <div className="p-4 text-center rounded-xl bg-slate-50 border border-slate-100 text-slate-400 text-xs font-medium">
                      No strategic actions suggested at this time.
                    </div>
                  ) : (
                    insights.suggestions.map((sug, index) => (
                      <div key={index} className="bg-emerald-50/40 border border-emerald-100/60 text-emerald-700 rounded-xl p-3.5 text-xs font-semibold flex items-center gap-3 animate-fade-in">
                        <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 font-bold shadow-sm shadow-emerald-500/20 text-[10px]">
                          ✓
                        </div>
                        <span className="leading-normal">{sug}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Rate Assistant */}
      {activeTab === 'rates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <form onSubmit={handleCalculateRate} className="space-y-4 max-w-sm">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Calculate Route Quote</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Origin *</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, MH"
                  value={rateForm.origin}
                  onChange={(e) => setRateForm({ ...rateForm, origin: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Destination *</label>
                <input
                  type="text"
                  placeholder="e.g. Pune, MH"
                  value={rateForm.destination}
                  onChange={(e) => setRateForm({ ...rateForm, destination: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Cargo Weight (Tons)</label>
                <input
                  type="number"
                  placeholder="e.g. 12"
                  value={rateForm.weight}
                  onChange={(e) => setRateForm({ ...rateForm, weight: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Goods Type</label>
                <select
                  value={rateForm.goodsType}
                  onChange={(e) => setRateForm({ ...rateForm, goodsType: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium"
                >
                  <option value="General">General Cargo</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Food">Food / Perishables</option>
                  <option value="Chemical">Hazardous Chemical</option>
                  <option value="Heavy Machinery">Heavy Machinery</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={rateLoading}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              {rateLoading ? 'Calculating...' : 'Generate Quote'}
            </button>
            {rateError && <p className="text-xs font-bold text-rose-600">{rateError}</p>}
          </form>

          {/* Rate Result */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Freight Cost Estimation</h4>
            {rateResult ? (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 border-b border-slate-200 pb-2">
                  <span className="text-slate-400 font-medium">Estimated Distance</span>
                  <span className="text-slate-800 font-bold text-right">{rateResult.miles} km</span>
                </div>
                <div className="grid grid-cols-2 border-b border-slate-200 pb-2">
                  <span className="text-slate-400 font-medium">Base Admin Charge</span>
                  <span className="text-slate-800 font-bold text-right">₹{rateResult.baseRate.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-slate-200 pb-2">
                  <span className="text-slate-400 font-medium">Fuel & Surcharge</span>
                  <span className="text-slate-800 font-bold text-right">₹{rateResult.mileageSurcharge.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-slate-200 pb-2">
                  <span className="text-slate-400 font-medium">Cargo Weight Surcharge</span>
                  <span className="text-slate-800 font-bold text-right">₹{rateResult.weightSurcharge.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 border-b border-slate-200 pb-2">
                  <span className="text-slate-400 font-medium">Goods Multiplier Index</span>
                  <span className="text-slate-800 font-bold text-right">x{rateResult.goodsMultiplier.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 pt-1 font-bold text-[14px]">
                  <span className="text-indigo-650">Suggested Tariff (Inc. GST)</span>
                  <span className="text-indigo-700 text-right">₹{rateResult.totalRate.toFixed(2)}</span>
                </div>
                <button
                  onClick={() => copyToClipboard(`Tariff Quote for Route: ${rateForm.origin} -> ${rateForm.destination}\nWeight: ${rateForm.weight || 0} Tons | Class: ${rateForm.goodsType}\nDistance: ${rateResult.miles} km\nTotal Calculated Tariff: ₹${rateResult.totalRate.toFixed(2)}`)}
                  className="w-full mt-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-150 rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
                >
                  {copied ? 'Copied Quote!' : 'Copy Quote Details'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-450 italic py-8 text-center">Fill in the route particulars and generate a suggested tariff quote.</p>
            )}
          </div>
        </div>
      )}

      {/* Delay Explainer */}
      {activeTab === 'delays' && (
        <div className="space-y-4 max-w-xl">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Explain ETA Delay</h4>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1.5">Select Active Dispatched Trip</label>
            {activeTrips.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No shipments are currently active or on trip.</p>
            ) : (
              <select
                value={selectedTripId}
                onChange={(e) => handleFetchDelay(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium cursor-pointer"
              >
                <option value="">-- Choose Route to Audit --</option>
                {activeTrips.map(trip => (
                  <option key={trip.id} value={trip.id}>
                    {trip.origin} ➔ {trip.destination} (Driver: {trip.driverAssignment || trip.driverName || 'Unassigned'})
                  </option>
                ))}
              </select>
            )}
          </div>

          {delayLoading ? (
            <p className="text-xs text-slate-400 animate-pulse">Analyzing highway traffic cameras and weather alerts...</p>
          ) : delayResult ? (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-xs">
              <p className="font-bold text-amber-900 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                Delay Detected: +{delayResult.delayHours} Hours
              </p>
              <p className="text-amber-800 font-medium leading-relaxed">{delayResult.reason}</p>
            </div>
          ) : (
            selectedTripId && <p className="text-xs text-slate-400 italic">No abnormal delays registered for this trip.</p>
          )}
        </div>
      )}

      {/* Customer Communicator */}
      {activeTab === 'drafts' && (
        <div className="space-y-4 max-w-xl">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Draft Customer Update</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5">Select Shipment</label>
              {trips.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No trips registered in database.</p>
              ) : (
                <select
                  value={draftTripId}
                  onChange={(e) => handleFetchDrafts(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium cursor-pointer"
                >
                  <option value="">-- Select Trip --</option>
                  {trips.map(trip => (
                    <option key={trip.id} value={trip.id}>
                      #{String(trip.id).slice(-6)}: {trip.origin} ➔ {trip.destination} ({trip.status})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5">Notification Channel</label>
              <select
                value={draftChannel}
                onChange={(e) => setDraftChannel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium cursor-pointer"
              >
                <option value="whatsapp">WhatsApp Message</option>
                <option value="email">Client Email Draft</option>
                <option value="sms">SMS Text Alert</option>
              </select>
            </div>
          </div>

          {draftLoading ? (
            <p className="text-xs text-slate-400 animate-pulse">Drafting notifications...</p>
          ) : draftResult ? (
            <div className="space-y-3">
              <div className="relative">
                <textarea
                  readOnly
                  rows="6"
                  value={draftResult[draftChannel]}
                  className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl text-xs font-mono focus:outline-none resize-none leading-relaxed text-slate-700"
                />
                <button
                  onClick={() => copyToClipboard(draftResult[draftChannel])}
                  className="absolute top-2 right-2 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded-lg text-[10px] font-bold text-slate-600 transition-all cursor-pointer"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="text-[10px] text-slate-400">Click Copy to copy the message to your clipboard, ready to dispatch via your communication channel.</p>
            </div>
          ) : (
            draftTripId && <p className="text-xs text-slate-400 italic">Could not generate message drafts.</p>
          )}
        </div>
      )}
    </div>
  );
}
