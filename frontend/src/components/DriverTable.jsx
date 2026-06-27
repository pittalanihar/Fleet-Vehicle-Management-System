import React, { useState } from 'react';

export default function DriverTable({ drivers, vehicles, onAssign, onRelease }) {
  const [selectedVehicles, setSelectedVehicles] = useState({});

  const getStatusBadge = (status) => {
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
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            On Trip
          </span>
        );
      case 'off_duty':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Off Duty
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

  const availableVehicles = vehicles.filter(v => v.availabilityStatus === 'available');

  return (
    <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">License Number</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Vehicle</th>
            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {drivers.length === 0 ? (
            <tr>
              <td colSpan="6" className="px-6 py-16 text-center">
                <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100/50 flex items-center justify-center text-indigo-500 shadow-sm">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">No Drivers Registered</h4>
                    <p className="text-xs text-slate-400 mt-1">Get started by registering your first driver to the logistics fleet database.</p>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            drivers.map((driver) => {
              const assignedVehicle = vehicles.find(v => v.id === driver.assignedVehicleId);
              return (
                <tr key={driver.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-200">
                        DRV
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{driver.name}</p>
                        <p className="text-[10px] text-slate-400">ID: {driver.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600">
                    {driver.licenseNumber}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-600">
                    {driver.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    {getStatusBadge(driver.status)}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-sm text-slate-800 font-medium">
                    {assignedVehicle ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {assignedVehicle.truckNumber}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs italic">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4.5 whitespace-nowrap text-right text-xs">
                    {driver.status === 'available' && (
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={selectedVehicles[driver.id] || ''}
                          onChange={(e) => setSelectedVehicles({ ...selectedVehicles, [driver.id]: e.target.value })}
                          disabled={availableVehicles.length === 0}
                          className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 disabled:opacity-50 disabled:bg-slate-50"
                        >
                          {availableVehicles.length === 0 ? (
                            <option value="">No trucks available</option>
                          ) : (
                            <>
                              <option value="">Select Truck...</option>
                              {availableVehicles.map(v => (
                                <option key={v.id} value={v.id}>{v.truckNumber} ({v.type})</option>
                              ))}
                            </>
                          )}
                        </select>
                        <button
                          onClick={() => {
                            const vId = selectedVehicles[driver.id];
                            if (vId) {
                              onAssign(driver.id, vId);
                              setSelectedVehicles(prev => {
                                const updated = { ...prev };
                                delete updated[driver.id];
                                return updated;
                              });
                            }
                          }}
                          disabled={!selectedVehicles[driver.id] || availableVehicles.length === 0}
                          className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-lg transition-all duration-200 border border-indigo-100/50 hover:border-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Assign Vehicle
                        </button>
                      </div>
                    )}
                    {driver.status === 'on_trip' && (
                      <button
                        onClick={() => onRelease(driver.id)}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 rounded-lg transition-all duration-200 border border-rose-100/50 hover:border-transparent cursor-pointer"
                      >
                        Release
                      </button>
                    )}
                    {driver.status === 'off_duty' && (
                      <span className="text-slate-400 italic">No Action</span>
                    )}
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
