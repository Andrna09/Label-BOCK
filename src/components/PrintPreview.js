'use client';

import ShippingLabel from './ShippingLabel';

export default function PrintPreview({ labels = [], onClose }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col">
      {/* Header Bar - Hidden saat print */}
      <div className="print-hidden bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-gray-800">
            Preview Label ({labels.length} label)
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            🖨️ Print
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            ✕ Tutup
          </button>
        </div>
      </div>

      {/* Label Preview Area */}
      <div className="flex-1 overflow-y-auto p-8 print-area">
        <div className="flex flex-col items-center gap-8 print:gap-0">
          {labels.map((label, index) => (
            <div key={label.id || index} className="shadow-xl print:shadow-none">
              <ShippingLabel data={label} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
