import React, { useState } from 'react';

export default function TripAssignmentForm({ apiBaseUrl, vehicles = [], onTripCreated, isDemoMode }) {
  const [formData, setFormData] = useState({
    vehicleId: '',
    driverName: '',
    origin: '',
    destination: '',
    eta: '',
    goodsType: '',
    weightTons: ''
  });

  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Filter for available vehicles
  const availableVehicles = vehicles.filter(v => v.availabilityStatus === 'available');

  const validateForm = () => {
    const newErrors = {};
    if (!formData.vehicleId) {
      newErrors.vehicleId = 'Vehicle assignment is required';
    }
    if (!formData.origin.trim()) {
      newErrors.origin = 'Origin location is required';
    }
    if (!formData.destination.trim()) {
      newErrors.destination = 'Destination location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSuccess(false);
    setApiError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        vehicleId: formData.vehicleId,
        driverName: formData.driverName.trim() || undefined,
        origin: formData.origin.trim(),
        destination: formData.destination.trim(),
        eta: formData.eta || undefined,
        goodsType: formData.goodsType.trim() || undefined,
        weightTons: formData.weightTons ? Number(formData.weightTons) : undefined
      };

      if (isDemoMode) {
        // Mock Add logic for local demo mode
        const mockNewTrip = {
          id: `mock-trip-${Date.now()}`,
          vehicleId: payload.vehicleId,
          driverName: payload.driverName || null,
          driverAssignment: payload.driverName || null,
          origin: payload.origin,
          destination: payload.destination,
          eta: payload.eta || null,
          goodsType: payload.goodsType || null,
          weightTons: payload.weightTons || null,
          status: 'active',
          completedAt: null,
          createdAt: new Date().toISOString()
        };
        
        await onTripCreated(mockNewTrip);
      } else {
        // Live server API call
        const response = await fetch(`${apiBaseUrl}/trips`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to assign trip record');
        }

        const savedTrip = await response.json();
        await onTripCreated(savedTrip);
      }

      // Show success state
      setIsSuccess(true);
      
      // Reset form
      setFormData({
        vehicleId: '',
        driverName: '',
        origin: '',
        destination: '',
        eta: '',
        goodsType: '',
        weightTons: ''
      });
      setErrors({});

      // Auto-hide success alert after 5 seconds
      setTimeout(() => {
        setIsSuccess(false);
      }, 5000);

    } catch (err) {
      setApiError(err.message || 'An error occurred while connecting to the database server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm max-w-xl">
      <div className="border-b border-slate-100 pb-4 mb-6">
        <h3 className="text-base font-bold text-slate-800">Assign Delivery Route</h3>
        <p className="text-xs text-slate-500">Provide driver details, route specifications, goods description, and cargo weight to assign a vehicle.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Success Alert */}
        {isSuccess && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl p-4 text-xs font-semibold flex items-center gap-3 animate-fade-in">
            <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <div>
              <p className="font-bold text-sm">Trip Assigned Successfully</p>
              <p className="font-medium text-emerald-600/95 mt-0.5">The trip record has been registered and the transport truck status is set to 'on_trip'.</p>
            </div>
          </div>
        )}

        {/* API Connection Error Alert */}
        {apiError && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 rounded-xl p-4 text-xs font-semibold flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
              !
            </div>
            <div>
              <p className="font-bold text-sm">Trip Assignment Failed</p>
              <p className="font-medium text-rose-600/90 mt-0.5">{apiError}</p>
            </div>
          </div>
        )}

        <div className="space-y-4.5">
          {/* Vehicle Selector Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Select Transport Truck *</label>
            {availableVehicles.length === 0 ? (
              <div className="w-full px-3.5 py-2.5 border border-amber-200 bg-amber-50/20 text-amber-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
                No vehicles are currently 'available' to take a trip.
              </div>
            ) : (
              <select
                value={formData.vehicleId}
                onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 ${
                  errors.vehicleId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                <option value="">-- Select Available Truck --</option>
                {availableVehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.truckNumber} ({v.type || 'Unknown Type'})
                  </option>
                ))}
              </select>
            )}
            {errors.vehicleId && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1">
                {errors.vehicleId}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Origin Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Origin Location *</label>
              <input
                type="text"
                placeholder="e.g. Chicago, IL"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                  errors.origin ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
                }`}
              />
              {errors.origin && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1">
                  {errors.origin}
                </p>
              )}
            </div>

            {/* Destination Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Destination Location *</label>
              <input
                type="text"
                placeholder="e.g. Detroit, MI"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                  errors.destination ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
                }`}
              />
              {errors.destination && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1">
                  {errors.destination}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Driver Name Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Driver Name</label>
              <input
                type="text"
                placeholder="e.g. John Smith"
                value={formData.driverName}
                onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
              />
            </div>

            {/* ETA Date Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">ETA Date</label>
              <input
                type="date"
                value={formData.eta}
                onChange={(e) => setFormData({ ...formData, eta: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Goods Type Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Goods Type</label>
              <input
                type="text"
                placeholder="e.g. Electronics, Perishables"
                value={formData.goodsType}
                onChange={(e) => setFormData({ ...formData, goodsType: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
              />
            </div>

            {/* Weight (tons) Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cargo Weight (Tons)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 15.5"
                value={formData.weightTons}
                onChange={(e) => setFormData({ ...formData, weightTons: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading || availableVehicles.length === 0}
            className="w-full md:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Assigning...
              </>
            ) : (
              'Assign Trip'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
