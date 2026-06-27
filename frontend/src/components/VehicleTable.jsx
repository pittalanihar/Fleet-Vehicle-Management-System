import React from 'react';
import { getComplianceAlerts } from '../utils/compliance';

export default function VehicleTable({ vehicles, onUpdateStatusClick, onViewDetails, onAssignTripClick, onEditClick, onDeleteClick, trips = [] }) {
  
  const getMaintenanceBadge = (status) => {
    switch (status) {
      case 'good':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Good
          </span>
        );
      case 'needs_service':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Needs Service
          </span>
        );
      case 'in_service':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            In Service
          </span>
        );
      case 'under_repair':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Under Repair
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            {status}
          </span>
        );
    }
  };

  const getAvailabilityBadge = (status) => {
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Available
          </span>
        );
      case 'on_trip':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            On Trip
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Maintenance
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            {status}
          </span>
        );
    }
  };

  return (
    <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle Number</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Capacity</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Availability Status</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Maintenance</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Trip</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Document Alerts</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {vehicles.length === 0 ? (
            <tr>
              <td colSpan="8" className="px-6 py-16 text-center">
                <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100/50 flex items-center justify-center text-indigo-500 shadow-sm">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10M13 16h7l3-3V9a1 1 0 00-1-1h-9M13 16V9"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">No Vehicles Registered</h4>
                    <p className="text-xs text-slate-400 mt-1">Get started by registering your first transport asset to the fleet database.</p>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            vehicles.map((vehicle) => {
              const alerts = getComplianceAlerts(vehicle);
              return (
                <tr key={vehicle.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-200">
                        TRK
                      </div>
                      <div>
                        <p
                          onClick={() => onViewDetails && onViewDetails(vehicle.id)}
                          className="text-sm font-bold text-slate-800 cursor-pointer hover:text-indigo-600 hover:underline"
                        >
                          {vehicle.truckNumber}
                        </p>
                        <p className="text-[10px] text-slate-400">ID: {vehicle.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600">
                    {vehicle.type || 'N/A'}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-800 font-medium">
                    {vehicle.capacity ? `${vehicle.capacity} Tons` : 'N/A'}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    {getAvailabilityBadge(vehicle.availabilityStatus)}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    {getMaintenanceBadge(vehicle.maintenanceStatus)}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {(() => {
                      const activeTrips = trips.filter(
                        (trip) =>
                          Number(trip.vehicleId) === Number(vehicle.id) &&
                          trip.status !== 'completed' &&
                          trip.status !== 'cancelled'
                      );
                      if (activeTrips.length === 0) return '—';
                      const activeTrip = activeTrips[activeTrips.length - 1];
                      return `${activeTrip.origin} → ${activeTrip.destination}`;
                    })()}
                  </td>
                  <td className="px-6 py-4.5">
                    <div className="flex flex-wrap gap-1.5">
                      {alerts.length === 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
                          </svg>
                          Compliant
                        </span>
                      ) : (
                        alerts.map((alert, i) => (
                          <span
                            key={i}
                            title={alert.desc}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-600 border border-rose-100 animate-pulse"
                          >
                            <svg className="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                            </svg>
                            {alert.label}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-right space-x-2">
                    {vehicle.availabilityStatus === 'available' && (
                      <button
                        onClick={() => onAssignTripClick && onAssignTripClick(vehicle)}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-emerald-600 hover:text-white bg-emerald-50 hover:bg-emerald-600 rounded-lg transition-all duration-200 border border-emerald-100/50 hover:border-transparent cursor-pointer"
                      >
                        Assign Trip
                      </button>
                    )}
                    <button
                      onClick={() => onViewDetails && onViewDetails(vehicle.id)}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-white bg-slate-50 hover:bg-slate-600 rounded-lg transition-all duration-200 border border-slate-200 cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => onEditClick && onEditClick(vehicle)}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-indigo-650 hover:text-white bg-indigo-50/50 hover:bg-indigo-700 rounded-lg transition-all duration-200 border border-indigo-200 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onUpdateStatusClick(vehicle)}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-lg transition-all duration-200 border border-indigo-100/50 hover:border-transparent cursor-pointer"
                    >
                      Update Status
                    </button>
                    <button
                      onClick={() => onDeleteClick && onDeleteClick(vehicle)}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-rose-605 hover:text-white bg-rose-50 hover:bg-rose-650 rounded-lg transition-all duration-200 border border-rose-200 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
