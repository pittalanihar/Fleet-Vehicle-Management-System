import React, { useState } from 'react';

export default function VehicleEntryForm({ onVehicleAdded, isDemoMode, apiBaseUrl }) {
  const [formData, setFormData] = useState({
    truckNumber: '',
    capacity: '',
    type: 'Semi',
    insuranceExpiryDate: '',
    permitExpiryDate: '',
    availabilityStatus: 'available',
    maintenanceStatus: 'good'
  });

  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.truckNumber.trim()) {
      newErrors.truckNumber = 'Truck number is required';
    }
    if (!formData.capacity.trim()) {
      newErrors.capacity = 'Capacity load is required';
    } else if (isNaN(formData.capacity) || Number(formData.capacity) <= 0) {
      newErrors.capacity = 'Capacity must be a positive number';
    }
    if (!formData.type) {
      newErrors.type = 'Truck type is required';
    }
    if (!formData.insuranceExpiryDate) {
      newErrors.insuranceExpiryDate = 'Insurance expiry date is required';
    }
    if (!formData.permitExpiryDate) {
      newErrors.permitExpiryDate = 'Permit expiry date is required';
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
      if (isDemoMode) {
        // Mock Add logic for local demo mode
        const mockNewVehicle = {
          id: `mock-${Date.now()}`,
          truckNumber: formData.truckNumber.trim(),
          capacity: Number(formData.capacity),
          type: formData.type,
          insuranceExpiryDate: formData.insuranceExpiryDate,
          permitExpiryDate: formData.permitExpiryDate,
          availabilityStatus: formData.availabilityStatus,
          maintenanceStatus: formData.maintenanceStatus,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        // Let parent handle it to keep state in sync
        await onVehicleAdded(mockNewVehicle);
      } else {
        // Live server API call
        const response = await fetch(`${apiBaseUrl}/vehicles`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            truckNumber: formData.truckNumber.trim(),
            capacity: Number(formData.capacity),
            type: formData.type,
            insuranceExpiryDate: formData.insuranceExpiryDate,
            permitExpiryDate: formData.permitExpiryDate,
            availabilityStatus: formData.availabilityStatus,
            maintenanceStatus: formData.maintenanceStatus
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to save vehicle to database');
        }

        const savedVehicle = await response.json();
        await onVehicleAdded(savedVehicle);
      }

      // Show success state
      setIsSuccess(true);
      
      // Reset form
      setFormData({
        truckNumber: '',
        capacity: '',
        type: 'Semi',
        insuranceExpiryDate: '',
        permitExpiryDate: '',
        availabilityStatus: 'available',
        maintenanceStatus: 'good'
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
        <h3 className="text-base font-bold text-slate-800">Register Transport Vehicle</h3>
        <p className="text-xs text-slate-500">Provide required logistics details to add a new truck to active service</p>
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
              <p className="font-bold text-sm">Vehicle Registered Successfully</p>
              <p className="font-medium text-emerald-600/95 mt-0.5">The truck details have been safely written to the backend database.</p>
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
              <p className="font-bold text-sm">Database Save Failed</p>
              <p className="font-medium text-rose-600/90 mt-0.5">{apiError}</p>
            </div>
          </div>
        )}

        <div className="space-y-4.5">
          {/* Truck Number Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Truck Number *</label>
            <input
              type="text"
              placeholder="e.g. TRK-4022-A"
              value={formData.truckNumber}
              onChange={(e) => setFormData({ ...formData, truckNumber: e.target.value })}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                errors.truckNumber ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
              }`}
            />
            {errors.truckNumber && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                {errors.truckNumber}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Capacity Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Load Capacity (Tons) *</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 18.5"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                  errors.capacity ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
                }`}
              />
              {errors.capacity && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1">
                  {errors.capacity}
                </p>
              )}
            </div>

            {/* Truck Type Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Truck Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700"
              >
                <option value="Semi">Semi Truck</option>
                <option value="Flatbed">Flatbed</option>
                <option value="Box Truck">Box Truck</option>
                <option value="Tanker">Tanker</option>
                <option value="Reefer">Reefer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Insurance Expiry Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Insurance Expiry Date *</label>
              <input
                type="date"
                value={formData.insuranceExpiryDate}
                onChange={(e) => setFormData({ ...formData, insuranceExpiryDate: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 ${
                  errors.insuranceExpiryDate ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
                }`}
              />
              {errors.insuranceExpiryDate && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1">
                  {errors.insuranceExpiryDate}
                </p>
              )}
            </div>

            {/* Permit Expiry Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Permit Expiry Date *</label>
              <input
                type="date"
                value={formData.permitExpiryDate}
                onChange={(e) => setFormData({ ...formData, permitExpiryDate: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 ${
                  errors.permitExpiryDate ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
                }`}
              />
              {errors.permitExpiryDate && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1">
                  {errors.permitExpiryDate}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Availability Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Initial Availability</label>
              <select
                value={formData.availabilityStatus}
                onChange={(e) => setFormData({ ...formData, availabilityStatus: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 cursor-pointer"
              >
                <option value="available">Available</option>
                <option value="on_trip">On Trip</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            {/* Maintenance Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Maintenance Status</label>
              <select
                value={formData.maintenanceStatus}
                onChange={(e) => setFormData({ ...formData, maintenanceStatus: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 cursor-pointer"
              >
                <option value="good">Good (Ready)</option>
                <option value="needs_service">Needs Service</option>
                <option value="in_service">In Service</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving Record...
              </>
            ) : (
              'Save Vehicle Details'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
