import React, { useState } from 'react';

export default function DriverForm({ onDriverAdded, isDemoMode, apiBaseUrl }) {
  const [formData, setFormData] = useState({
    name: '',
    licenseNumber: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Driver name is required';
    }
    if (!formData.licenseNumber.trim()) {
      newErrors.licenseNumber = 'License number is required';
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
        const mockNewDriver = {
          id: `mock-driver-${Date.now()}`,
          name: formData.name.trim(),
          licenseNumber: formData.licenseNumber.trim(),
          phone: formData.phone.trim() || null,
          status: 'available',
          assignedVehicleId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        await onDriverAdded(mockNewDriver);
      } else {
        // Live server API call
        const response = await fetch(`${apiBaseUrl}/drivers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            licenseNumber: formData.licenseNumber.trim(),
            phone: formData.phone.trim() || undefined
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to save driver to database');
        }

        const savedDriver = await response.json();
        await onDriverAdded(savedDriver);
      }

      // Show success state
      setIsSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        licenseNumber: '',
        phone: ''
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
        <h3 className="text-base font-bold text-slate-800">Register Fleet Driver</h3>
        <p className="text-xs text-slate-500">Provide required personal and licensing details to register a new driver</p>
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
              <p className="font-bold text-sm">Driver Registered Successfully</p>
              <p className="font-medium text-emerald-600/95 mt-0.5">The driver details have been safely written to the backend database.</p>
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
          {/* Driver Name Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Driver Name *</label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                errors.name ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
              }`}
            />
            {errors.name && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                {errors.name}
              </p>
            )}
          </div>

          {/* License Number Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">License Number *</label>
            <input
              type="text"
              placeholder="e.g. DL-9908123"
              value={formData.licenseNumber}
              onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium ${
                errors.licenseNumber ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 bg-white'
              }`}
            />
            {errors.licenseNumber && (
              <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                {errors.licenseNumber}
              </p>
            )}
          </div>

          {/* Phone Number Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Phone Number (Optional)</label>
            <input
              type="text"
              placeholder="e.g. +1-555-0199"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700"
            />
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
              'Save Driver Details'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
