import React, { useState, useEffect } from 'react';

export default function CompleteTripModal({ isOpen, onClose, trip, onComplete }) {
  const [receiverSignature, setReceiverSignature] = useState('');
  const [podPhotoUrl, setPodPhotoUrl] = useState('');
  const [collectedPayment, setCollectedPayment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && trip) {
      setReceiverSignature('');
      // Set a mock POD URL to simulate a photo upload
      setPodPhotoUrl(`https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=600&auto=format&fit=crop`);
      setCollectedPayment(trip.balancePayment || '');
      setError('');
    }
  }, [isOpen, trip]);

  if (!isOpen || !trip) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!receiverSignature.trim()) {
      setError('Receiver Signature Name is required.');
      return;
    }

    setLoading(true);
    try {
      await onComplete(trip.id, {
        podPhotoUrl: podPhotoUrl.trim() || undefined,
        receiverSignature: receiverSignature.trim(),
        balancePayment: 0 // Assume balance is settled on complete
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to complete shipment verification.');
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
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 transition-all scale-100">
          
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Proof of Delivery (POD)</h3>
              <p className="text-xs text-slate-400">Complete Shipment Delivery Verification</p>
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

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <p className="font-bold text-slate-700">Trip Summary:</p>
                <p className="text-slate-500">Route: <span className="font-semibold text-slate-800">{trip.origin} ➔ {trip.destination}</span></p>
                <p className="text-slate-500">Driver: <span className="font-semibold text-slate-800">{trip.driverAssignment || trip.driverName || 'N/A'}</span></p>
                {trip.freightCharges && (
                  <p className="text-slate-500">Freight Cost: <span className="font-semibold text-slate-800">₹{trip.freightCharges} (GST: {trip.gstDetails || 'N/A'})</span></p>
                )}
                {trip.advancePayment && (
                  <p className="text-slate-500">Advance Paid: <span className="font-semibold text-slate-800">₹{trip.advancePayment}</span></p>
                )}
              </div>

              {/* POD Photo Link */}
              <div>
                <label className="block font-semibold text-slate-500 mb-1.5">POD Photo Link / Document URL</label>
                <input
                  type="text"
                  placeholder="Paste photo URL"
                  value={podPhotoUrl}
                  onChange={(e) => setPodPhotoUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-700"
                />
              </div>

              {/* Receiver Signature Name */}
              <div>
                <label className="block font-semibold text-slate-500 mb-1.5">Receiver Signature Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rakesh Verma (Warehouse Manager)"
                  value={receiverSignature}
                  onChange={(e) => setReceiverSignature(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-700"
                  required
                />
              </div>

              {/* Balance Collected */}
              {trip.balancePayment > 0 && (
                <div>
                  <label className="block font-semibold text-slate-500 mb-1.5">Collect Balance Payment (₹)</label>
                  <input
                    type="number"
                    value={collectedPayment}
                    onChange={(e) => setCollectedPayment(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-emerald-50/20 text-emerald-800 font-bold border-emerald-150"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Collecting and settling the remaining balance of ₹{trip.balancePayment}.</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold shadow-md shadow-emerald-600/10 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {loading ? 'Submitting...' : 'Complete Shipment & POD'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
