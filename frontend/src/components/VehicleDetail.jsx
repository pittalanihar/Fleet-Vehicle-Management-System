import React from 'react';

export default function VehicleDetail({ vehicle, onBack, onUpdateClick }) {
  const today = new Date();

  const checkExpiryStatus = (expiryDateString) => {
    if (!expiryDateString) {
      return { isExpired: true, text: 'Missing Document' };
    }
    const expiryDate = new Date(expiryDateString);
    const isExpired = expiryDate < today;
    return { isExpired, text: expiryDateString };
  };

  const insuranceInfo = checkExpiryStatus(vehicle.insuranceExpiryDate);
  const permitInfo = checkExpiryStatus(vehicle.permitExpiryDate);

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
            In Service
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
      {/* Back button */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 shadow-sm transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          ← Back to Dashboard
        </button>
      </div>

      {/* Detail Card Container */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden max-w-3xl">
        
        {/* Large Heading Header */}
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] text-indigo-650 font-bold uppercase tracking-wider">Transport Asset Specifications</span>
            <h2 className="text-2xl font-bold text-slate-800 mt-1">{vehicle.truckNumber}</h2>
            <p className="text-xs text-slate-450 mt-0.5">Asset Registry ID: <span className="font-mono text-[11px]">{vehicle.id}</span></p>
          </div>
          <div className="flex flex-wrap gap-2">
            {getAvailabilityBadge(vehicle.availabilityStatus)}
            {getMaintenanceBadge(vehicle.maintenanceStatus)}
          </div>
        </div>

        {/* Specifications & Expiry Sections */}
        <div className="p-8 space-y-8">
          
          {/* Specifications Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          </div>

          {/* Document Compliance Section */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Document Compliance</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
              {/* Insurance */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-xl">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Insurance Expiry Date</p>
                  <p className="font-semibold text-slate-700 mt-1">{insuranceInfo.text}</p>
                </div>
                {insuranceInfo.isExpired ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 uppercase tracking-wider">
                    Expired
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
                    Valid
                  </span>
                )}
              </div>

              {/* Permit */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200/60 rounded-xl">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Permit Expiry Date</p>
                  <p className="font-semibold text-slate-700 mt-1">{permitInfo.text}</p>
                </div>
                {permitInfo.isExpired ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 uppercase tracking-wider">
                    Expired
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
                    Valid
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Record Info Section */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Record Info</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Created At</p>
                <p className="font-semibold text-slate-600 mt-1">
                  {vehicle.createdAt ? new Date(vehicle.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last Updated</p>
                <p className="font-semibold text-slate-600 mt-1">
                  {vehicle.updatedAt ? new Date(vehicle.updatedAt).toLocaleString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Update Status Button at the bottom */}
          <div className="border-t border-slate-100 pt-6 flex justify-end">
            <button
              onClick={() => onUpdateClick(vehicle)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all cursor-pointer"
            >
              Update Status
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
