import React, { useState, useEffect } from 'react';

export default function AssignTripModal({ isOpen, onClose, vehicle, onAssign }) {
  const [driverName, setDriverName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [eta, setEta] = useState('');
  const [goodsType, setGoodsType] = useState('');
  const [weightTons, setWeightTons] = useState('');
  const [freightCharges, setFreightCharges] = useState('');
  const [gstDetails, setGstDetails] = useState('18% GST');
  const [advancePayment, setAdvancePayment] = useState('');
  const [balancePayment, setBalancePayment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDriverName('');
      setOrigin('');
      setDestination('');
      setEta('');
      setGoodsType('');
      setWeightTons('');
      setFreightCharges('');
      setGstDetails('18% GST');
      setAdvancePayment('');
      setBalancePayment('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !vehicle) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!origin.trim() || !destination.trim()) {
      setError('Origin and Destination are required.');
      return;
    }

    setLoading(true);
    try {
      await onAssign({
        vehicleId: vehicle.id,
        driverName: driverName.trim() || undefined,
        origin: origin.trim(),
        destination: destination.trim(),
        eta: eta || undefined,
        goodsType: goodsType.trim() || undefined,
        weightTons: weightTons ? Number(weightTons) : undefined,
        freightCharges: freightCharges ? Number(freightCharges) : undefined,
        gstDetails: gstDetails.trim() || undefined,
        advancePayment: advancePayment ? Number(advancePayment) : undefined,
        balancePayment: balancePayment ? Number(balancePayment) : undefined
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to assign trip. Please check details and try again.');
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
        <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 transition-all scale-100">
          
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Assign Delivery Route</h3>
              <p className="text-xs text-slate-400">Dispatch truck {vehicle.truckNumber} on a new trip</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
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

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Driver Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Driver Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Kumar"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                  />
                </div>

                {/* Goods Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cargo/Goods Type</label>
                  <input
                    type="text"
                    placeholder="e.g. Electronics"
                    value={goodsType}
                    onChange={(e) => setGoodsType(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Origin */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Origin *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, MH"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                    required
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Destination *</label>
                  <input
                    type="text"
                    placeholder="e.g. Pune, MH"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Weight (Tons) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cargo Weight (Tons)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 15.5"
                    value={weightTons}
                    onChange={(e) => setWeightTons(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-700 placeholder:text-slate-300"
                  />
                </div>

                {/* ETA */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">ETA Date</label>
                  <input
                    type="date"
                    value={eta}
                    onChange={(e) => setEta(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium text-slate-550 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-2xl space-y-3">
                <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Financial Details (PDF Spec)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Freight Charges */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Freight Charges (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 35000"
                      value={freightCharges}
                      onChange={(e) => setFreightCharges(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-medium text-slate-700"
                    />
                  </div>

                  {/* GST Details */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">GST Details</label>
                    <input
                      type="text"
                      placeholder="e.g. 18% GST"
                      value={gstDetails}
                      onChange={(e) => setGstDetails(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-medium text-slate-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Advance Payment */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Advance Paid (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 10000"
                      value={advancePayment}
                      onChange={(e) => setAdvancePayment(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-medium text-slate-700"
                    />
                  </div>

                  {/* Balance Payment */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Balance Due (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 25000"
                      value={balancePayment}
                      onChange={(e) => setBalancePayment(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none font-medium text-slate-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs hover:bg-emerald-700 font-bold shadow-md shadow-emerald-600/10 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {loading ? 'Dispatching...' : 'Dispatch Trip'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
