import React, { useState, useEffect } from 'react';

export default function VehicleDetailPage({ vehicleId, apiBaseUrl, onBack, onDeleted }) {
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    truckNumber: '',
    type: '',
    capacity: '',
    insuranceExpiryDate: '',
    permitExpiryDate: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchVehicleDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${apiBaseUrl}/vehicles/${vehicleId}`);
      if (!response.ok) {
        throw new Error('Vehicle details not found.');
      }
      const data = await response.json();
      setVehicle(data);
      setEditForm({
        truckNumber: data.truckNumber || '',
        type: data.type || '',
        capacity: data.capacity || '',
        insuranceExpiryDate: data.insuranceExpiryDate || '',
        permitExpiryDate: data.permitExpiryDate || ''
      });
    } catch (err) {
      setError(err.message || 'Error fetching vehicle details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vehicleId) {
      fetchVehicleDetails();
    }
  }, [vehicleId]);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80">
        <div className="flex flex-col items-center gap-2">
          <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs text-slate-400 font-medium">Loading vehicle details...</span>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="p-6 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 space-y-4">
        <p className="text-sm font-semibold text-rose-600">{error || 'Vehicle not found.'}</p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
        >
          Back to Inventory
        </button>
      </div>
    );
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!editForm.truckNumber.trim()) {
      setError('Truck number is required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/vehicles/${vehicleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editForm,
          capacity: editForm.capacity ? Number(editForm.capacity) : null
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to update vehicle details.');
      }

      setIsEditing(false);
      await fetchVehicleDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = async () => {
    const confirmation = window.confirm(
      `Are you sure you want to permanently delete vehicle ${vehicle.truckNumber}? This will release any assigned drivers and cascade-delete all associated trip history.`
    );
    if (!confirmation) return;

    try {
      const response = await fetch(`${apiBaseUrl}/vehicles/${vehicleId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to delete vehicle.');
      }

      alert('Vehicle deleted successfully.');
      if (onDeleted) await onDeleted();
      onBack();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadge = (status, type) => {
    const styles = {
      available: 'bg-emerald-50 text-emerald-700 ring-emerald-650/10',
      on_trip: 'bg-indigo-50 text-indigo-700 ring-indigo-650/10',
      maintenance: 'bg-amber-50 text-amber-700 ring-amber-650/10',
      good: 'bg-emerald-50 text-emerald-700 ring-emerald-650/10',
      needs_service: 'bg-rose-50 text-rose-700 ring-rose-650/10',
      in_service: 'bg-amber-50 text-amber-700 ring-amber-650/10',
      under_repair: 'bg-purple-50 text-purple-700 ring-purple-650/10'
    };

    const labels = {
      available: 'Available',
      on_trip: 'On Trip',
      maintenance: 'Maintenance',
      good: 'Good Condition',
      needs_service: 'Needs Service',
      in_service: 'In Service',
      under_repair: 'Under Repair'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Navigation & Header Actions */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-650 shadow-sm transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          ← Back to Inventory
        </button>
        <div className="space-x-3">
          {!isEditing && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-xl transition-all duration-200 border border-indigo-100/50 hover:border-transparent cursor-pointer"
              >
                Edit Master Data
              </button>
              <button
                onClick={handleDeleteClick}
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 rounded-xl transition-all duration-200 border border-rose-100 hover:border-transparent cursor-pointer"
              >
                Delete Vehicle
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-xl p-4 text-xs font-semibold flex items-center gap-2 max-w-3xl">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
          {error}
        </div>
      )}

      {/* Main detail block */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden max-w-3xl">
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] text-indigo-650 font-bold uppercase tracking-wider">Vehicle Profile</span>
            <h2 className="text-2xl font-bold text-slate-800 mt-1">{vehicle.truckNumber}</h2>
            <p className="text-xs text-slate-450 mt-0.5">Primary Key ID: <span className="font-mono font-semibold">{vehicle.id}</span></p>
          </div>
          <div className="flex flex-wrap gap-2">
            {getStatusBadge(vehicle.availabilityStatus)}
            {getStatusBadge(vehicle.maintenanceStatus)}
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdateSubmit} className="p-8 space-y-5">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Edit Specifications</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Truck Number *</label>
                <input
                  type="text"
                  value={editForm.truckNumber}
                  onChange={(e) => setEditForm({ ...editForm, truckNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Vehicle Type</label>
                <input
                  type="text"
                  placeholder="e.g. Semi, Flatbed"
                  value={editForm.type}
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Load Capacity (Tons)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 15.5"
                  value={editForm.capacity}
                  onChange={(e) => setEditForm({ ...editForm, capacity: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Insurance Expiry Date</label>
                <input
                  type="date"
                  value={editForm.insuranceExpiryDate}
                  onChange={(e) => setEditForm({ ...editForm, insuranceExpiryDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 text-slate-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Permit Expiry Date</label>
                <input
                  type="date"
                  value={editForm.permitExpiryDate}
                  onChange={(e) => setEditForm({ ...editForm, permitExpiryDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 text-slate-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError('');
                }}
                className="px-4 py-2 border border-slate-200 text-slate-650 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-indigo-650 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors disabled:opacity-75 flex items-center gap-2 cursor-pointer"
              >
                {submitting ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-8 space-y-8">
            {/* Spec Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vehicle Type</p>
                <p className="font-bold text-slate-700 text-sm mt-1">{vehicle.type || 'Not Specified'}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Load Capacity</p>
                <p className="font-bold text-slate-700 text-sm mt-1">
                  {vehicle.capacity ? `${vehicle.capacity} Tons` : 'Not Specified'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Record Registered</p>
                <p className="font-semibold text-slate-600 text-xs mt-1">
                  {vehicle.createdAt ? new Date(vehicle.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>

            {/* Expiries */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Compliance Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-xl">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Insurance Expiry</p>
                    <p className="font-semibold text-slate-700 mt-1">{vehicle.insuranceExpiryDate || 'Not set'}</p>
                  </div>
                  {vehicle.insuranceExpiryDate ? (
                    new Date(vehicle.insuranceExpiryDate) < new Date() ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-100 uppercase tracking-wider">Expired</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">Valid</span>
                    )
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-slate-150 text-slate-500 uppercase tracking-wider">Missing</span>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-xl">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Permit Expiry</p>
                    <p className="font-semibold text-slate-700 mt-1">{vehicle.permitExpiryDate || 'Not set'}</p>
                  </div>
                  {vehicle.permitExpiryDate ? (
                    new Date(vehicle.permitExpiryDate) < new Date() ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-100 uppercase tracking-wider">Expired</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">Valid</span>
                    )
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-slate-150 text-slate-500 uppercase tracking-wider">Missing</span>
                  )}
                </div>
              </div>
            </div>

            {/* Trip History Section */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Assigned Trip History ({vehicle.trips ? vehicle.trips.length : 0})</h3>
              
              {!vehicle.trips || vehicle.trips.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No historical routes or assigned trips found for this vehicle.</p>
              ) : (
                <div className="overflow-hidden border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 py-2.5 font-semibold text-slate-500">Route</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-500">Driver</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-500">ETA</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-500 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {vehicle.trips.map(trip => (
                        <tr key={trip.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-semibold text-slate-700">
                            {trip.origin} → {trip.destination}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{trip.driverName || 'N/A'}</td>
                          <td className="px-4 py-3 text-slate-500">
                            {trip.eta ? new Date(trip.eta).toLocaleString() : 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700">
                              {trip.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
