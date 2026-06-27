import React from 'react';
import { isExpiredOrMissing } from '../utils/compliance';

export default function StatCards({ vehicles }) {

  const totalVehicles = vehicles.length;
  const activeTrips = vehicles.filter(v => v.availabilityStatus === 'on_trip').length;
  const inMaintenance = vehicles.filter(
    v => v.availabilityStatus === 'maintenance' || v.maintenanceStatus === 'needs_service' || v.maintenanceStatus === 'under_repair'
  ).length;

  const complianceAlerts = vehicles.filter(v => {
    const insExpired = isExpiredOrMissing(v.insuranceExpiryDate);
    const permExpired = isExpiredOrMissing(v.permitExpiryDate);
    return insExpired || permExpired;
  }).length;

  const stats = [
    {
      label: 'Total Fleet Size',
      value: totalVehicles,
      change: 'Active Assets',
      icon: (
        <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10M13 16h7l3-3V9a1 1 0 00-1-1h-9M13 16V9"></path>
        </svg>
      ),
      bg: 'from-indigo-500/10 to-indigo-600/5',
      border: 'border-indigo-500/10'
    },
    {
      label: 'Active on Route',
      value: activeTrips,
      change: `${totalVehicles ? Math.round((activeTrips / totalVehicles) * 100) : 0}% Dispatch Rate`,
      icon: (
        <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
        </svg>
      ),
      bg: 'from-emerald-500/10 to-emerald-600/5',
      border: 'border-emerald-500/10'
    },
    {
      label: 'In Maintenance',
      value: inMaintenance,
      change: 'Scheduled & Urgent',
      icon: (
        <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
        </svg>
      ),
      bg: 'from-amber-500/10 to-amber-600/5',
      border: 'border-amber-500/10'
    },
    {
      label: 'Compliance Alerts',
      value: complianceAlerts,
      change: complianceAlerts > 0 ? 'Action required immediately' : 'All papers valid',
      icon: (
        <svg className="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
        </svg>
      ),
      bg: 'from-rose-500/10 to-rose-600/5',
      border: 'border-rose-500/10',
      textAlert: complianceAlerts > 0 ? 'text-rose-500' : 'text-slate-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`bg-gradient-to-br ${stat.bg} border ${stat.border} rounded-2xl p-6 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-lg`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <h3 className={`text-3xl font-bold mt-2 tracking-tight ${stat.textAlert || 'text-slate-800'}`}>
                {stat.value}
              </h3>
            </div>
            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
              {stat.icon}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className={`text-xs font-semibold ${stat.textAlert ? 'text-rose-500' : 'text-slate-500'}`}>
              {stat.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
