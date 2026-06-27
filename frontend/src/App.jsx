import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatCards from './components/StatCards';
import VehicleTable from './components/VehicleTable';
import VehicleEntryForm from './components/VehicleEntryForm';
import UpdateStatusModal from './components/UpdateStatusModal';
import AddDriverModal from './components/AddDriverModal';
import DriverTable from './components/DriverTable';
import InsightsPanel from './components/InsightsPanel';
import VehicleDetail from './components/VehicleDetail';
import MaintenanceManager from './components/MaintenanceManager';
import { isExpiredOrMissing } from './utils/compliance';
import AssignTripModal from './components/AssignTripModal';
import VehicleDetailPage from './components/VehicleDetailPage';
import EditVehicleModal from './components/EditVehicleModal';
import CompleteTripModal from './components/CompleteTripModal';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const MOCK_VEHICLES = [
  {
    id: 'mock-1',
    truckNumber: 'MH-12-HQ-5002',
    capacity: 18.2,
    type: 'Semi',
    insuranceExpiryDate: '2026-08-15',
    permitExpiryDate: '2026-11-20',
    availabilityStatus: 'available',
    maintenanceStatus: 'good',
    createdAt: new Date('2026-01-15').toISOString(),
    updatedAt: new Date('2026-01-15').toISOString()
  },
  {
    id: 'mock-2',
    truckNumber: 'DL-01-CA-8809',
    capacity: 12.0,
    type: 'Box Truck',
    insuranceExpiryDate: '2026-05-10', // EXPIRED
    permitExpiryDate: '2026-10-12',
    availabilityStatus: 'on_trip',
    maintenanceStatus: 'good',
    createdAt: new Date('2026-02-10').toISOString(),
    updatedAt: new Date('2026-02-10').toISOString()
  },
  {
    id: 'mock-3',
    truckNumber: 'HR-55-P-4401',
    capacity: 22.5,
    type: 'Flatbed',
    insuranceExpiryDate: '2027-01-05',
    permitExpiryDate: '2026-06-01', // EXPIRED
    availabilityStatus: 'maintenance',
    maintenanceStatus: 'needs_service',
    createdAt: new Date('2026-03-22').toISOString(),
    updatedAt: new Date('2026-03-22').toISOString()
  },
  {
    id: 'mock-4',
    truckNumber: 'KA-03-MB-1234',
    capacity: 15.0,
    type: 'Tanker',
    insuranceExpiryDate: '', // MISSING
    permitExpiryDate: '2026-09-30',
    availabilityStatus: 'available',
    maintenanceStatus: 'good',
    createdAt: new Date('2026-04-01').toISOString(),
    updatedAt: new Date('2026-04-01').toISOString()
  }
];

const MOCK_DRIVERS = [
  {
    id: 'mock-driver-1',
    name: 'Rajesh Kumar',
    licenseNumber: 'MH12 20180098123',
    phone: '+91-9876543210',
    status: 'available',
    assignedVehicleId: null,
    createdAt: new Date('2026-01-10').toISOString(),
    updatedAt: new Date('2026-01-10').toISOString()
  },
  {
    id: 'mock-driver-2',
    name: 'Amit Singh',
    licenseNumber: 'DL01 20190041239',
    phone: '+91-8765432109',
    status: 'on_trip',
    assignedVehicleId: 'mock-2',
    createdAt: new Date('2026-02-15').toISOString(),
    updatedAt: new Date('2026-02-15').toISOString()
  },
  {
    id: 'mock-driver-3',
    name: 'Sanjay Sharma',
    licenseNumber: 'KA03 20200011002',
    phone: null,
    status: 'off_duty',
    assignedVehicleId: null,
    createdAt: new Date('2026-03-01').toISOString(),
    updatedAt: new Date('2026-03-01').toISOString()
  }
];

const MOCK_TRIPS = [
  {
    id: 'mock-trip-1',
    vehicleId: 'mock-2',
    origin: 'Mumbai, MH',
    destination: 'Pune, MH',
    driverAssignment: 'Amit Singh',
    eta: '2026-06-18T18:00:00Z',
    status: 'active',
    freightCharges: 45000,
    gstDetails: '18% GST',
    advancePayment: 15000,
    balancePayment: 30000,
    completedAt: null,
    createdAt: new Date('2026-06-17T13:56:56.205Z').toISOString()
  },
  {
    id: 'mock-trip-2',
    vehicleId: 'mock-1',
    origin: 'Delhi, DL',
    destination: 'Jaipur, RJ',
    driverAssignment: 'Rajesh Kumar',
    eta: '2026-06-15T12:00:00Z',
    status: 'completed',
    freightCharges: 32000,
    gstDetails: '18% GST',
    advancePayment: 32000,
    balancePayment: 0,
    receiverSignature: 'Rakesh Verma',
    podPhotoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=600&auto=format&fit=crop',
    completedAt: '2026-06-15T11:45:00Z',
    createdAt: new Date('2026-06-15T08:00:00Z').toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [vehiclesSubTab, setVehiclesSubTab] = useState('list');
  const [tripsSubTab, setTripsSubTab] = useState('list');
  const [isBannerDismissed, setIsBannerDismissed] = useState(
    sessionStorage.getItem('dismissedComplianceBanner') === 'true'
  );
  
  // Modals state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isAddDriverModalOpen, setIsAddDriverModalOpen] = useState(false);
  const [isCompleteTripModalOpen, setIsCompleteTripModalOpen] = useState(false);
  const [selectedTripToComplete, setSelectedTripToComplete] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [detailVehicle, setDetailVehicle] = useState(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);

  const dashboardAlerts = React.useMemo(() => {
    const alerts = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    vehicles.forEach((v) => {
      // 1. Insurance expiry check
      const isInsExpired = !v.insuranceExpiryDate || new Date(v.insuranceExpiryDate) < today;
      if (isInsExpired) {
        alerts.push({
          id: `ins-${v.id}`,
          truckNumber: v.truckNumber,
          message: `${v.truckNumber}: Insurance expired (${v.insuranceExpiryDate || 'not set'}) — renew immediately.`,
          severity: 'danger'
        });
      }

      // 2. Permit expiry check
      const isPermExpired = !v.permitExpiryDate || new Date(v.permitExpiryDate) < today;
      if (isPermExpired) {
        alerts.push({
          id: `perm-${v.id}`,
          truckNumber: v.truckNumber,
          message: `${v.truckNumber}: Permit expired (${v.permitExpiryDate || 'not set'}) — vehicle cannot legally operate.`,
          severity: 'danger'
        });
      }

      // 3. Maintenance check
      if (v.maintenanceStatus === 'needs_service') {
        alerts.push({
          id: `maint-${v.id}`,
          truckNumber: v.truckNumber,
          message: `${v.truckNumber}: Scheduled for service — do not assign until serviced.`,
          severity: 'warning'
        });
      }
    });

    return alerts;
  }, [vehicles]);

  const getMaintenanceTrackerBadge = (status) => {
    switch (status) {
      case 'good':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Roadworthy
          </span>
        );
      case 'needs_service':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Service Due
          </span>
        );
      case 'in_service':
      case 'under_repair':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/10">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            In Garage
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

  const getTrackerAvailabilityBadge = (status) => {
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

  const [tripForm, setTripForm] = useState({
    vehicleId: '',
    driverName: '',
    origin: '',
    destination: '',
    eta: '',
    goodsType: ''
  });
 
  // Clear selected vehicle details when switching tabs
  useEffect(() => {
    if (activeTab !== 'detail') {
      setDetailVehicle(null);
    }
  }, [activeTab]);

  const openDetailView = (vehicleId) => {
    setSelectedVehicleId(vehicleId);
    setActiveTab('vehicle-detail');
  };

  const openAssignModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsAssignModalOpen(true);
  };

  const handleMaintenanceLogged = async (vehicleId, updatedVehicle) => {
    if (isDemoMode) {
      setVehicles(prev => prev.map(v => v.id === vehicleId ? updatedVehicle : v));
    } else {
      await fetchVehicles();
    }
  };

  const handleVehicleAdded = async (newVehicle) => {
    if (isDemoMode) {
      setVehicles(prev => [...prev, newVehicle]);
    } else {
      await fetchVehicles();
    }
    setVehiclesSubTab('list'); // Redirect to list view after registering
  };

  const handleAssignTrip = async (tripData) => {
    try {
      if (isDemoMode) {
        const newTrip = {
          id: `mock-trip-${Date.now()}`,
          vehicleId: tripData.vehicleId,
          driverName: tripData.driverName || null,
          origin: tripData.origin,
          destination: tripData.destination,
          eta: tripData.eta || null,
          goodsType: tripData.goodsType || null,
          status: 'active',
          completedAt: null,
          createdAt: new Date().toISOString()
        };
        setTrips(prev => [...prev, newTrip]);
        setVehicles(prev => prev.map(v => {
          if (v.id === tripData.vehicleId) {
            return { ...v, availabilityStatus: 'on_trip' };
          }
          return v;
        }));
      } else {
        const response = await fetch(`${API_BASE_URL}/trips`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tripData)
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to assign trip');
        }
        await fetchVehicles();
        await fetchTrips();
      }
      setTripsSubTab('list');
    } catch (err) {
      alert(err.message || 'An error occurred during trip assignment');
    }
  };

  const handleCompleteTrip = (tripId) => {
    const tripToComplete = trips.find(t => t.id === tripId);
    setSelectedTripToComplete(tripToComplete);
    setIsCompleteTripModalOpen(true);
  };

  const handleCompleteTripWithPOD = async (tripId, podData) => {
    try {
      if (isDemoMode) {
        const tripToComplete = trips.find(t => t.id === tripId);
        
        setTrips(prev => prev.map(t => {
          if (t.id === tripId) {
            return {
              ...t,
              status: 'completed',
              completedAt: new Date().toISOString(),
              podPhotoUrl: podData.podPhotoUrl,
              receiverSignature: podData.receiverSignature,
              balancePayment: 0
            };
          }
          return t;
        }));
        
        if (tripToComplete && tripToComplete.vehicleId) {
          setVehicles(prev => prev.map(v => {
            if (v.id === tripToComplete.vehicleId) {
              return { ...v, availabilityStatus: 'available' };
            }
            return v;
          }));
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/trips/${tripId}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'completed',
            podPhotoUrl: podData.podPhotoUrl,
            receiverSignature: podData.receiverSignature,
            balancePayment: 0
          })
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to complete trip');
        }
        await fetchVehicles();
        await fetchTrips();
      }
    } catch (err) {
      alert(err.message || 'An error occurred while completing the trip');
    }
  };

  const fetchTrips = async () => {
    if (isDemoMode) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/trips`);
      if (!response.ok) {
        throw new Error('Failed to fetch trips');
      }
      const data = await response.json();
      setTrips(data);
    } catch (err) {
      console.error('Error fetching trips:', err);
    }
  };

  const fetchDrivers = async () => {
    if (isDemoMode) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/drivers`);
      if (!response.ok) {
        throw new Error('Failed to fetch drivers');
      }
      const data = await response.json();
      setDrivers(data);
    } catch (err) {
      console.error('Error fetching drivers:', err);
    }
  };

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const [vRes, dRes, tRes] = await Promise.all([
        fetch(`${API_BASE_URL}/vehicles`),
        fetch(`${API_BASE_URL}/drivers`),
        fetch(`${API_BASE_URL}/trips`)
      ]);
      if (!vRes.ok || !dRes.ok || !tRes.ok) {
        throw new Error('Failed to fetch from backend');
      }
      const vData = await vRes.json();
      const dData = await dRes.json();
      const tData = await tRes.json();
      setVehicles(vData);
      setDrivers(dData);
      setTrips(tData);
      setIsDemoMode(false);
    } catch (err) {
      console.warn(`Backend unreachable at: ${API_BASE_URL}/vehicles. Falling back to demo mode.`, err);
      // Load mock data if database server is down
      setVehicles(MOCK_VEHICLES);
      setDrivers(MOCK_DRIVERS);
      setTrips(MOCK_TRIPS);
      setIsDemoMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
    fetchDrivers();
    fetchTrips();
  }, []);



  const handleUpdateStatus = async (id, statusData) => {
    if (isDemoMode) {
      // Offline/Demo mock update
      setVehicles(vehicles.map(v => {
        if (v.id === id) {
          return {
            ...v,
            ...statusData,
            updatedAt: new Date().toISOString()
          };
        }
        return v;
      }));
      return;
    }

    // Server database update
    const response = await fetch(`${API_BASE_URL}/vehicles/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statusData)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to update vehicle status');
    }

    await fetchVehicles();
  };

  const handleDriverAdded = async (newDriver) => {
    if (isDemoMode) {
      setDrivers(prev => [...prev, newDriver]);
    } else {
      await fetchVehicles();
    }
  };

  const handleDriverAssign = async (driverId, vehicleId) => {
    try {
      if (isDemoMode) {
        setDrivers(prev => prev.map(d => {
          if (d.id === driverId) {
            return { ...d, status: 'on_trip', assignedVehicleId: vehicleId, updatedAt: new Date().toISOString() };
          }
          return d;
        }));
        setVehicles(prev => prev.map(v => {
          if (v.id === vehicleId) {
            return { ...v, availabilityStatus: 'on_trip', updatedAt: new Date().toISOString() };
          }
          return v;
        }));
      } else {
        // 1. Assign driver
        const dResponse = await fetch(`${API_BASE_URL}/drivers/${driverId}/assign`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ vehicleId })
        });
        if (!dResponse.ok) {
          const errData = await dResponse.json();
          throw new Error(errData.error || 'Failed to assign driver');
        }

        // 2. Update vehicle availabilityStatus to 'on_trip'
        const vResponse = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ availabilityStatus: 'on_trip' })
        });
        if (!vResponse.ok) {
          const errData = await vResponse.json();
          throw new Error(errData.error || 'Failed to update vehicle status');
        }

        await fetchVehicles();
      }
    } catch (err) {
      alert(err.message || 'An error occurred during assignment');
    }
  };

  const handleDriverRelease = async (driverId) => {
    try {
      const driver = drivers.find(d => d.id === driverId);
      const vehicleId = driver ? driver.assignedVehicleId : null;

      if (isDemoMode) {
        setDrivers(prev => prev.map(d => {
          if (d.id === driverId) {
            return { ...d, status: 'available', assignedVehicleId: null, updatedAt: new Date().toISOString() };
          }
          return d;
        }));
        if (vehicleId) {
          setVehicles(prev => prev.map(v => {
            if (v.id === vehicleId) {
              return { ...v, availabilityStatus: 'available', updatedAt: new Date().toISOString() };
            }
            return v;
          }));
        }
      } else {
        // 1. Release driver
        const dResponse = await fetch(`${API_BASE_URL}/drivers/${driverId}/release`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' }
        });
        if (!dResponse.ok) {
          const errData = await dResponse.json();
          throw new Error(errData.error || 'Failed to release driver');
        }

        // 2. Update vehicle availabilityStatus to 'available'
        if (vehicleId) {
          const vResponse = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ availabilityStatus: 'available' })
          });
          if (!vResponse.ok) {
            const errData = await vResponse.json();
            throw new Error(errData.error || 'Failed to update vehicle status');
          }
        }

        await fetchVehicles();
      }
    } catch (err) {
      alert(err.message || 'An error occurred during release');
    }
  };

  const openUpdateModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsUpdateModalOpen(true);
  };

  const openEditModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsEditModalOpen(true);
  };

  const handleEditVehicle = async (id, editData) => {
    if (isDemoMode) {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...editData } : v));
      return;
    }

    const response = await fetch(`${API_BASE_URL}/vehicles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editData)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to update vehicle details');
    }

    await fetchVehicles();
  };

  const handleDeleteVehicle = async (vehicle) => {
    if (!confirm(`Delete vehicle ${vehicle.truckNumber}? This cannot be undone.`)) return;
    try {
      if (isDemoMode) {
        setVehicles(prev => prev.filter(v => v.id !== vehicle.id));
      } else {
        const response = await fetch(`${API_BASE_URL}/vehicles/${vehicle.id}`, {
          method: 'DELETE'
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to delete vehicle');
        }
        await fetchVehicles();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete vehicle');
    }
  };

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.truckNumber.toLowerCase().includes(searchTerm.toLowerCase()) || (v.type && v.type.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || v.availabilityStatus === filterStatus;
    const matchesType = filterType === 'all' || v.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  // Compliance filter: checks relative to today
  const today = new Date();
  const complianceVehicles = vehicles.filter(v =>
    isExpiredOrMissing(v.insuranceExpiryDate) || isExpiredOrMissing(v.permitExpiryDate)
  );

  const complianceRisks = [];
  vehicles.forEach(v => {
    const getDaysDiff = (dateStr) => {
      if (!dateStr) return null;
      const date = new Date(dateStr);
      const timeDiff = date.getTime() - today.getTime();
      return Math.ceil(timeDiff / (1000 * 3600 * 24));
    };
    const insDays = getDaysDiff(v.insuranceExpiryDate);
    const permDays = getDaysDiff(v.permitExpiryDate);
    if (insDays !== null && insDays >= 0 && insDays <= 30) {
      complianceRisks.push({
        truckNumber: v.truckNumber,
        type: 'Insurance',
        expiryDate: v.insuranceExpiryDate,
        days: insDays
      });
    }
    if (permDays !== null && permDays >= 0 && permDays <= 30) {
      complianceRisks.push({
        truckNumber: v.truckNumber,
        type: 'Permit',
        expiryDate: v.permitExpiryDate,
        days: permDays
      });
    }
  });

  const exportToCSV = () => {
    const headers = ['Truck Number', 'Type', 'Capacity', 'Availability Status', 'Maintenance Status', 'Insurance Expiry', 'Permit Expiry'];
    const rows = filteredVehicles.map(v => [
      v.truckNumber,
      v.type || 'N/A',
      v.capacity ? `${v.capacity} Tons` : 'N/A',
      v.availabilityStatus,
      v.maintenanceStatus,
      v.insuranceExpiryDate || 'N/A',
      v.permitExpiryDate || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `fleet_vehicles_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          aside, header, .no-print, .bg-amber-500, .bg-amber-50, button, input, select {
            display: none !important;
          }
          .pl-64 {
            padding-left: 0 !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          .rounded-2xl {
            border-radius: 0 !important;
            border: none !important;
          }
          .shadow-sm {
            box-shadow: none !important;
          }
          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }
          th, td {
            border-bottom: 1px solid #cbd5e1 !important;
          }
        }
      `}} />
      {/* Persistent Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Pane */}
      <div className="pl-64 min-h-screen flex flex-col">
        
        {/* Banner Alert for Demo Mode */}
        {isDemoMode && (
          <div className="bg-amber-500 text-white py-2 px-6 text-xs font-semibold flex items-center gap-2 shadow-sm border-b border-amber-600/10">
            <svg className="w-4.5 h-4.5 animate-bounce shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>
              <strong>Demo Mode Active:</strong> Express backend server is offline. Running on local state (Mock Data loaded). Run the backend Express server on port 5000 to enable real-time database synchronization.
            </span>
            <button
              onClick={fetchVehicles}
              className="ml-auto bg-amber-600 hover:bg-amber-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* Top Header Bar */}
        <header className="h-16 px-8 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-800 capitalize">{activeTab}</h2>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isDemoMode ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              {isDemoMode ? 'Demo / Offline' : 'Live Connected'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {activeTab === 'drivers' ? (
              <button
                onClick={() => {
                  setIsAddDriverModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:translate-y-[-1px] transition-all duration-200 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                </svg>
                Add Driver
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab('vehicles');
                  setVehiclesSubTab('entry');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:translate-y-[-1px] transition-all duration-200 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                </svg>
                Register Truck
              </button>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-8 flex-1 space-y-8 max-w-7xl w-full mx-auto">
          
            <>
              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && (
            <>
              {/* Compliance Notification Banner */}
              {!isBannerDismissed && complianceRisks.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4.5 text-xs font-semibold flex items-start justify-between gap-3 animate-fade-in mb-6">
                  <div className="flex gap-3 items-start">
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-sm">
                      !
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-amber-900">Urgent Document Expiry Warning</p>
                      <p className="font-medium text-amber-700/95 leading-normal">
                        The following fleet vehicles have operating documents expiring within the next 30 days:
                      </p>
                      <ul className="list-disc list-inside mt-1.5 space-y-1 font-bold text-amber-900 text-xs">
                        {complianceRisks.map((risk, idx) => (
                          <li key={idx}>
                            {risk.truckNumber} — {risk.type} expires on <span className="underline">{risk.expiryDate}</span> ({risk.days} days remaining)
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsBannerDismissed(true);
                      sessionStorage.setItem('dismissedComplianceBanner', 'true');
                    }}
                    className="text-amber-500 hover:text-amber-700 p-1 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer shrink-0 font-bold text-sm"
                    aria-label="Dismiss Alert"
                  >
                    ✕
                  </button>
                </div>
              )}

               {/* Stats Cards Row */}
              <StatCards vehicles={vehicles} />

              {/* Fleet Intelligence Panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Fleet Intelligence — Auto Alerts & Recommendations</h3>
                    <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mt-0.5">Automated Operational Summary & Audit Insights</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {dashboardAlerts.length === 0 ? (
                    <div className="flex items-center gap-3 p-4 bg-emerald-50/40 border border-emerald-100 rounded-xl text-xs font-semibold text-emerald-800 border-l-4 border-l-emerald-500">
                      <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>All systems operational. Fleet is fully compliant.</span>
                    </div>
                  ) : (
                    dashboardAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`flex items-center justify-between p-4 border rounded-xl text-xs font-semibold ${
                          alert.severity === 'danger'
                            ? 'bg-rose-50/20 border-slate-200 border-l-4 border-l-rose-500 text-rose-955'
                            : 'bg-amber-50/20 border-slate-200 border-l-4 border-l-amber-500 text-amber-955'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <svg
                            className={`w-5 h-5 shrink-0 ${
                              alert.severity === 'danger' ? 'text-rose-500' : 'text-amber-500'
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                          </svg>
                          <span>{alert.message}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            alert.severity === 'danger' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {alert.severity === 'danger' ? 'DANGER' : 'WARNING'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Automated Operational Insights */}
              <InsightsPanel
                apiBaseUrl={API_BASE_URL}
                isDemoMode={isDemoMode}
                vehicles={vehicles}
                trips={trips}
                drivers={drivers}
              />

              {/* Data Table Area */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Vehicle Master List</h3>
                    <p className="text-xs text-slate-500">Real-time listing of active trucks and document compliance status</p>
                  </div>
                </div>
                
                {loading ? (
                  <div className="h-64 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-xs text-slate-400 font-medium">Syncing fleet status...</span>
                    </div>
                  </div>
                ) : (
                  <VehicleTable
                    vehicles={vehicles}
                    onUpdateStatusClick={openUpdateModal}
                    onViewDetails={openDetailView}
                    onAssignTripClick={openAssignModal}
                    onEditClick={openEditModal}
                    onDeleteClick={handleDeleteVehicle}
                    trips={trips}
                  />
                )}
              </div>
            </>
          )}

          {/* Vehicles Tab */}
          {activeTab === 'vehicles' && (
            <div className="space-y-6">
              {/* Sub-tab selection */}
              <div className="flex border-b border-slate-200 pb-px gap-6">
                <button
                  onClick={() => setVehiclesSubTab('list')}
                  className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-all duration-200 ${
                    vehiclesSubTab === 'list'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Inventory List
                </button>
                <button
                  onClick={() => setVehiclesSubTab('entry')}
                  className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-all duration-200 ${
                    vehiclesSubTab === 'entry'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Register Vehicle
                </button>
              </div>

              {vehiclesSubTab === 'list' ? (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Fleet Inventory</h3>
                      <p className="text-xs text-slate-500">Search, manage, and update statuses of your transport vehicles</p>
                    </div>
                    {/* Search & Export Controls */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto no-print">
                      {/* Filters Active Badge */}
                      {(filterStatus !== 'all' || filterType !== 'all') && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                          Filters Active
                          <button
                            onClick={() => {
                              setFilterStatus('all');
                              setFilterType('all');
                            }}
                            className="ml-1 text-indigo-400 hover:text-indigo-650 cursor-pointer font-bold font-mono text-[10px]"
                            title="Reset filters"
                          >
                            ✕
                          </button>
                        </span>
                      )}

                      {/* Availability Status Filter */}
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 font-semibold cursor-pointer shrink-0"
                      >
                        <option value="all">All Statuses</option>
                        <option value="available">Available</option>
                        <option value="on_trip">On Trip</option>
                        <option value="maintenance">Maintenance</option>
                      </select>

                      {/* Vehicle Type Filter */}
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 font-semibold cursor-pointer shrink-0"
                      >
                        <option value="all">All Types</option>
                        <option value="Semi">Semi</option>
                        <option value="Flatbed">Flatbed</option>
                        <option value="Box Truck">Box Truck</option>
                        <option value="Tanker">Tanker</option>
                        <option value="Reefer">Reefer</option>
                      </select>

                      {/* Search Input */}
                      <div className="relative w-full md:w-48 shrink-0">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                          </svg>
                        </span>
                        <input
                          type="text"
                          placeholder="Search by truck number..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700"
                        />
                      </div>

                      <button
                        onClick={exportToCSV}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-all cursor-pointer shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        Export CSV
                      </button>

                      <button
                        onClick={exportToPDF}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-all cursor-pointer shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                        </svg>
                        Export PDF
                      </button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="h-64 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-xs text-slate-400 font-medium">Syncing fleet status...</span>
                      </div>
                    </div>
                  ) : (
                    <VehicleTable
                      vehicles={filteredVehicles}
                      onUpdateStatusClick={openUpdateModal}
                      onViewDetails={openDetailView}
                      onAssignTripClick={openAssignModal}
                      onEditClick={openEditModal}
                      onDeleteClick={handleDeleteVehicle}
                      trips={trips}
                    />
                  )}
                </div>
              ) : (
                <VehicleEntryForm
                  onVehicleAdded={handleVehicleAdded}
                  isDemoMode={isDemoMode}
                  apiBaseUrl={API_BASE_URL}
                />
              )}
            </div>
          )}

          {/* Trips Tab */}
          {activeTab === 'trips' && (
            <div className="space-y-6">
              {/* Sub-tab selection */}
              <div className="flex border-b border-slate-200 pb-px gap-6">
                <button
                  onClick={() => setTripsSubTab('list')}
                  className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-all duration-200 ${
                    tripsSubTab === 'list'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  Active Trips
                </button>
                <button
                  onClick={() => setTripsSubTab('history')}
                  className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-all duration-200 ${
                    tripsSubTab === 'history'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  Consignment & Payment History
                </button>
                <button
                  onClick={() => setTripsSubTab('entry')}
                  className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-all duration-200 ${
                    tripsSubTab === 'entry'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  Assign Trip
                </button>
              </div>

              {tripsSubTab === 'list' ? (() => {
                const activeTrips = trips.map(trip => ({
                  ...trip,
                  vehicle: vehicles.find(v => v.id === trip.vehicleId || String(v.id) === String(trip.vehicleId))
                }));
                const displayedTrips = activeTrips.filter(t => t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit');

                return (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Fleet Shipments & Trips</h3>
                      <p className="text-xs text-slate-500">Real-time status of vehicles and shipments dispatched on customer delivery routes</p>
                    </div>

                    {loading ? (
                      <div className="h-64 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80">
                        <div className="flex flex-col items-center gap-2">
                          <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span className="text-xs text-slate-400 font-medium">Loading shipments...</span>
                        </div>
                      </div>
                    ) : displayedTrips.length === 0 ? (
                      <div className="px-6 py-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-400 text-sm">
                        No active trips currently registered in the database. Go to the "Assign Trip" tab to dispatch a shipment.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {displayedTrips.map(trip => {
                          const truckNumber = trip.vehicle ? trip.vehicle.truckNumber : 'N/A';
                          const vehicleType = trip.vehicle ? trip.vehicle.type : 'N/A';
                          return (
                            <div key={trip.id} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[200px] hover:shadow-md transition-all duration-200">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/30 rounded-full translate-x-8 -translate-y-8 -z-0"></div>
                              <div className="relative z-10 space-y-4 flex-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                      <span>{trip.origin}</span>
                                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                                      </svg>
                                      <span>{trip.destination}</span>
                                    </h4>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Trip ID: {String(trip.id).slice(-6)}</p>
                                  </div>
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
                                    <span className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse"></span>
                                    Active
                                  </span>
                                </div>

                                <div className="border-t border-slate-100 pt-3.5 grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">Assigned Truck</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{truckNumber} ({vehicleType})</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">Driver Assignment</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{trip.driverAssignment || trip.driverName || 'Unassigned'}</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">Cargo Type</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{trip.goodsType || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">ETA Date</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">
                                      {trip.eta ? new Date(trip.eta).toLocaleDateString() : 'N/A'}
                                    </p>
                                  </div>
                                </div>

                                {/* Invoice & Payment details */}
                                {trip.freightCharges !== undefined && trip.freightCharges !== null && (
                                  <div className="mt-4 pt-3.5 border-t border-slate-150 bg-slate-50/50 rounded-xl p-3 text-xs space-y-1.5">
                                    <p className="font-bold text-slate-800 text-[10px] uppercase tracking-wider text-indigo-650 mb-1">Invoice & Surcharges</p>
                                    <div className="flex justify-between">
                                      <span className="text-slate-450 font-medium">Freight Tariff:</span>
                                      <span className="font-semibold text-slate-700">₹{trip.freightCharges} ({trip.gstDetails || '18% GST'})</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-slate-450 font-medium">Advance Settled:</span>
                                      <span className="font-semibold text-emerald-600">₹{trip.advancePayment || 0}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-150 pt-1 mt-1 font-bold">
                                      <span className="text-slate-500">Balance:</span>
                                      <span className="text-amber-600">₹{trip.balancePayment || 0} (Pending POD)</span>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="mt-5 pt-3 border-t border-slate-100/60">
                                <button
                                  onClick={() => handleCompleteTrip(trip.id)}
                                  className="w-full inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-emerald-600 hover:text-white bg-emerald-50 hover:bg-emerald-600 rounded-xl transition-all duration-200 border border-emerald-100/50 hover:border-transparent cursor-pointer"
                                >
                                  Complete Trip & Upload POD
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })() : tripsSubTab === 'history' ? (() => {
                const completedTrips = trips.filter(t => t.status === 'completed' || t.status === 'cancelled');
                return (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Consignment Payment & POD History</h3>
                      <p className="text-xs text-slate-500">Historical logs of completed shipments, collected balance payments, and proof of delivery documentation</p>
                    </div>
                    {completedTrips.length === 0 ? (
                      <div className="px-6 py-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-400 text-sm">
                        No completed consignment records found.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {completedTrips.map(trip => {
                          const vehicle = vehicles.find(v => v.id === trip.vehicleId || String(v.id) === String(trip.vehicleId));
                          const truckNumber = vehicle ? vehicle.truckNumber : 'N/A';
                          return (
                            <div key={trip.id} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-200">
                              <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                      <span>{trip.origin}</span>
                                      <span className="text-slate-400">➔</span>
                                      <span>{trip.destination}</span>
                                    </h4>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Trip ID: {String(trip.id).slice(-6)}</p>
                                  </div>
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    trip.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                                  }`}>
                                    {trip.status}
                                  </span>
                                </div>

                                <div className="border-t border-slate-100 pt-3.5 grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">Assigned Truck</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{truckNumber}</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-400 font-medium text-[10px] uppercase">Driver Name</p>
                                    <p className="font-semibold text-slate-700 mt-0.5">{trip.driverAssignment || trip.driverName || 'N/A'}</p>
                                  </div>
                                </div>

                                {/* Invoice & Payment Details */}
                                {trip.freightCharges !== undefined && trip.freightCharges !== null && (
                                  <div className="mt-4 pt-3.5 border-t border-slate-150 bg-slate-50/50 rounded-xl p-3 text-xs space-y-1">
                                    <p className="font-bold text-slate-800 text-[10px] uppercase tracking-wider text-indigo-650 mb-1">Invoice & Surcharge Summary</p>
                                    <div className="flex justify-between">
                                      <span className="text-slate-450 font-medium">Freight Tariff:</span>
                                      <span className="font-semibold text-slate-700">₹{trip.freightCharges} ({trip.gstDetails || '18% GST'})</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-slate-450 font-medium">Advance Settled:</span>
                                      <span className="font-semibold text-emerald-605">₹{trip.advancePayment || 0}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-150 pt-1 mt-1 font-bold">
                                      <span className="text-slate-500">Balance:</span>
                                      <span className="text-emerald-700">₹0 (Fully Settled)</span>
                                    </div>
                                  </div>
                                )}

                                {/* POD & Signature Verification */}
                                {(trip.receiverSignature || trip.podPhotoUrl) && (
                                  <div className="p-3 bg-indigo-50/20 border border-indigo-100 rounded-xl text-xs space-y-1.5 leading-relaxed">
                                    <p className="font-bold text-indigo-750 text-[10px] uppercase tracking-wider">Proof of Delivery (POD)</p>
                                    {trip.receiverSignature && (
                                      <p className="text-slate-650">✍️ <span className="font-bold text-slate-700">Signature Captured:</span> {trip.receiverSignature}</p>
                                    )}
                                    {trip.podPhotoUrl && (
                                      <p className="text-slate-650">📸 <span className="font-bold text-slate-700">Photo Receipt:</span> <a href={trip.podPhotoUrl} target="_blank" rel="noreferrer" className="text-indigo-600 font-bold hover:underline">View POD Document</a></p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })() : (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-xl animate-fade-in">
                  <div className="border-b border-slate-100 pb-4 mb-6">
                    <h3 className="text-base font-bold text-slate-800">Assign Delivery Route</h3>
                    <p className="text-xs text-slate-500">Provide driver details and route specifications to assign a vehicle.</p>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!tripForm.vehicleId || !tripForm.origin.trim() || !tripForm.destination.trim()) {
                        alert('Vehicle, Origin, and Destination are required.');
                        return;
                      }
                      await handleAssignTrip({
                        vehicleId: tripForm.vehicleId,
                        driverName: tripForm.driverName.trim() || undefined,
                        origin: tripForm.origin.trim(),
                        destination: tripForm.destination.trim(),
                        eta: tripForm.eta || undefined,
                        goodsType: tripForm.goodsType.trim() || undefined
                      });
                      setTripForm({
                        vehicleId: '',
                        driverName: '',
                        origin: '',
                        destination: '',
                        eta: '',
                        goodsType: ''
                      });
                    }}
                    className="space-y-5"
                  >
                    <div className="space-y-4">
                      {/* Vehicle Dropdown */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Select Transport Truck *</label>
                        {vehicles.filter(v => v.availabilityStatus === 'available').length === 0 ? (
                          <div className="w-full px-3.5 py-2.5 border border-amber-200 bg-amber-50/20 text-amber-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                            <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                            </svg>
                            No vehicles are currently 'available' to take a trip.
                          </div>
                        ) : (
                          <select
                            value={tripForm.vehicleId}
                            onChange={(e) => setTripForm({ ...tripForm, vehicleId: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 cursor-pointer"
                            required
                          >
                            <option value="">-- Select Available Truck --</option>
                            {vehicles.filter(v => v.availabilityStatus === 'available').map(v => (
                              <option key={v.id} value={v.id}>
                                {v.truckNumber}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Driver Name */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Driver Name</label>
                        <input
                          type="text"
                          placeholder="e.g. John Smith"
                          value={tripForm.driverName}
                          onChange={(e) => setTripForm({ ...tripForm, driverName: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
                        />
                      </div>

                      {/* Origin & Destination */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Origin *</label>
                          <input
                            type="text"
                            placeholder="e.g. Chicago, IL"
                            value={tripForm.origin}
                            onChange={(e) => setTripForm({ ...tripForm, origin: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Destination *</label>
                          <input
                            type="text"
                            placeholder="e.g. Detroit, MI"
                            value={tripForm.destination}
                            onChange={(e) => setTripForm({ ...tripForm, destination: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
                            required
                          />
                        </div>
                      </div>

                      {/* ETA & Goods Type */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">ETA Date</label>
                          <input
                            type="date"
                            value={tripForm.eta}
                            onChange={(e) => setTripForm({ ...tripForm, eta: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Goods Type</label>
                          <input
                            type="text"
                            placeholder="e.g. Electronics"
                            value={tripForm.goodsType}
                            onChange={(e) => setTripForm({ ...tripForm, goodsType: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium bg-white text-slate-700"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      <button
                        type="submit"
                        disabled={vehicles.filter(v => v.availabilityStatus === 'available').length === 0}
                        className="w-full md:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        Assign Trip
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Drivers Tab */}
          {activeTab === 'drivers' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-800">Drivers Registry</h3>
                  <p className="text-xs text-slate-500">Manage fleet operators, licensing records, and active transport vehicle assignments</p>
                </div>
                <button
                  onClick={() => setIsAddDriverModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:translate-y-[-1px] transition-all duration-200 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
                  </svg>
                  Add Driver
                </button>
              </div>

              {loading ? (
                <div className="h-64 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-xs text-slate-400 font-medium">Syncing fleet status...</span>
                  </div>
                </div>
              ) : (
                <DriverTable
                  drivers={drivers}
                  vehicles={vehicles}
                  onAssign={handleDriverAssign}
                  onRelease={handleDriverRelease}
                />
              )}
            </div>
          )}

          {/* Compliance Tab */}
          {activeTab === 'compliance' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Compliance Audit & Issues</h3>
                <p className="text-xs text-slate-500">Listing of trucks with missing documentation or expired insurance/permits relative to {today.toISOString().split('T')[0]}</p>
              </div>

              {complianceVehicles.length === 0 ? (
                <div className="px-6 py-12 text-center bg-white border border-emerald-100 rounded-2xl text-emerald-600 text-sm">
                  <svg className="w-10 h-10 text-emerald-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  All assets are fully compliant! No paperwork issues detected.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {complianceVehicles.map(v => {
                    const insExpired = isExpiredOrMissing(v.insuranceExpiryDate);
                    const permExpired = isExpiredOrMissing(v.permitExpiryDate);
                    return (
                      <div key={v.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center font-bold text-xs shrink-0">
                            !
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm">{v.truckNumber}</h4>
                            <p className="text-xs text-slate-400">Class: {v.type || 'N/A'} | Load: {v.capacity ? `${v.capacity} Tons` : 'N/A'}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {insExpired && (
                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100">
                              {v.insuranceExpiryDate ? `Insurance Expired: ${v.insuranceExpiryDate}` : 'Missing Insurance'}
                            </span>
                          )}
                          {permExpired && (
                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100">
                              {v.permitExpiryDate ? `Permit Expired: ${v.permitExpiryDate}` : 'Missing Permit'}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => openUpdateModal(v)}
                          className="px-3 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-600 cursor-pointer transition-colors"
                        >
                          Details
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Maintenance Tab */}
          {activeTab === 'maintenance' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Maintenance Tracker</h3>
                <p className="text-xs text-slate-500">Vehicles scheduled or undergoing service</p>
              </div>

              <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle Number</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Capacity</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Maintenance Status</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Availability Status</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...vehicles]
                      .sort((a, b) => {
                        if (a.maintenanceStatus === 'needs_service' && b.maintenanceStatus !== 'needs_service') return -1;
                        if (a.maintenanceStatus !== 'needs_service' && b.maintenanceStatus === 'needs_service') return 1;
                        return 0;
                      })
                      .map((vehicle) => (
                        <tr key={vehicle.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                          <td className="px-6 py-4.5 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-200">
                                TRK
                              </div>
                              <div>
                                <p
                                  onClick={() => openDetailView && openDetailView(vehicle.id)}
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
                            {getMaintenanceTrackerBadge(vehicle.maintenanceStatus)}
                          </td>
                          <td className="px-6 py-4.5 whitespace-nowrap">
                            {getTrackerAvailabilityBadge(vehicle.availabilityStatus)}
                          </td>
                          <td className="px-6 py-4.5 whitespace-nowrap text-right">
                            <button
                              onClick={() => openUpdateModal(vehicle)}
                              className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-lg transition-all duration-200 border border-indigo-100/50 hover:border-transparent cursor-pointer"
                            >
                              Update Status
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Vehicle Detail Tab */}
          {activeTab === 'detail' && detailVehicle && (
            <VehicleDetail
              vehicle={detailVehicle}
              onBack={() => setActiveTab('dashboard')}
              onUpdateClick={openUpdateModal}
            />
          )}

          {/* Vehicle Detail Page Tab */}
          {activeTab === 'vehicle-detail' && selectedVehicleId && (
            <VehicleDetailPage
              vehicleId={selectedVehicleId}
              apiBaseUrl={API_BASE_URL}
              onBack={() => setActiveTab('dashboard')}
              onDeleted={fetchVehicles}
            />
          )}
            </>

        </main>
      </div>



      {/* Update Status Modal */}
      <UpdateStatusModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        vehicle={selectedVehicle}
        onUpdate={handleUpdateStatus}
      />

      {/* Edit Vehicle Details Modal */}
      <EditVehicleModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        vehicle={selectedVehicle}
        onEdit={handleEditVehicle}
      />

      {/* Assign Trip Modal */}
      <AssignTripModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        vehicle={selectedVehicle}
        onAssign={handleAssignTrip}
      />

      {/* Add Driver Modal */}
      <AddDriverModal
        isOpen={isAddDriverModalOpen}
        onClose={() => setIsAddDriverModalOpen(false)}
        onAdd={handleDriverAdded}
        isDemoMode={isDemoMode}
        apiBaseUrl={API_BASE_URL}
      />

      {/* Complete Trip Modal */}
      <CompleteTripModal
        isOpen={isCompleteTripModalOpen}
        onClose={() => setIsCompleteTripModalOpen(false)}
        trip={selectedTripToComplete}
        onComplete={handleCompleteTripWithPOD}
      />
    </div>
  );
}
