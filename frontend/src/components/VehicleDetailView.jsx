import React, { useState, useEffect } from 'react';

export default function VehicleDetailView({ vehicleId, vehicles = [], isDemoMode, apiBaseUrl, onBack }) {
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date();

  useEffect(() => {
    const fetchVehicleDetails = async () => {
      setLoading(true);
      setError('');
      try {
        if (isDemoMode) {
          // Find in local mock array
          const found = vehicles.find(v => v.id === vehicleId);
          if (found) {
            setVehicle(found);
          } else {
            setError(`Vehicle with ID ${vehicleId} not found in offline database.`);
          }
        } else {
          // Fetch from backend
          const response = await fetch(`${apiBaseUrl}/vehicles/${vehicleId}`);
          if (!response.ok) {
            if (response.status === 404) {
              throw new Error(`Vehicle with ID ${vehicleId} not found.`);
            }
            throw new Error('Failed to fetch vehicle details.');
          }
          const data = await response.json();
          setVehicle(data);
        }
      } catch (err) {
        console.error('Error fetching vehicle details:', err);
        setError(err.message || 'An error occurred while loading vehicle details.');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicleDetails();
  }, [vehicleId, isDemoMode, vehicles, apiBaseUrl]);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <svg className="animate-spin h-8 w-8 text-indigo-600 mb-2" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2050/svg">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-xs text-slate-400 font-medium">Retrieving vehicle details...</span>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-8 max-w-2xl mx-auto text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shadow-sm mx-auto">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">Error Loading Details</h3>
          <p className="text-xs text-slate-500 mt-1">{error || 'Vehicle could not be loaded.'}</p>
        </div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
        >
          Back to Fleet
        </button>
      </div>
    );
  }

  // Parse and calculate document status
  const checkExpiryStatus = (expiryDateString) => {
    if (!expiryDateString) {
      return { label: 'Missing', isValid: false, style: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10' };
    }
    const expiryDate = new Date(expiryDateString);
    if (expiryDate < today) {
      return { label: 'Expired', isValid: false, style: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10' };
    }
    return { label: 'Valid', isValid: true, style: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10' };
  };

  const insuranceStatus = checkExpiryStatus(vehicle.insuranceExpiryDate);
  const permitStatus = checkExpiryStatus(vehicle.permitExpiryDate);
  const isCompliant = insuranceStatus.isValid && permitStatus.isValid;

  const getAvailabilityBadge = (status) => {
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Available
          </span>
        );
      case 'on_trip':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            On Trip
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Maintenance
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            {status}
          </span>
        );
    }
  };

  const getMaintenanceBadge = (status) => {
    switch (status) {
      case 'good':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Good
          </span>
        );
      case 'needs_service':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            Needs Service
          </span>
        );
      case 'in_service':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            In Service (Repairing)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors shadow-sm cursor-pointer"
        >
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Back to Fleet
        </button>
      </div>

      {/* Main card panel */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Banner header of the vehicle detail card */}
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold text-lg shadow-sm">
              TRK
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{vehicle.truckNumber}</h2>
              <p className="text-xs text-slate-400">Vehicle Registry ID: <span className="font-mono text-[11px]">{vehicle.id}</span></p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {getAvailabilityBadge(vehicle.availabilityStatus)}
            {getMaintenanceBadge(vehicle.maintenanceStatus)}
          </div>
        </div>

        {/* Detailed Grid information */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left panel: Specifications */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Specifications & Logs
            </h3>
            
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Truck Type</p>
                <p className="font-bold text-slate-700 mt-1">{vehicle.type || 'Not Specified'}</p>
              </div>
              
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Load Capacity</p>
                <p className="font-bold text-slate-700 mt-1">
                  {vehicle.capacity ? `${vehicle.capacity} Tons` : 'Not Specified'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Date Registered</p>
                <p className="font-semibold text-slate-600 mt-1">
                  {vehicle.createdAt ? new Date(vehicle.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Last Updated</p>
                <p className="font-semibold text-slate-600 mt-1">
                  {vehicle.updatedAt ? new Date(vehicle.updatedAt).toLocaleString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Right panel: Expiry check & Compliance */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Operating Credentials
            </h3>

            <div className="space-y-4">
              {/* Insurance check */}
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-150">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Insurance Expiry Date</p>
                  <p className="text-sm font-bold text-slate-700">
                    {vehicle.insuranceExpiryDate || 'No Date Registered'}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${insuranceStatus.style}`}>
                  {insuranceStatus.label}
                </span>
              </div>

              {/* Permit check */}
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-150">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Permit Expiry Date</p>
                  <p className="text-sm font-bold text-slate-700">
                    {vehicle.permitExpiryDate || 'No Date Registered'}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${permitStatus.style}`}>
                  {permitStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* Full-width: Compliance summary panel */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Compliance Summary
            </h3>
            
            {isCompliant ? (
              <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-emerald-900 text-sm">Status: Fully Compliant</p>
                  <p className="text-xs text-emerald-700/90 leading-relaxed font-medium">
                    All document credentials (insurance policies and transport permits) for this vehicle are valid and currently active. This asset is fully cleared for all regional logistics and route dispatches.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-rose-50 border border-rose-250 text-rose-800 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-sm">
                  !
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-rose-900 text-sm">Status: Action Required</p>
                  <p className="text-xs text-rose-700/90 leading-relaxed font-medium">
                    One or more required documents are missing or have expired relative to the operations date ({today.toISOString().split('T')[0]}). The truck cannot be scheduled on active trips until valid documentation is registered.
                  </p>
                  <ul className="list-disc list-inside mt-2 text-xs font-bold text-rose-900 space-y-1">
                    {!insuranceStatus.isValid && (
                      <li>Insurance Document: {vehicle.insuranceExpiryDate ? `Expired on ${vehicle.insuranceExpiryDate}` : 'Missing / Not Provided'}</li>
                    )}
                    {!permitStatus.isValid && (
                      <li>Road Permit Document: {vehicle.permitExpiryDate ? `Expired on ${vehicle.permitExpiryDate}` : 'Missing / Not Provided'}</li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}
