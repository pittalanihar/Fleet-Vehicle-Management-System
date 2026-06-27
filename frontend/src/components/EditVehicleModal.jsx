import React, { useState, useEffect } from 'react';

export default function EditVehicleModal({ isOpen, onClose, vehicle, onEdit }) {
  const [truckNumber, setTruckNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [type, setType] = useState('Semi');
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState('');
  const [permitExpiryDate, setPermitExpiryDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (vehicle && isOpen) {
      setTruckNumber(vehicle.truckNumber || '');
      setCapacity(vehicle.capacity || '');
      setType(vehicle.type || 'Semi');
      setInsuranceExpiryDate(vehicle.insuranceExpiryDate || '');
      setPermitExpiryDate(vehicle.permitExpiryDate || '');
      setError('');
    }
  }, [vehicle, isOpen]);

  if (!isOpen || !vehicle) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!truckNumber.trim()) {
      setError('Truck number is required.');
      return;
    }

    if (capacity !== '' && capacity !== null) {
      const numCapacity = Number(capacity);
      if (isNaN(numCapacity) || numCapacity <= 0) {
        setError('Capacity must be a positive number.');
        return;
      }
    }

    setLoading(true);
    try {
      await onEdit(vehicle.id, {
        truckNumber: truckNumber.trim(),
        capacity: capacity !== '' ? Number(capacity) : null,
        type,
        insuranceExpiryDate: insuranceExpiryDate || null,
        permitExpiryDate: permitExpiryDate || null
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update vehicle details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 transition-all scale-100">
          
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Edit Vehicle Details</h3>
              <p className="text-xs text-slate-400">Modify properties for {vehicle.truckNumber}</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
                {error}
              </div>
            )}

            <div className="space-y-4">
              {/* Truck Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Truck Number *</label>
                <input
                  type="text"
                  value={truckNumber}
                  onChange={(e) => setTruckNumber(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                  required
                />
              </div>

              {/* Vehicle Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Vehicle Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                >
                  <option value="Semi">Semi</option>
                  <option value="Flatbed">Flatbed</option>
                  <option value="Box Truck">Box Truck</option>
                  <option value="Tanker">Tanker</option>
                  <option value="Reefer">Reefer</option>
                </select>
              </div>

              {/* Capacity */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Capacity (Tons)</label>
                <input
                  type="number"
                  step="0.1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                  placeholder="e.g. 15.5"
                />
              </div>

              {/* Expiry Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Insurance Expiry</label>
                  <input
                    type="date"
                    value={insuranceExpiryDate}
                    onChange={(e) => setInsuranceExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 text-slate-500 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Permit Expiry</label>
                  <input
                    type="date"
                    value={permitExpiryDate}
                    onChange={(e) => setPermitExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 text-slate-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50 font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 font-semibold shadow-md shadow-indigo-600/10 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
