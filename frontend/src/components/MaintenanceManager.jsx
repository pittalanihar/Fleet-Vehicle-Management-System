import React, { useState } from 'react';

export default function MaintenanceManager({ vehicles = [], apiBaseUrl, isDemoMode, onMaintenanceLogged }) {
  const [expandedVehicleId, setExpandedVehicleId] = useState(null);
  const [logModalVehicle, setLogModalVehicle] = useState(null);
  const [newStatus, setNewStatus] = useState('good');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleHistory = (vehicleId) => {
    setExpandedVehicleId(expandedVehicleId === vehicleId ? null : vehicleId);
  };

  const openLogModal = (vehicle) => {
    setLogModalVehicle(vehicle);
    setNewStatus(vehicle.maintenanceStatus || 'good');
    setNote('');
    setError('');
  };

  const closeLogModal = () => {
    setLogModalVehicle(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isDemoMode) {
        // Mock updates for offline demo mode
        const mockUpdatedHistory = logModalVehicle.maintenanceHistory
          ? [...logModalVehicle.maintenanceHistory]
          : [];
        mockUpdatedHistory.push({
          status: newStatus,
          note: note.trim() || 'No details provided',
          updatedAt: new Date().toISOString()
        });

        const mockUpdatedVehicle = {
          ...logModalVehicle,
          maintenanceStatus: newStatus,
          maintenanceHistory: mockUpdatedHistory,
          updatedAt: new Date().toISOString()
        };

        // Notify App parent to update vehicles array in state
        await onMaintenanceLogged(logModalVehicle.id, mockUpdatedVehicle);
      } else {
        // Send PUT request to backend
        const response = await fetch(`${apiBaseUrl}/vehicles/${logModalVehicle.id}/maintenance`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            maintenanceStatus: newStatus,
            maintenanceNote: note.trim() || undefined
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to record maintenance event.');
        }

        await onMaintenanceLogged();
      }
      closeLogModal();
    } catch (err) {
      setError(err.message || 'An error occurred while logging maintenance.');
    } finally {
      setLoading(false);
    }
  };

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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            In Service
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
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">Fleet Maintenance Management</h3>
        <p className="text-xs text-slate-500">Track vehicle maintenance statuses, review historical log timelines, and file diagnostics alerts.</p>
      </div>

      <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Transport Truck</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Truck Class</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Maintenance status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-slate-400 text-sm">
                  No active fleet transport trucks found in database.
                </td>
              </tr>
            ) : (
              vehicles.map(vehicle => {
                const historyCount = vehicle.maintenanceHistory ? vehicle.maintenanceHistory.length : 0;
                const isExpanded = expandedVehicleId === vehicle.id;

                return (
                  <React.Fragment key={vehicle.id}>
                    {/* Normal Row */}
                    <tr className="hover:bg-slate-50/50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-650 font-bold text-xs border border-slate-200">
                            TRK
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{vehicle.truckNumber}</p>
                            <p className="text-[10px] text-slate-400 font-medium">Availability: {vehicle.availabilityStatus}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {vehicle.type || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getMaintenanceBadge(vehicle.maintenanceStatus)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <button
                          onClick={() => toggleHistory(vehicle.id)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                        >
                          <span>History ({historyCount})</span>
                          <svg
                            className={`w-3.5 h-3.5 transform transition-transform duration-250 ${isExpanded ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path>
                          </svg>
                        </button>
                        <button
                          onClick={() => openLogModal(vehicle)}
                          className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 border border-indigo-100 rounded-lg cursor-pointer transition-colors"
                        >
                          Log Maintenance
                        </button>
                      </td>
                    </tr>

                    {/* Collapsible History Logs Row */}
                    {isExpanded && (
                      <tr className="bg-slate-50/50 animate-fade-in">
                        <td colSpan="4" className="px-8 py-5">
                          <div className="space-y-3 max-w-3xl">
                            <div className="flex items-center gap-2">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Maintenance Events Log History</h4>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                              <span className="text-[10px] font-semibold text-slate-400">{historyCount} events recorded</span>
                            </div>

                            {!vehicle.maintenanceHistory || vehicle.maintenanceHistory.length === 0 ? (
                              <div className="p-4 border border-dashed border-slate-200 rounded-xl bg-white text-center text-xs text-slate-450 italic">
                                No diagnostics alerts or maintenance histories logged for this transport asset.
                              </div>
                            ) : (
                              <div className="border border-slate-200/80 rounded-xl divide-y divide-slate-100 bg-white shadow-sm overflow-hidden text-xs">
                                {vehicle.maintenanceHistory.slice().reverse().map((entry, idx) => (
                                  <div key={idx} className="p-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/40 transition-colors">
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2.5">
                                        <span className="font-bold text-slate-700">
                                          {entry.status === 'good' ? '✅ Good' : entry.status === 'needs_service' ? '🔧 Needs Service' : '⚙️ In Service'}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-semibold">
                                          {new Date(entry.updatedAt).toLocaleString()}
                                        </span>
                                      </div>
                                      <p className="text-slate-600 font-medium leading-relaxed">{entry.note}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Log Maintenance Event Modal */}
      {logModalVehicle && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={closeLogModal}></div>

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 transition-all scale-100">
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Log Maintenance Event</h3>
                  <p className="text-xs text-slate-400">Record a diagnostic check or status update for {logModalVehicle.truckNumber}</p>
                </div>
                <button onClick={closeLogModal} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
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
                  {/* Select status */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Maintenance Status *</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                    >
                      <option value="good">Good (No issues)</option>
                      <option value="needs_service">Needs Service</option>
                      <option value="in_service">In Service (Repairing)</option>
                    </select>
                  </div>

                  {/* Note textarea */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Maintenance Diagnostics Note</label>
                    <textarea
                      rows="3"
                      placeholder="e.g. Schedule repair for worn front brake pads. Added fluid."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={closeLogModal}
                    className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50 font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 font-semibold shadow-md shadow-indigo-600/10 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-75"
                  >
                    {loading ? 'Logging...' : 'Save Log Entry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
